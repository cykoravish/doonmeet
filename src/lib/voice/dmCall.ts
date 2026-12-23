// One-to-one voice calls with the owner's account (types and rules:
// ./dmCallShared.ts). The server only rings, passes WebRTC setup messages
// between the two phones, and ends calls; audio never touches it. Calls live
// in memory and are gone after a restart (every socket drops then anyway).
//
// Flow: caller "dmcall:start" → every tab of the callee gets
// "dmcall:incoming" (+ a push, so the owner's phone rings even when the site
// is closed) → one tab "dmcall:accept"s → the caller sends the offer over
// "dmcall:signal" → talking. Not answered in DM_CALL_RING_MS, declined or
// cancelled → "📞 Missed voice call" in their chat.
//
// Keep this file free of any "next/…" import — socket.ts loads it.

import crypto from "crypto";
import type { Server as SocketServer, Socket } from "socket.io";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { isOwnerId } from "@/lib/owner";
import { isRateLimited } from "@/lib/rateLimitStore";
import { getSenderState, isBlockedEitherWay } from "@/lib/safety";
import { sendPushToUser } from "@/lib/push";
import { ensureConversation, sendServerDm } from "@/lib/serverDm";
import { cleanSignal, iceServersFor, isInGlobalCall } from "./engine";
import {
  DM_CALL_RING_MS,
  MISSED_CALL_TEXT,
  type DmCallAcceptResult,
  type DmCallEndReason,
  type DmCallIncoming,
  type DmCallParty,
  type DmCallStartResult,
} from "./dmCallShared";

// Members calling the owner; the owner has no limit.
const START_LIMIT = { keyPrefix: "dmcall_start", windowMs: 10 * 60_000, max: 3 };
const SIGNAL_LIMIT = { keyPrefix: "dmcall_signal", windowMs: 60_000, max: 400 };
const ACTION_LIMIT = { keyPrefix: "dmcall_action", windowMs: 60_000, max: 40 };

interface DmCall {
  id: string;
  caller: DmCallParty;
  callee: DmCallParty;
  callerSocketId: string;
  calleeSocketId: string | null; // set when answered
  status: "ringing" | "active";
  conversationId: string;
  ringTimer: ReturnType<typeof setTimeout> | null;
}

interface DmCallState {
  io: SocketServer | null;
  calls: Map<string, DmCall>;
  byUser: Map<string, string>; // userId → callId (both sides)
}

// One state per process, shared with Next's own copy of this module.
const shared = globalThis as typeof globalThis & { __doonDmCall?: DmCallState };
const state: DmCallState = (shared.__doonDmCall ??= { io: null, calls: new Map(), byUser: new Map() });

export function isInDmCall(userId: string): boolean {
  return state.byUser.has(userId);
}

function endCall(call: DmCall, reason: DmCallEndReason): void {
  if (!state.calls.has(call.id)) return; // already ended
  state.calls.delete(call.id);
  if (state.byUser.get(call.caller.userId) === call.id) state.byUser.delete(call.caller.userId);
  if (state.byUser.get(call.callee.userId) === call.id) state.byUser.delete(call.callee.userId);
  if (call.ringTimer) clearTimeout(call.ringTimer);

  const io = state.io;
  if (io) {
    const payload = { callId: call.id, reason };
    // Caller's tab, and every tab of the callee (a ringing call shows on all).
    io.to(call.callerSocketId).to(`user:${call.callee.userId}`).emit("dmcall:ended", payload);
  }

  const wasMissed = call.status === "ringing" && reason !== "answered_elsewhere";
  console.log(`[dmcall] ${call.caller.name} → ${call.callee.name} ended: ${reason}`);
  if (wasMissed) {
    sendServerDm({
      conversationId: call.conversationId,
      sender: { _id: call.caller.userId, name: call.caller.name, avatar: call.caller.avatar },
      recipientId: call.callee.userId,
      content: MISSED_CALL_TEXT,
      // They just declined it themselves — no need to buzz their phone again.
      push: reason !== "declined",
    }).catch((err) => console.error("[dmcall] Missed-call message failed:", err));
  }
}

