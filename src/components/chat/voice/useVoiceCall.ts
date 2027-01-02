"use client";

// The browser side of the global-chat voice call (server: src/lib/voice/engine.ts).
//
// Mesh: with at most 5 people, every phone connects straight to every other
// one (WebRTC), so audio never goes through our server. Whoever joins last
// sends the connection offers to everyone already on the call, which keeps
// two phones from offering to each other at the same time.
//
// Lives in ChatTabs (not ChatRoom) so the call keeps going on the Messages
// tab. Cheap on low-end phones: audio only, echo/noise cancelling from the
// browser, and one 250 ms timer for the "who's talking" rings.

import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { holdSocketAwake } from "@/lib/socket-client";
import type {
  VoiceCallPublic,
  VoiceEndedReason,
  VoiceIceServer,
  VoiceJoinResult,
  VoiceSignal,
  VoiceStateEvent,
} from "@/lib/voice/shared";

export type VoiceStatus = "idle" | "joining" | "in_call";
export type PeerState = "connecting" | "connected" | "failed";
type Notice = (message: string, type: "success" | "error" | "info") => void;

const ME = "__me__";
const METER_MS = 250;
/** Peak level (0–128) above which someone counts as talking. */
const SPEAKING_LEVEL = 10;
const MAX_RETRIES = 2;
const JOIN_TIMEOUT_MS = 10_000;

interface Peer {
  pc: RTCPeerConnection;
  audio: HTMLAudioElement;
  initiator: boolean;
  retries: number;
  pendingIce: RTCIceCandidateInit[];
}

interface Meter {
  source: MediaStreamAudioSourceNode;
  analyser: AnalyserNode;
  buf: Uint8Array<ArrayBuffer>;
}

interface WakeLockLike {
  release: () => Promise<void>;
}

export interface VoiceCall {
  /** The live call in the public chat, or null. */
  call: VoiceCallPublic | null;
  status: VoiceStatus;
  muted: boolean;
  /** userIds talking right now (yours included). */
  speaking: ReadonlySet<string>;
  peerStates: Readonly<Record<string, PeerState>>;
  /** Start or join the call; returns an error message to show, or null. */
  join: () => Promise<string | null>;
  leave: () => void;
  toggleMute: () => void;
  /** Owner only: take someone off the call. */
  remove: (userId: string) => void;
  /** Owner only: mute someone (they can unmute themselves). */
  muteMember: (userId: string) => void;
}

const JOIN_ERRORS: Record<string, string> = {
  full: "The call is full (5 people). Try again in a bit.",
  muted: "You're muted in the public chat right now, so you can't join calls.",
  suspended: "Your account can't join calls.",
  slow_down: "Too many tries — wait a minute and try again.",
  on_call: "You're already on another call. End it first, then join.",
  error: "Couldn't join the call. Please try again.",
};

function isSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    window.isSecureContext &&
    typeof window.RTCPeerConnection === "function" &&
    !!navigator.mediaDevices?.getUserMedia
  );
}

function micErrorMessage(err: unknown): string {
  const name = (err as { name?: string })?.name;
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "Microphone is blocked. Tap the 🔒 icon next to the website address, allow Microphone, then try again.";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return "No microphone found on this device.";
  }
  return "Couldn't start your microphone. Close other apps using it and try again.";
}

