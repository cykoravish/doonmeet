// Global-chat voice call: who is on the call, and passing WebRTC setup
// messages between them. One call at a time, at most VOICE_MAX_MEMBERS people,
// logged-in members only (the socket requires an account).
//
// The audio itself never touches this server: phones connect to each other
// directly (or through the TURN relay, encrypted, when a network blocks
// that). Nothing is stored — the call lives in memory and is gone when the
// last person leaves.
//
// When someone starts a call, the owner gets a push notification and an email
// (at most once every OWNER_ALERT_COOLDOWN_MS).
//
// Keep this file free of any "next/…" import — socket.ts loads it.

import crypto from "crypto";
import type { Server as SocketServer, Socket } from "socket.io";
import { sendPushToUser } from "@/lib/push";
import { sendVoiceCallStartedEmail } from "@/lib/email";
import { OWNER_USER_ID, isOwnerId } from "@/lib/owner";
import { isRateLimited } from "@/lib/rateLimitStore";
import { getSenderState } from "@/lib/safety";
import { isInDmCall } from "./dmCallState";
import {
  VOICE_MAX_MEMBERS,
  type VoiceCallPublic,
  type VoiceEndedReason,
  type VoiceIceServer,
  type VoiceJoinResult,
  type VoiceSignal,
  type VoiceStateEvent,
} from "./shared";

const ROOM = "room:global";
const OWNER_ALERT_COOLDOWN_MS = 10 * 60 * 1000;
const TURN_CREDENTIAL_TTL_S = 6 * 60 * 60;

const JOIN_LIMIT = { keyPrefix: "voice_join", windowMs: 60_000, max: 8 };
// One call setup is an offer/answer plus a few dozen network candidates per
// person; reconnects repeat it. This only stops floods.
const SIGNAL_LIMIT = { keyPrefix: "voice_signal", windowMs: 60_000, max: 600 };
const ACTION_LIMIT = { keyPrefix: "voice_action", windowMs: 60_000, max: 40 };
const SYNC_LIMIT = { keyPrefix: "voice_sync", windowMs: 60_000, max: 30 };

const MAX_SDP_LENGTH = 20_000;
const MAX_CANDIDATE_LENGTH = 1_000;

interface VoiceSocketUser {
  userId: string;
  name: string;
  avatar: string | null;
}

interface Member extends VoiceSocketUser {
  socketId: string;
  muted: boolean;
  joinedAt: number;
}

interface Call {
  id: string;
  startedAt: number;
  members: Map<string, Member>;
}

interface VoiceState {
  io: SocketServer | null;
  call: Call | null;
  lastOwnerAlertAt: number;
}

// API routes run in Next's own copy of this module; keep one shared state per
// process (like the quiz engine and getIO()).
const shared = globalThis as typeof globalThis & { __doonVoice?: VoiceState };
const state: VoiceState = (shared.__doonVoice ??= { io: null, call: null, lastOwnerAlertAt: 0 });

// ------------------------------------------------------------------ state out

function toPublic(call: Call | null): VoiceCallPublic | null {
  if (!call) return null;
  return {
    callId: call.id,
    startedAt: new Date(call.startedAt).toISOString(),
    members: [...call.members.values()]
      .sort((a, b) => a.joinedAt - b.joinedAt)
      .map((m) => ({
        userId: m.userId,
        name: m.name,
        avatar: m.avatar,
        muted: m.muted,
        isOwner: isOwnerId(m.userId),
      })),
  };
}

export function getVoiceState(): VoiceStateEvent {
  return { call: toPublic(state.call) };
}

/** On the public-chat call right now (one-to-one calls treat them as busy). */
export function isInGlobalCall(userId: string): boolean {
  return !!state.call?.members.has(userId);
}

/** The public chat, plus everyone on the call (they may be on the Messages tab). */
function broadcast(): void {
  const io = state.io;
  if (!io) return;
  let target = io.to(ROOM);
  for (const m of state.call?.members.values() ?? []) target = target.to(m.socketId);
  target.emit("voice:state", getVoiceState());
}