async function start(socket: Socket, me: DmCallParty, toUserId: unknown): Promise<DmCallStartResult> {
  if (typeof toUserId !== "string" || !/^[a-f\d]{24}$/i.test(toUserId) || toUserId === me.userId) {
    return { ok: false, reason: "error" };
  }
  // Only calls with the owner's account, either way.
  if (!isOwnerId(me.userId) && !isOwnerId(toUserId)) return { ok: false, reason: "not_allowed" };
  if (!isOwnerId(me.userId) && isRateLimited(START_LIMIT, me.userId)) {
    return { ok: false, reason: "slow_down" };
  }
  if (isInDmCall(me.userId) || isInGlobalCall(me.userId)) return { ok: false, reason: "self_busy" };

  const { active } = await getSenderState(me.userId);
  if (!active) return { ok: false, reason: "suspended" };

  await connectDB();
  const other = await User.findById(toUserId).select("name avatar isActive isDeleted").lean();
  if (!other || !other.isActive || other.isDeleted) return { ok: false, reason: "unavailable" };
  if (await isBlockedEitherWay(me.userId, toUserId)) return { ok: false, reason: "blocked" };
  // Checked last (after the awaits) so two people calling at once can't both get through.
  if (isInDmCall(toUserId) || isInGlobalCall(toUserId)) return { ok: false, reason: "busy" };
  if (isInDmCall(me.userId)) return { ok: false, reason: "self_busy" };

  const conversationId = await ensureConversation(me.userId, toUserId);
  if (!conversationId) return { ok: false, reason: "error" };
  if (isInDmCall(toUserId) || isInDmCall(me.userId)) return { ok: false, reason: "busy" };

  const callee: DmCallParty = { userId: toUserId, name: other.name, avatar: other.avatar ?? null };
  const call: DmCall = {
    id: crypto.randomUUID(),
    caller: me,
    callee,
    callerSocketId: socket.id,
    calleeSocketId: null,
    status: "ringing",
    conversationId,
    ringTimer: null,
  };
  state.calls.set(call.id, call);
  state.byUser.set(me.userId, call.id);
  state.byUser.set(toUserId, call.id);
  call.ringTimer = setTimeout(() => endCall(call, "no_answer"), DM_CALL_RING_MS);

  const incoming: DmCallIncoming = { callId: call.id, from: me, iceServers: iceServersFor(toUserId) };
  state.io?.to(`user:${toUserId}`).emit("dmcall:incoming", incoming);
  void sendPushToUser(toUserId, {
    title: `📞 ${me.name} is calling you`,
    body: "Tap to open DoonMeet and answer.",
    url: `/chat?dm=${me.userId}`,
    tag: `dmcall-${call.id}`,
  });
  console.log(`[dmcall] ${me.name} → ${callee.name} ringing`);

  return { ok: true, callId: call.id, iceServers: iceServersFor(me.userId) };
}

function callFor(callId: unknown, userId: string): DmCall | null {
  if (typeof callId !== "string") return null;
  const call = state.calls.get(callId);
  if (!call) return null;
  return call.caller.userId === userId || call.callee.userId === userId ? call : null;
}

/** The other side's socket, if this socket is one of the two in an answered call. */
function peerSocketOf(call: DmCall, socketId: string): string | null {
  if (call.status !== "active") return null;
  if (socketId === call.callerSocketId) return call.calleeSocketId;
  if (socketId === call.calleeSocketId) return call.callerSocketId;
  return null;
}

type Ack<T> = (res: T) => void;

export function initDmCalls(io: SocketServer): void {
  state.io = io;
  for (const call of state.calls.values()) if (call.ringTimer) clearTimeout(call.ringTimer);
  state.calls.clear();
  state.byUser.clear();
}