export function useVoiceCall(
  socket: Socket | null,
  currentUserId: string | null,
  options: { watching: boolean; onNotice: Notice }
): VoiceCall {
  const { watching } = options;
  const [call, setCall] = useState<VoiceCallPublic | null>(null);
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [muted, setMuted] = useState(false);
  const [speaking, setSpeaking] = useState<ReadonlySet<string>>(() => new Set());
  const [peerStates, setPeerStates] = useState<Record<string, PeerState>>({});

  const statusRef = useRef<VoiceStatus>("idle");
  const mutedRef = useRef(false);
  const noticeRef = useRef(options.onNotice);
  useEffect(() => {
    noticeRef.current = options.onNotice;
  });

  const socketRef = useRef(socket);
  const peersRef = useRef(new Map<string, Peer>());
  const localStreamRef = useRef<MediaStream | null>(null);
  const iceServersRef = useRef<VoiceIceServer[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const metersRef = useRef(new Map<string, Meter>());
  const meterTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const speakingKeyRef = useRef("");
  const wakeLockRef = useRef<WakeLockLike | null>(null);
  const memberCountRef = useRef(0);

  const setStatusBoth = useCallback((s: VoiceStatus) => {
    statusRef.current = s;
    setStatus(s);
  }, []);

  // ------------------------------------------------------------ small helpers

  const sendSignal = useCallback((to: string, data: VoiceSignal) => {
    socketRef.current?.emit("voice:signal", { to, data });
  }, []);

  const setPeerState = useCallback((userId: string, value: PeerState | null) => {
    setPeerStates((prev) => {
      if (value === null) {
        if (!(userId in prev)) return prev;
        const next = { ...prev };
        delete next[userId];
        return next;
      }
      return prev[userId] === value ? prev : { ...prev, [userId]: value };
    });
  }, []);

  /** A short soft beep: rising when someone joins, falling when they leave. */
  const blip = useCallback((up: boolean) => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state !== "running") return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    osc.type = "sine";
    osc.frequency.setValueAtTime(up ? 520 : 660, t);
    osc.frequency.linearRampToValueAtTime(up ? 760 : 440, t + 0.14);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.06, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.22);
  }, []);

  const attachMeter = useCallback((id: string, stream: MediaStream) => {
    const ctx = audioCtxRef.current;
    if (!ctx || stream.getAudioTracks().length === 0) return;
    metersRef.current.get(id)?.source.disconnect();
    try {
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser); // not to the speakers: the <audio> element plays it
      metersRef.current.set(id, { source, analyser, buf: new Uint8Array(analyser.fftSize) });
    } catch {
      // The rings are a nicety; the call works without them.
    }
  }, []);

  const detachMeter = useCallback((id: string) => {
    metersRef.current.get(id)?.source.disconnect();
    metersRef.current.delete(id);
  }, []);

  const closePeer = useCallback(
    (userId: string) => {
      const peer = peersRef.current.get(userId);
      if (!peer) return;
      peersRef.current.delete(userId);
      peer.pc.onicecandidate = null;
      peer.pc.ontrack = null;
      peer.pc.oniceconnectionstatechange = null;
      peer.pc.close();
      peer.audio.srcObject = null;
      peer.audio.remove();
      detachMeter(userId);
      setPeerState(userId, null);
    },
    [detachMeter, setPeerState]
  );

  // ------------------------------------------------------------ peers

  // Declared before createPeer uses it on a failed connection (via the ref).
  const callPeerRef = useRef<(userId: string, retries: number) => void>(() => {});

  const createPeer = useCallback(
    (userId: string, initiator: boolean, retries = 0): Peer => {
      closePeer(userId);
      const pc = new RTCPeerConnection({ iceServers: iceServersRef.current });
      const audio = document.createElement("audio");
      audio.autoplay = true;
      audio.setAttribute("playsinline", "");
      audio.hidden = true;
      document.body.appendChild(audio);

      const peer: Peer = { pc, audio, initiator, retries, pendingIce: [] };
      peersRef.current.set(userId, peer);
      setPeerState(userId, "connecting");

      for (const track of localStreamRef.current?.getAudioTracks() ?? []) {
        pc.addTrack(track, localStreamRef.current as MediaStream);
      }

      pc.onicecandidate = (e) => {
        if (!e.candidate) return;
        const c = e.candidate.toJSON();
        sendSignal(userId, {
          type: "ice",
          candidate: {
            candidate: c.candidate ?? "",
            sdpMid: c.sdpMid ?? null,
            sdpMLineIndex: c.sdpMLineIndex ?? null,
          },
        });
      };

      pc.ontrack = (e) => {
        const stream = e.streams[0] ?? new MediaStream([e.track]);
        if (audio.srcObject !== stream) {
          audio.srcObject = stream;
          audio.play().catch(() => {});
          attachMeter(userId, stream);
        }
      };

      pc.oniceconnectionstatechange = () => {
        if (peersRef.current.get(userId) !== peer) return;
        const s = pc.iceConnectionState;
        if (s === "connected" || s === "completed") {
          setPeerState(userId, "connected");
        } else if (s === "failed") {
          // The side that sent the offer tries again a couple of times.
          if (peer.initiator && peer.retries < MAX_RETRIES) {
            callPeerRef.current(userId, peer.retries + 1);
          } else {
            setPeerState(userId, "failed");
          }
        } else if (s === "disconnected" || s === "checking" || s === "new") {
          setPeerState(userId, "connecting");
        }
      };

      return peer;
    },
    [attachMeter, closePeer, sendSignal, setPeerState]
  );

  const callPeer = useCallback(
    async (userId: string, retries = 0) => {
      const peer = createPeer(userId, true, retries);
      try {
        const offer = await peer.pc.createOffer();
        if (peersRef.current.get(userId) !== peer) return;
        await peer.pc.setLocalDescription(offer);
        sendSignal(userId, { type: "offer", sdp: offer.sdp ?? "" });
      } catch (err) {
        console.error("[voice] offer failed:", err);
        setPeerState(userId, "failed");
      }
    },
    [createPeer, sendSignal, setPeerState]
  );
  useEffect(() => {
    callPeerRef.current = (userId, retries) => void callPeer(userId, retries);
  }, [callPeer]);

  const flushIce = useCallback(async (peer: Peer) => {
    const queued = peer.pendingIce.splice(0);
    for (const c of queued) await peer.pc.addIceCandidate(c).catch(() => {});
  }, []);

  const handleSignal = useCallback(
    async ({ from, data }: { from: string; data: VoiceSignal }) => {
      if (statusRef.current !== "in_call") return;
      try {
        if (data.type === "offer") {
          // A fresh offer replaces any old connection with this person
          // (they rejoined, switched tabs, or are retrying).
          const peer = createPeer(from, false);
          await peer.pc.setRemoteDescription({ type: "offer", sdp: data.sdp });
          await flushIce(peer);
          const answer = await peer.pc.createAnswer();
          if (peersRef.current.get(from) !== peer) return;
          await peer.pc.setLocalDescription(answer);
          sendSignal(from, { type: "answer", sdp: answer.sdp ?? "" });
        } else if (data.type === "answer") {
          const peer = peersRef.current.get(from);
          if (!peer || peer.pc.signalingState !== "have-local-offer") return;
          await peer.pc.setRemoteDescription({ type: "answer", sdp: data.sdp });
          await flushIce(peer);
        } else if (data.type === "ice") {
          const peer = peersRef.current.get(from);
          if (!peer) return;
          if (!peer.pc.remoteDescription) peer.pendingIce.push(data.candidate);
          else await peer.pc.addIceCandidate(data.candidate).catch(() => {});
        }
      } catch (err) {
        console.error("[voice] signal failed:", err);
      }
    },
    [createPeer, flushIce, sendSignal]
  );

  // ------------------------------------------------------------ teardown

  const releaseWakeLock = useCallback(() => {
    wakeLockRef.current?.release().catch(() => {});
    wakeLockRef.current = null;
  }, []);

  const requestWakeLock = useCallback(async () => {
    // Keeps the screen on during the call (Android Chrome); a locked phone
    // can drop the call. Not supported everywhere — that's fine.
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: "screen") => Promise<WakeLockLike> };
    };
    if (!nav.wakeLock || wakeLockRef.current) return;
    try {
      wakeLockRef.current = await nav.wakeLock.request("screen");
    } catch {
      // Battery saver, or the tab is hidden.
    }
  }, []);

  const cleanup = useCallback(() => {
    for (const id of [...peersRef.current.keys()]) closePeer(id);
    for (const id of [...metersRef.current.keys()]) detachMeter(id);
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    if (meterTimerRef.current) clearInterval(meterTimerRef.current);
    meterTimerRef.current = null;
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    releaseWakeLock();
    speakingKeyRef.current = "";
    setSpeaking(new Set());
    setPeerStates({});
    mutedRef.current = false;
    setMuted(false);
    setStatusBoth("idle");
  }, [closePeer, detachMeter, releaseWakeLock, setStatusBoth]);

  // ------------------------------------------------------------ actions

  const join = useCallback(async (): Promise<string | null> => {
    const s = socketRef.current;
    if (statusRef.current !== "idle" || !s || !currentUserId) return null;
    if (!isSupported()) {
      return "Voice calls don't work in this browser. Try Chrome on Android or Safari on iPhone.";
    }
    if (!s.connected) return "You're offline. Check your internet and try again.";

    setStatusBoth("joining");
    // Created inside the tap, so the browser lets it play sound.
    try {
      audioCtxRef.current = new AudioContext();
      void audioCtxRef.current.resume();
    } catch {
      audioCtxRef.current = null;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        video: false,
      });
    } catch (err) {
      cleanup();
      return micErrorMessage(err);
    }

    let res: VoiceJoinResult;
    try {
      res = (await s.timeout(JOIN_TIMEOUT_MS).emitWithAck("voice:join")) as VoiceJoinResult;
    } catch {
      stream.getTracks().forEach((t) => t.stop());
      cleanup();
      return "The server didn't answer. Check your internet and try again.";
    }
    if (!res?.ok) {
      stream.getTracks().forEach((t) => t.stop());
      cleanup();
      return JOIN_ERRORS[res?.reason ?? "error"] ?? JOIN_ERRORS.error;
    }

    localStreamRef.current = stream;
    iceServersRef.current = res.iceServers;
    attachMeter(ME, stream);
    mutedRef.current = false;
    setMuted(false);
    setStatusBoth("in_call");
    memberCountRef.current = res.peers.length + 1;

    // Who's talking: one cheap timer for every stream on the call.
    meterTimerRef.current = setInterval(() => {
      const talking: string[] = [];
      for (const [id, m] of metersRef.current) {
        m.analyser.getByteTimeDomainData(m.buf);
        let peak = 0;
        for (let i = 0; i < m.buf.length; i++) {
          const v = Math.abs(m.buf[i] - 128);
          if (v > peak) peak = v;
        }
        if (peak > SPEAKING_LEVEL) talking.push(id === ME ? currentUserId : id);
      }
      const key = talking.sort().join(",");
      if (key !== speakingKeyRef.current) {
        speakingKeyRef.current = key;
        setSpeaking(new Set(talking));
      }
    }, METER_MS);

    for (const peerId of res.peers) void callPeer(peerId);
    void requestWakeLock();
    return null;
  }, [attachMeter, callPeer, cleanup, currentUserId, requestWakeLock, setStatusBoth]);

  const leave = useCallback(() => {
    if (statusRef.current === "idle") return;
    socketRef.current?.emit("voice:leave");
    cleanup();
  }, [cleanup]);

  const toggleMute = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const next = !mutedRef.current;
    mutedRef.current = next;
    stream.getAudioTracks().forEach((t) => (t.enabled = !next));
    socketRef.current?.emit("voice:mute", { muted: next });
    setMuted(next);
  }, []);

  const remove = useCallback((userId: string) => {
    socketRef.current?.emit("voice:remove", { userId });
  }, []);

  const muteMember = useCallback((userId: string) => {
    socketRef.current?.emit("voice:mute_member", { userId });
  }, []);

  // ------------------------------------------------------------ socket events

  useEffect(() => {
    socketRef.current = socket;
    if (!socket) return;

    function handleState(ev: VoiceStateEvent) {
      const next = ev?.call ?? null;
      setCall(next);
      if (statusRef.current !== "in_call") return;
      const ids = new Set(next?.members.map((m) => m.userId) ?? []);
      if (!currentUserId || !ids.has(currentUserId)) {
        // The server no longer has us on the call (e.g. it restarted).
        cleanup();
        noticeRef.current("You've left the voice call.", "info");
        return;
      }
      for (const id of [...peersRef.current.keys()]) if (!ids.has(id)) closePeer(id);
      const count = ids.size;
      if (count !== memberCountRef.current) {
        blip(count > memberCountRef.current);
        memberCountRef.current = count;
      }
    }

    function handleEnded(ev: { reason: VoiceEndedReason }) {
      if (statusRef.current === "idle") return;
      cleanup();
      noticeRef.current(
        ev?.reason === "removed"
          ? "You were removed from the voice call."
          : "You joined the call from another tab, so it ended here.",
        "info"
      );
    }

    // The owner muted us: switch the mic off here too (we can switch it back on).
    function handleForceMute() {
      const stream = localStreamRef.current;
      if (statusRef.current !== "in_call" || !stream || mutedRef.current) return;
      mutedRef.current = true;
      stream.getAudioTracks().forEach((t) => (t.enabled = false));
      setMuted(true);
      noticeRef.current("You were muted. Tap the mic to talk again.", "info");
    }

    function handleDisconnect() {
      if (statusRef.current === "idle") return;
      cleanup();
      noticeRef.current(
        "Connection lost — you left the voice call. Tap Join to come back.",
        "error"
      );
    }

    function handleSignalEvent(msg: { from: string; data: VoiceSignal }) {
      void handleSignal(msg);
    }

    socket.on("voice:state", handleState);
    socket.on("voice:ended", handleEnded);
    socket.on("voice:force_mute", handleForceMute);
    socket.on("voice:signal", handleSignalEvent);
    socket.on("disconnect", handleDisconnect);
    return () => {
      socket.off("voice:state", handleState);
      socket.off("voice:ended", handleEnded);
      socket.off("voice:force_mute", handleForceMute);
      socket.off("voice:signal", handleSignalEvent);
      socket.off("disconnect", handleDisconnect);
    };
  }, [socket, currentUserId, blip, cleanup, closePeer, handleSignal]);

  // Fresh call state when the public chat is on screen, and after reconnects
  // (while away on the Messages tab we only hear about it if we're on the call).
  useEffect(() => {
    if (!socket || !watching) return;
    function sync() {
      socket?.emit("voice:sync", (ev: VoiceStateEvent | null) => {
        if (ev) setCall(ev.call);
      });
    }
    if (socket.connected) sync();
    socket.on("connect", sync);
    return () => {
      socket.off("connect", sync);
    };
  }, [socket, watching]);

  // A hidden tab normally drops its socket after a few minutes (socket-client
  // idle disconnect). Not during a call: signalling needs the connection.
  useEffect(() => {
    if (status === "idle") return;
    return holdSocketAwake();
  }, [status]);

  // Screen-on lock is dropped when the tab is hidden; take it again on return.
  useEffect(() => {
    if (status !== "in_call") return;
    function onVisible() {
      if (document.visibilityState === "visible") {
        wakeLockRef.current = null;
        void requestWakeLock();
      }
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [status, requestWakeLock]);

  // Leaving the chat page (or logging out) ends your part in the call.
  useEffect(
    () => () => {
      if (statusRef.current !== "idle") {
        socketRef.current?.emit("voice:leave");
        cleanup();
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- unmount only
    []
  );

  return {
    call,
    status,
    muted,
    speaking,
    peerStates,
    join,
    leave,
    toggleMute,
    remove,
    muteMember,
  };
}
