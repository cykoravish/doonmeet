// One-to-one voice calls with the owner's account ("Doon Meet", lib/owner.ts):
// types shared by the server engine (src/lib/voice/dmCall.ts) and the browser
// (src/components/call/). Keep it free of server-only imports.
//
// Only calls where one side is the owner are allowed, both ways. Audio goes
// phone to phone (WebRTC, same setup as the public-chat call); nothing is
// recorded or stored except a "Missed voice call" line in the chat.

import type { VoiceIceServer, VoiceSignal } from "./shared";

/** How long a call rings before it counts as missed. */
export const DM_CALL_RING_MS = 30_000;

export const MISSED_CALL_TEXT = "📞 Missed voice call";

export interface DmCallParty {
  userId: string;
  name: string;
  avatar: string | null;
}

export type DmCallStartError =
  | "not_allowed" // neither side is the owner
  | "busy" // the other person is already on a call
  | "self_busy" // you're already on a call
  | "blocked"
  | "suspended"
  | "slow_down"
  | "unavailable" // account not found / deleted
  | "error";

export type DmCallStartResult =
  | { ok: true; callId: string; iceServers: VoiceIceServer[] }
  | { ok: false; reason: DmCallStartError };

export type DmCallAcceptResult =
  | { ok: true; iceServers: VoiceIceServer[] }
  | { ok: false; reason: "gone" };

/** Sent to every tab of the person being called. */
export interface DmCallIncoming {
  callId: string;
  from: DmCallParty;
  /** For the callee's connection, ready before they answer. */
  iceServers: VoiceIceServer[];
}

export type DmCallEndReason =
  | "declined" // callee said no
  | "no_answer" // rang out
  | "cancelled" // caller hung up before it was answered
  | "hangup" // someone ended an answered call
  | "disconnected" // someone's connection dropped
  | "answered_elsewhere"; // callee picked up on another tab/device

export interface DmCallEnded {
  callId: string;
  reason: DmCallEndReason;
}

export interface DmCallSignalMsg {
  callId: string;
  data: VoiceSignal;
}
