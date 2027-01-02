// Who is on a one-to-one call with the owner right now (./dmCall.ts runs the
// calls). In its own file so the public-chat call (./engine.ts) can ask too
// without the two engines importing each other.
//
// Keep this file free of any "next/…" import — socket.ts loads it.
import type { Server as SocketServer } from "socket.io";
import type { DmCallParty } from "./dmCallShared";

export interface DmCall {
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
export const dmCallState: DmCallState = (shared.__doonDmCall ??= {
  io: null,
  calls: new Map(),
  byUser: new Map(),
});

/** Ringing or talking on a call with the owner. */
export function isInDmCall(userId: string): boolean {
  return dmCallState.byUser.has(userId);
}
