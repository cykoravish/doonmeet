"use client";

// Browser side of one-to-one calls with the owner's account
// (server: src/lib/voice/dmCall.ts). One RTCPeerConnection, audio only.
// The caller sends the offer once the other side answers.

import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { holdSocketAwake, onConnected } from "@/lib/socket-client";
import type { VoiceIceServer, VoiceSignal } from "@/lib/voice/shared";
import type {
  DmCallAcceptResult,
  DmCallEndReason,
  DmCallEnded,
  DmCallIncoming,
  DmCallParty,
  DmCallSignalMsg,
  DmCallStartResult,
} from "@/lib/voice/dmCallShared";

export type DmCallPhase = "idle" | "outgoing" | "incoming" | "connecting" | "active" | "ended";

export interface DmCallView {
  phase: DmCallPhase;
  peer: DmCallParty | null;
  muted: boolean;
  peerMuted: boolean;
  /** When the audio connected (for the timer). */
  connectedAt: number | null;
  /** Shown briefly after a call ends ("No answer", "Call ended"…). */
  endText: string | null;
}

const IDLE: DmCallView = { phase: "idle", peer: null, muted: false, peerMuted: false, connectedAt: null, endText: null };
const ACK_TIMEOUT_MS = 10_000;
const END_SCREEN_MS = 2_500;
/** Answered, but no audio after this long → give up instead of "Connecting…" forever. */
const CONNECT_TIMEOUT_MS = 30_000;

const START_ERRORS: Record<string, string> = {
  not_allowed: "Calls aren't available in this chat.",
  busy: "They're on another call right now. Try again in a bit.",
  self_busy: "You're already on a call.",
  blocked: "You can't call this person.",
  suspended: "Your account can't make calls.",
  slow_down: "Too many calls — wait a few minutes and try again.",
  unavailable: "This account isn't available.",
  error: "Couldn't start the call. Please try again.",
};

function endTextFor(reason: DmCallEndReason, iAmCaller: boolean): string | null {
  switch (reason) {
    case "declined":
      return iAmCaller ? "Call declined" : null;
    case "no_answer":
      return iAmCaller ? "No answer" : "Missed call";
    case "cancelled":
      return iAmCaller ? null : "Missed call";
    case "hangup":
      return "Call ended";
    case "disconnected":
      return "Call dropped";
    default:
      return null;
  }
}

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
  if (name === "NotFoundError" || name === "OverconstrainedError") return "No microphone found on this device.";
  return "Couldn't start your microphone. Close other apps using it and try again.";
}

function getMic(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    video: false,
  });
}

function stopStream(stream: MediaStream): void {
  stream.getTracks().forEach((t) => t.stop());
}

interface WakeLockLike {
  release: () => Promise<void>;
}

export interface DmCallApi {
  view: DmCallView;
  /** Returns an error message to show, or null. */
  start: (peer: DmCallParty) => Promise<string | null>;
  accept: () => Promise<string | null>;
  decline: () => void;
  hangup: () => void;
  toggleMute: () => void;
}