function removeMember(userId: string, reason?: VoiceEndedReason): void {
  const call = state.call;
  const member = call?.members.get(userId);
  if (!call || !member) return;
  call.members.delete(userId);
  if (reason) state.io?.to(member.socketId).emit("voice:ended", { reason });
  if (call.members.size === 0) state.call = null;
  broadcast();
}

// ------------------------------------------------------------------ ICE / TURN

/**
 * STUN finds each phone's public address. TURN relays audio for networks
 * where a direct connection fails (common on Indian mobile data). Set
 * TURN_URLS (comma-separated, e.g. "turn:turn.doonmeet.in:3478") and
 * TURN_SECRET (coturn's static-auth-secret) to enable it; credentials are
 * short-lived, so the secret never reaches the browser.
 */
export function iceServersFor(userId: string): VoiceIceServer[] {
  const servers: VoiceIceServer[] = [
    { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] },
  ];
  const urls = (process.env.TURN_URLS ?? "")
    .split(",")
    .map((u) => u.trim())
    .filter(Boolean);
  const secret = process.env.TURN_SECRET ?? "";
  if (urls.length > 0 && secret) {
    const username = `${Math.floor(Date.now() / 1000) + TURN_CREDENTIAL_TTL_S}:${userId}`;
    const credential = crypto.createHmac("sha1", secret).update(username).digest("base64");
    servers.push({ urls, username, credential });
  }
  return servers;
}

// ------------------------------------------------------------------ owner alert

function alertOwner(starterName: string): void {
  const now = Date.now();
  if (now - state.lastOwnerAlertAt < OWNER_ALERT_COOLDOWN_MS) return;
  state.lastOwnerAlertAt = now;
  void sendPushToUser(OWNER_USER_ID, {
    title: "🎙 Voice call in the public chat",
    body: `${starterName} started a voice call. Tap to join.`,
    url: "/chat",
    tag: "voice-call",
  });
  sendVoiceCallStartedEmail(starterName).catch((err) =>
    console.error("[voice] Owner email failed:", err)
  );
}

// ------------------------------------------------------------------ actions

async function join(socket: Socket, user: VoiceSocketUser): Promise<VoiceJoinResult> {
  if (isRateLimited(JOIN_LIMIT, user.userId)) return { ok: false, reason: "slow_down" };

  // Banned, or muted from the public chat after reports — no calls either.
  const { active, mutedUntil } = await getSenderState(user.userId);
  if (!active) return { ok: false, reason: "suspended" };
  if (mutedUntil) return { ok: false, reason: "muted" };
  // One call at a time (dmCall.ts checks the same the other way round).
  if (isInDmCall(user.userId)) return { ok: false, reason: "on_call" };

  let call = state.call;
  const existing = call?.members.get(user.userId);
  // Already on the call from another tab or device: move to this one.
  if (call && existing && existing.socketId !== socket.id) {
    state.io
      ?.to(existing.socketId)
      .emit("voice:ended", { reason: "other_tab" satisfies VoiceEndedReason });
    call.members.delete(user.userId);
  }
  if (call && !call.members.has(user.userId) && call.members.size >= VOICE_MAX_MEMBERS) {
    return { ok: false, reason: "full" };
  }

  let started = false;
  if (!call) {
    call = { id: crypto.randomUUID(), startedAt: Date.now(), members: new Map() };
    state.call = call;
    started = true;
  }

  const peers = [...call.members.keys()].filter((id) => id !== user.userId);
  call.members.set(user.userId, {
    ...user,
    socketId: socket.id,
    muted: false,
    joinedAt: existing?.joinedAt ?? Date.now(),
  });
  broadcast();

  if (started && !isOwnerId(user.userId)) alertOwner(user.name);
  console.log(`[voice] ${user.name} joined (${call.members.size}/${VOICE_MAX_MEMBERS})`);

  return { ok: true, callId: call.id, peers, iceServers: iceServersFor(user.userId), started };
}

/** The member entry for this exact socket (not another tab of the same person). */
function memberOn(socket: Socket, userId: string): Member | null {
  const m = state.call?.members.get(userId);
  return m && m.socketId === socket.id ? m : null;
}