export function registerDmCallSocket(socket: Socket, me: DmCallParty): void {
  socket.on("dmcall:start", async (data: { toUserId?: unknown }, ack?: Ack<DmCallStartResult>) => {
    if (typeof ack !== "function") return;
    try {
      ack(await start(socket, me, data?.toUserId));
    } catch (err) {
      console.error("[dmcall] start failed:", err);
      ack({ ok: false, reason: "error" });
    }
  });

  // A tab that loads while a call is ringing for this person (e.g. the owner
  // opened the site from the push) asks for it.
  socket.on("dmcall:sync", (ack?: Ack<DmCallIncoming | null>) => {
    if (typeof ack !== "function") return;
    const callId = state.byUser.get(me.userId);
    const call = callId ? state.calls.get(callId) : undefined;
    ack(
      call && call.status === "ringing" && call.callee.userId === me.userId
        ? { callId: call.id, from: call.caller, iceServers: iceServersFor(me.userId) }
        : null
    );
  });

  socket.on("dmcall:accept", (data: { callId?: unknown }, ack?: Ack<DmCallAcceptResult>) => {
    if (typeof ack !== "function") return;
    const call = callFor(data?.callId, me.userId);
    if (!call || call.callee.userId !== me.userId || call.status !== "ringing") {
      return ack({ ok: false, reason: "gone" });
    }
    if (call.ringTimer) clearTimeout(call.ringTimer);
    call.ringTimer = null;
    call.status = "active";
    call.calleeSocketId = socket.id;
    // Other tabs/devices of the callee stop ringing.
    state.io
      ?.to(`user:${me.userId}`)
      .except(socket.id)
      .emit("dmcall:ended", { callId: call.id, reason: "answered_elsewhere" satisfies DmCallEndReason });
    state.io?.to(call.callerSocketId).emit("dmcall:accepted", { callId: call.id });
    console.log(`[dmcall] ${call.caller.name} → ${call.callee.name} answered`);
    ack({ ok: true, iceServers: iceServersFor(me.userId) });
  });

  socket.on("dmcall:decline", (data: { callId?: unknown }) => {
    const call = callFor(data?.callId, me.userId);
    if (call && call.callee.userId === me.userId && call.status === "ringing") endCall(call, "declined");
  });

  // Either side ends it: before an answer that's the caller cancelling.
  socket.on("dmcall:hangup", (data: { callId?: unknown }) => {
    const call = callFor(data?.callId, me.userId);
    if (!call) return;
    if (call.status === "ringing") {
      if (socket.id === call.callerSocketId) endCall(call, "cancelled");
      return;
    }
    if (peerSocketOf(call, socket.id) !== null) endCall(call, "hangup");
  });

  socket.on("dmcall:signal", (msg: { callId?: unknown; data?: unknown }) => {
    const call = callFor(msg?.callId, me.userId);
    if (!call) return;
    const to = peerSocketOf(call, socket.id);
    if (!to) return;
    if (isRateLimited(SIGNAL_LIMIT, me.userId)) return;
    const data = cleanSignal(msg.data);
    if (!data) return;
    state.io?.to(to).emit("dmcall:signal", { callId: call.id, data });
  });

  socket.on("dmcall:mute", (msg: { callId?: unknown; muted?: unknown }) => {
    const call = callFor(msg?.callId, me.userId);
    if (!call || typeof msg?.muted !== "boolean") return;
    const to = peerSocketOf(call, socket.id);
    if (!to || isRateLimited(ACTION_LIMIT, me.userId)) return;
    state.io?.to(to).emit("dmcall:peer_mute", { callId: call.id, muted: msg.muted });
  });

  socket.on("disconnect", () => {
    const callId = state.byUser.get(me.userId);
    const call = callId ? state.calls.get(callId) : undefined;
    if (!call) return;
    // Only the sockets actually in the call matter; a callee's other tab closing doesn't.
    if (socket.id === call.callerSocketId) {
      endCall(call, call.status === "ringing" ? "cancelled" : "disconnected");
    } else if (socket.id === call.calleeSocketId) {
      endCall(call, "disconnected");
    }
  });
}