export function useDmCall(socket: Socket | null): DmCallApi {
  const [view, setView] = useState<DmCallView>(IDLE);
  const viewRef = useRef<DmCallView>(IDLE);
  const update = useCallback((next: Partial<DmCallView> | DmCallView) => {
    viewRef.current = { ...viewRef.current, ...next };
    setView(viewRef.current);
  }, []);

  const socketRef = useRef(socket);
  useEffect(() => {
    socketRef.current = socket;
  }, [socket]);

  const callIdRef = useRef<string | null>(null);
  const iAmCallerRef = useRef(false);
  const iceRef = useRef<VoiceIceServer[]>([]);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const toneRef = useRef<{ ctx: AudioContext; timer: ReturnType<typeof setInterval> } | null>(null);
  const endTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wakeLockRef = useRef<WakeLockLike | null>(null);
  const earlyAcceptRef = useRef<string | null>(null);
  const connectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Goes up when a call starts, is answered or ends. start() and accept() wait
  // for the mic prompt and the server; if this changed meanwhile, their call is
  // over and they must clean up after themselves instead of carrying on.
  const attemptRef = useRef(0);

  // ------------------------------------------------------------ sounds

  const stopTone = useCallback(() => {
    const t = toneRef.current;
    toneRef.current = null;
    if (t) {
      clearInterval(t.timer);
      t.ctx.close().catch(() => {});
    }
    if ("vibrate" in navigator) navigator.vibrate(0);
  }, []);

  /** Ringback for the caller, a ring + vibration for the person called. */
  const startTone = useCallback(
    (kind: "ringback" | "ring") => {
      stopTone();
      let ctx: AudioContext;
      try {
        ctx = new AudioContext();
        void ctx.resume(); // may stay suspended without a tap; vibration still works
      } catch {
        return;
      }
      const beep = () => {
        if (ctx.state !== "running") return;
        const t = ctx.currentTime;
        const freqs = kind === "ring" ? [880, 660] : [440];
        freqs.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const s = t + i * 0.35;
          osc.frequency.setValueAtTime(f, s);
          gain.gain.setValueAtTime(0.0001, s);
          gain.gain.exponentialRampToValueAtTime(kind === "ring" ? 0.12 : 0.05, s + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, s + 0.3);
          osc.connect(gain).connect(ctx.destination);
          osc.start(s);
          osc.stop(s + 0.32);
        });
        if (kind === "ring" && "vibrate" in navigator) navigator.vibrate([400, 200, 400]);
      };
      beep();
      toneRef.current = { ctx, timer: setInterval(beep, 2000) };
    },
    [stopTone]
  );

  // ------------------------------------------------------------ teardown

  const cleanupMedia = useCallback(() => {
    stopTone();
    if (connectTimerRef.current) clearTimeout(connectTimerRef.current);
    connectTimerRef.current = null;
    const pc = pcRef.current;
    pcRef.current = null;
    if (pc) {
      pc.onicecandidate = null;
      pc.ontrack = null;
      pc.oniceconnectionstatechange = null;
      pc.close();
    }
    pendingIceRef.current = [];
    if (streamRef.current) stopStream(streamRef.current);
    streamRef.current = null;
    if (audioRef.current) {
      audioRef.current.srcObject = null;
      audioRef.current.remove();
      audioRef.current = null;
    }
    wakeLockRef.current?.release().catch(() => {});
    wakeLockRef.current = null;
  }, [stopTone]);

  /** Back to idle, optionally after showing `endText` for a moment. */
  const finish = useCallback(
    (endText: string | null) => {
      attemptRef.current += 1;
      cleanupMedia();
      callIdRef.current = null;
      earlyAcceptRef.current = null;
      if (endTimerRef.current) clearTimeout(endTimerRef.current);
      endTimerRef.current = null;
      if (!endText) {
        update(IDLE);
        return;
      }
      update({ phase: "ended", endText, connectedAt: null });
      endTimerRef.current = setTimeout(() => {
        endTimerRef.current = null;
        if (viewRef.current.phase === "ended") update(IDLE);
      }, END_SCREEN_MS);
    },
    [cleanupMedia, update]
  );

  // ------------------------------------------------------------ WebRTC

  const sendSignal = useCallback((data: VoiceSignal) => {
    const callId = callIdRef.current;
    if (callId) socketRef.current?.emit("dmcall:signal", { callId, data });
  }, []);

  const giveUpConnecting = useCallback(() => {
    const callId = callIdRef.current;
    if (callId) socketRef.current?.emit("dmcall:hangup", { callId });
    finish("Couldn't connect the call");
  }, [finish]);

  /** Call once the call is answered; cleared when audio connects or the call ends. */
  const startConnectTimer = useCallback(() => {
    if (connectTimerRef.current) clearTimeout(connectTimerRef.current);
    connectTimerRef.current = setTimeout(() => {
      connectTimerRef.current = null;
      if (viewRef.current.phase === "connecting") giveUpConnecting();
    }, CONNECT_TIMEOUT_MS);
  }, [giveUpConnecting]);

  const createPeer = useCallback((): RTCPeerConnection => {
    const pc = new RTCPeerConnection({ iceServers: iceRef.current });
    pcRef.current = pc;
    const audio = document.createElement("audio");
    audio.autoplay = true;
    audio.setAttribute("playsinline", "");
    audio.hidden = true;
    document.body.appendChild(audio);
    audioRef.current = audio;

    const stream = streamRef.current;
    for (const track of stream?.getAudioTracks() ?? []) pc.addTrack(track, stream as MediaStream);

    pc.onicecandidate = (e) => {
      if (!e.candidate) return;
      const c = e.candidate.toJSON();
      sendSignal({
        type: "ice",
        candidate: { candidate: c.candidate ?? "", sdpMid: c.sdpMid ?? null, sdpMLineIndex: c.sdpMLineIndex ?? null },
      });
    };
    pc.ontrack = (e) => {
      const remote = e.streams[0] ?? new MediaStream([e.track]);
      if (audio.srcObject !== remote) {
        audio.srcObject = remote;
        audio.play().catch(() => {});
      }
    };
    pc.oniceconnectionstatechange = () => {
      if (pcRef.current !== pc) return;
      const s = pc.iceConnectionState;
      if ((s === "connected" || s === "completed") && viewRef.current.phase === "connecting") {
        if (connectTimerRef.current) clearTimeout(connectTimerRef.current);
        connectTimerRef.current = null;
        update({ phase: "active", connectedAt: Date.now() });
        const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<WakeLockLike> } };
        nav.wakeLock
          ?.request("screen")
          .then((l) => (wakeLockRef.current = l))
          .catch(() => {});
      } else if (s === "failed") {
        giveUpConnecting();
      }
    };
    return pc;
  }, [giveUpConnecting, sendSignal, update]);

  const flushIce = useCallback(async (pc: RTCPeerConnection) => {
    for (const c of pendingIceRef.current.splice(0)) await pc.addIceCandidate(c).catch(() => {});
  }, []);

  const sendOffer = useCallback(async () => {
    update({ phase: "connecting" });
    stopTone();
    startConnectTimer();
    const pc = createPeer();
    try {
      const offer = await pc.createOffer();
      if (pcRef.current !== pc) return;
      await pc.setLocalDescription(offer);
      sendSignal({ type: "offer", sdp: offer.sdp ?? "" });
    } catch (err) {
      console.error("[dmcall] offer failed:", err);
    }
  }, [createPeer, sendSignal, startConnectTimer, stopTone, update]);

  // ------------------------------------------------------------ actions

  const start = useCallback(
    async (peer: DmCallParty): Promise<string | null> => {
      const s = socketRef.current;
      if (viewRef.current.phase !== "idle" && viewRef.current.phase !== "ended") return "You're already on a call.";
      if (!isSupported()) return "Voice calls don't work in this browser. Try Chrome on Android or Safari on iPhone.";
      if (!s?.connected) return "You're offline. Check your internet and try again.";
      if (endTimerRef.current) clearTimeout(endTimerRef.current);

      const attempt = ++attemptRef.current;
      const cancelled = () => attemptRef.current !== attempt;
      iAmCallerRef.current = true;
      update({ ...IDLE, phase: "outgoing", peer });
      try {
        const stream = await getMic();
        if (cancelled()) {
          stopStream(stream); // End was tapped while the mic prompt was open
          return null;
        }
        streamRef.current = stream;
      } catch (err) {
        if (cancelled()) return null;
        finish(null);
        return micErrorMessage(err);
      }
      startTone("ringback"); // inside the tap's async chain; usually allowed to play

      // null = no answer in time. Listens on after that: if the server does
      // start a call we've given up on, it has to stop ringing the other person.
      const res = await new Promise<DmCallStartResult | null>((resolve) => {
        const timer = setTimeout(() => resolve(null), ACK_TIMEOUT_MS);
        s.emit("dmcall:start", { toUserId: peer.userId }, (r: DmCallStartResult) => {
          if (r?.ok && cancelled()) s.emit("dmcall:hangup", { callId: r.callId });
          clearTimeout(timer);
          resolve(r);
        });
      });
      if (cancelled()) return null;
      if (!res) {
        finish(null);
        return "The server didn't answer. Check your internet and try again.";
      }
      if (!res.ok) {
        finish(null);
        return START_ERRORS[res.reason] ?? START_ERRORS.error;
      }
      callIdRef.current = res.callId;
      iceRef.current = res.iceServers;
      if (earlyAcceptRef.current === res.callId) void sendOffer();
      return null;
    },
    [finish, sendOffer, startTone, update]
  );

  const accept = useCallback(async (): Promise<string | null> => {
    const s = socketRef.current;
    const callId = callIdRef.current;
    if (viewRef.current.phase !== "incoming" || !callId || !s) return null;
    if (!isSupported()) {
      s.emit("dmcall:decline", { callId });
      finish(null);
      return "Voice calls don't work in this browser. Try Chrome on Android or Safari on iPhone.";
    }
    stopTone();
    const attempt = ++attemptRef.current;
    const ended = () => attemptRef.current !== attempt;
    update({ phase: "connecting" });
    try {
      const stream = await getMic();
      if (ended()) {
        stopStream(stream); // the call ended while the mic prompt was open
        return null;
      }
      streamRef.current = stream;
    } catch (err) {
      if (ended()) return null;
      s.emit("dmcall:decline", { callId });
      finish(null);
      return micErrorMessage(err);
    }
    // Ready BEFORE accepting: the caller's offer follows the accept at once.
    createPeer();
    let res: DmCallAcceptResult;
    try {
      res = (await s.timeout(ACK_TIMEOUT_MS).emitWithAck("dmcall:accept", { callId })) as DmCallAcceptResult;
    } catch {
      if (ended()) return null;
      s.emit("dmcall:hangup", { callId }); // in case it did go through
      finish(null);
      return "The server didn't answer. Check your internet and try again.";
    }
    if (ended()) return null;
    if (!res?.ok) finish("Call ended");
    else if ((viewRef.current.phase as DmCallPhase) === "connecting") startConnectTimer();
    return null;
  }, [createPeer, finish, startConnectTimer, stopTone, update]);

  const decline = useCallback(() => {
    const callId = callIdRef.current;
    if (callId) socketRef.current?.emit("dmcall:decline", { callId });
    finish(null);
  }, [finish]);

  const hangup = useCallback(() => {
    const callId = callIdRef.current;
    if (callId) socketRef.current?.emit("dmcall:hangup", { callId });
    const phase = viewRef.current.phase;
    finish(phase === "active" || phase === "connecting" ? "Call ended" : null);
  }, [finish]);

  const toggleMute = useCallback(() => {
    const stream = streamRef.current;
    const callId = callIdRef.current;
    if (!stream || !callId) return;
    const next = !viewRef.current.muted;
    stream.getAudioTracks().forEach((t) => (t.enabled = !next));
    socketRef.current?.emit("dmcall:mute", { callId, muted: next });
    update({ muted: next });
  }, [update]);

  // ------------------------------------------------------------ socket events

  useEffect(() => {
    if (!socket) return;

    function showIncoming(inc: DmCallIncoming | null) {
      if (!inc) return;
      const phase = viewRef.current.phase;
      if (phase !== "idle" && phase !== "ended") return;
      if (endTimerRef.current) clearTimeout(endTimerRef.current);
      iAmCallerRef.current = false;
      callIdRef.current = inc.callId;
      iceRef.current = inc.iceServers;
      update({ ...IDLE, phase: "incoming", peer: inc.from });
      startTone("ring");
    }

    function handleAccepted({ callId }: { callId: string }) {
      if (callIdRef.current === null && viewRef.current.phase === "outgoing") {
        earlyAcceptRef.current = callId; // answered before our start ack arrived
        return;
      }
      if (callId !== callIdRef.current || viewRef.current.phase !== "outgoing") return;
      void sendOffer();
    }

    function handleEnded({ callId, reason }: DmCallEnded) {
      if (callId !== callIdRef.current) return;
      finish(endTextFor(reason, iAmCallerRef.current));
    }

    async function handleSignal({ callId, data }: DmCallSignalMsg) {
      if (callId !== callIdRef.current) return;
      const pc = pcRef.current;
      if (!pc) return;
      try {
        if (data.type === "offer" && !iAmCallerRef.current) {
          await pc.setRemoteDescription({ type: "offer", sdp: data.sdp });
          await flushIce(pc);
          const answer = await pc.createAnswer();
          if (pcRef.current !== pc) return;
          await pc.setLocalDescription(answer);
          sendSignal({ type: "answer", sdp: answer.sdp ?? "" });
        } else if (data.type === "answer" && pc.signalingState === "have-local-offer") {
          await pc.setRemoteDescription({ type: "answer", sdp: data.sdp });
          await flushIce(pc);
        } else if (data.type === "ice") {
          if (!pc.remoteDescription) pendingIceRef.current.push(data.candidate);
          else await pc.addIceCandidate(data.candidate).catch(() => {});
        }
      } catch (err) {
        console.error("[dmcall] signal failed:", err);
      }
    }

    function handlePeerMute({ callId, muted }: { callId: string; muted: boolean }) {
      if (callId === callIdRef.current) update({ peerMuted: muted });
    }

    // Our connection dropped: the server has ended the call on its side.
    function handleDisconnect() {
      const phase = viewRef.current.phase;
      if (phase === "outgoing" || phase === "connecting" || phase === "active") finish("Call dropped");
      else if (phase === "incoming") finish(null);
    }

    socket.on("dmcall:incoming", showIncoming);
    socket.on("dmcall:accepted", handleAccepted);
    socket.on("dmcall:ended", handleEnded);
    socket.on("dmcall:signal", handleSignal);
    socket.on("dmcall:peer_mute", handlePeerMute);
    socket.on("disconnect", handleDisconnect);
    // A page opened from the "is calling you" push: pick up the ringing call.
    const stopSync = onConnected(socket, () => {
      socket.emit("dmcall:sync", (inc: DmCallIncoming | null) => showIncoming(inc));
    });

    return () => {
      stopSync();
      socket.off("dmcall:incoming", showIncoming);
      socket.off("dmcall:accepted", handleAccepted);
      socket.off("dmcall:ended", handleEnded);
      socket.off("dmcall:signal", handleSignal);
      socket.off("dmcall:peer_mute", handlePeerMute);
      socket.off("disconnect", handleDisconnect);
    };
  }, [socket, finish, flushIce, sendOffer, sendSignal, startTone, update]);

  // Keep the socket up while ringing or talking, even in a hidden tab.
  const busy = view.phase !== "idle" && view.phase !== "ended";
  useEffect(() => {
    if (!busy) return;
    return holdSocketAwake();
  }, [busy]);

  // Leaving the site mid-call ends it cleanly (and frees the mic).
  useEffect(
    () => () => {
      const callId = callIdRef.current;
      if (callId) socketRef.current?.emit("dmcall:hangup", { callId });
      attemptRef.current += 1;
      cleanupMedia();
      if (endTimerRef.current) clearTimeout(endTimerRef.current);
    },
    [cleanupMedia]
  );

  return { view, start, accept, decline, hangup, toggleMute };
}