export function cleanSignal(data: unknown): VoiceSignal | null {
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  if (d.type === "offer" || d.type === "answer") {
    if (typeof d.sdp !== "string" || d.sdp.length === 0 || d.sdp.length > MAX_SDP_LENGTH)
      return null;
    return { type: d.type, sdp: d.sdp };
  }
  if (d.type === "ice") {
    const c = d.candidate as Record<string, unknown> | null;
    if (!c || typeof c !== "object") return null;
    if (typeof c.candidate !== "string" || c.candidate.length > MAX_CANDIDATE_LENGTH) return null;
    const sdpMid = typeof c.sdpMid === "string" && c.sdpMid.length <= 64 ? c.sdpMid : null;
    const sdpMLineIndex =
      typeof c.sdpMLineIndex === "number" &&
      Number.isInteger(c.sdpMLineIndex) &&
      c.sdpMLineIndex >= 0 &&
      c.sdpMLineIndex < 16
        ? c.sdpMLineIndex
        : null;
    return { type: "ice", candidate: { candidate: c.candidate, sdpMid, sdpMLineIndex } };
  }
  return null;
}

type Ack<T> = (res: T) => void;

export function initVoice(io: SocketServer): void {
  state.io = io;
  // A restart drops every socket, so any call from before is over.
  state.call = null;
}

export function registerVoiceSocket(socket: Socket, user: VoiceSocketUser): void {
  socket.on("voice:sync", (ack?: Ack<VoiceStateEvent | null>) => {
    if (typeof ack !== "function") return;
    if (isRateLimited(SYNC_LIMIT, user.userId)) return ack(null);
    ack(getVoiceState());
  });

  socket.on("voice:join", async (ack?: Ack<VoiceJoinResult>) => {
    if (typeof ack !== "function") return;
    try {
      ack(await join(socket, user));
    } catch (err) {
      console.error("[voice] join failed:", err);
      ack({ ok: false, reason: "error" });
    }
  });

  socket.on("voice:leave", () => {
    if (memberOn(socket, user.userId)) removeMember(user.userId);
  });

  // { to, data } → passed to that person only, if both of you are on the call.
  socket.on("voice:signal", (msg: { to?: unknown; data?: unknown }) => {
    if (!memberOn(socket, user.userId)) return;
    if (isRateLimited(SIGNAL_LIMIT, user.userId)) return;
    const to = typeof msg?.to === "string" ? state.call?.members.get(msg.to) : undefined;
    if (!to || to.userId === user.userId) return;
    const data = cleanSignal(msg.data);
    if (!data) return;
    state.io?.to(to.socketId).emit("voice:signal", { from: user.userId, data });
  });

  socket.on("voice:mute", (data: { muted?: unknown }) => {
    const me = memberOn(socket, user.userId);
    if (!me || typeof data?.muted !== "boolean") return;
    if (isRateLimited(ACTION_LIMIT, user.userId)) return;
    if (me.muted === data.muted) return;
    me.muted = data.muted;
    broadcast();
  });

  // Owner only: take someone off the call.
  socket.on("voice:remove", (data: { userId?: unknown }) => {
    if (!isOwnerId(user.userId)) return;
    if (typeof data?.userId !== "string" || data.userId === user.userId) return;
    if (isRateLimited(ACTION_LIMIT, user.userId)) return;
    if (!state.call?.members.has(data.userId)) return;
    console.log(`[voice] Owner removed ${data.userId} from the call`);
    removeMember(data.userId, "removed");
  });

  // Owner only: mute someone. Their phone switches the mic off; they can
  // switch it back on (this is a nudge, not a ban — Remove is for that).
  socket.on("voice:mute_member", (data: { userId?: unknown }) => {
    if (!isOwnerId(user.userId)) return;
    if (typeof data?.userId !== "string" || data.userId === user.userId) return;
    if (isRateLimited(ACTION_LIMIT, user.userId)) return;
    const target = state.call?.members.get(data.userId);
    if (!target || target.muted) return;
    target.muted = true;
    state.io?.to(target.socketId).emit("voice:force_mute");
    broadcast();
  });

  socket.on("disconnect", () => {
    if (memberOn(socket, user.userId)) removeMember(user.userId);
  });
}
