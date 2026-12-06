// Message requests — the first DM to someone is a request: one message, then
// nothing more until they accept. Used by the Socket.IO server, the REST
// send route and the conversations API, so every path follows one rule.
//
//   empty    → nobody has written yet (anyone may send the first message)
//   outgoing → I sent the request; I wait (also after they deleted it — the
//              sender is never told)
//   incoming → they sent me a request; I can accept, delete or block
//   declined → I deleted their request (hidden from my lists; opening the
//              chat again shows it as a request I can still accept)
//   none     → an ordinary, open conversation
//
// The owner's account (lib/owner.ts) skips all of this: anyone can message
// them and they can message anyone, with no limits.
//
// Keep this file free of any "next/…" import (see src/lib/rateLimitStore.ts).
import mongoose from "mongoose";
import type { Server as SocketServer } from "socket.io";
import { Conversation } from "@/models/Conversation";
import { DirectMessage } from "@/models/DirectMessage";
import { isOwnerId } from "@/lib/owner";
import type { RequestView } from "@/lib/dmShared";

/** New message requests one person may send in 24 hours. */
export const DAILY_REQUEST_LIMIT = 15;
const DAY_MS = 24 * 60 * 60 * 1000;

type Status = "pending" | "accepted" | "declined";

interface ConversationLike {
  _id?: unknown;
  participants: unknown[];
  status?: Status | null;
  requestedBy?: unknown;
  lastMessage?: { sentAt?: Date | string | null } | null;
}

/** Participant ids as strings (works for raw ids and populated users). */
function participantIds(conv: ConversationLike): string[] {
  return conv.participants.map((p) =>
    p && typeof p === "object" && "_id" in p ? String((p as { _id: unknown })._id) : String(p)
  );
}

export function involvesOwner(conv: ConversationLike): boolean {
  return participantIds(conv).some(isOwnerId);
}

export function effectiveStatus(conv: ConversationLike): Status {
  if (involvesOwner(conv)) return "accepted";
  if (conv.status) return conv.status;
  // Chats from before requests existed: ones with messages stay open,
  // empty ones start out as requests like any new chat.
  return conv.lastMessage?.sentAt ? "accepted" : "pending";
}

/** How `viewerId` sees this conversation (see the table at the top). */
export function requestViewFor(conv: ConversationLike, viewerId: string): RequestView {
  const status = effectiveStatus(conv);
  if (status === "accepted") return "none";
  const by = conv.requestedBy ? String(conv.requestedBy) : null;
  if (!by) return "empty";
  if (by === viewerId) return "outgoing";
  return status === "declined" ? "declined" : "incoming";
}

/** Fields for a conversation being created now. */
export function initialRequestFields(participants: string[]) {
  return participants.some(isOwnerId)
    ? { status: "accepted" as const, requestedBy: null, requestedAt: null }
    : { status: "pending" as const, requestedBy: null, requestedAt: null };
}

export type AuthorizeResult =
  | {
      ok: true;
      /** This message is the request itself (notify as a request, no read receipt). */
      isRequest: boolean;
      /** This message accepted their request (the person asked replied). */
      acceptedNow: boolean;
    }
  | { ok: false; code: "REQUEST_PENDING" | "REQUEST_LIMIT" | "NOT_FOUND"; message: string };

const PENDING_MESSAGE = "Your message request is sent. You can send more once they accept.";
const LIMIT_MESSAGE = `You've sent ${DAILY_REQUEST_LIMIT} new message requests today. Try again tomorrow.`;

/**
 * Decides whether `senderId` may send a message in this conversation right
 * now, and records the request / acceptance it causes. Call it after the
 * participant + block checks and before saving the message.
 */
export async function authorizeDmSend(conversationId: string, senderId: string): Promise<AuthorizeResult> {
  // Two tries: if the other person claims the request at the same moment,
  // re-read and decide again (we're then the one replying).
  for (let attempt = 0; attempt < 2; attempt++) {
    const conv = await Conversation.findOne({ _id: conversationId, participants: senderId })
      .select("participants status requestedBy lastMessage")
      .lean<ConversationLike>();
    if (!conv) return { ok: false, code: "NOT_FOUND", message: "Conversation not found." };

    const view = requestViewFor(conv, senderId);
    if (view === "none") return { ok: true, isRequest: false, acceptedNow: false };
    if (view === "outgoing") {
      // Claimed but the message itself never got saved (a crash between
      // the two) — let them send it rather than leave them stuck.
      if (!conv.lastMessage?.sentAt) return { ok: true, isRequest: true, acceptedNow: false };
      return { ok: false, code: "REQUEST_PENDING", message: PENDING_MESSAGE };
    }

    if (view === "incoming" || view === "declined") {
      // Replying to someone's request accepts it.
      await acceptRequest(conversationId);
      return { ok: true, isRequest: false, acceptedNow: true };
    }

    // view === "empty": this message starts a request.
    const sentToday = await Conversation.countDocuments({
      requestedBy: senderId,
      requestedAt: { $gte: new Date(Date.now() - DAY_MS) },
    });
    if (sentToday >= DAILY_REQUEST_LIMIT) return { ok: false, code: "REQUEST_LIMIT", message: LIMIT_MESSAGE };

    const { modifiedCount } = await Conversation.updateOne(
      { _id: conversationId, requestedBy: null },
      { $set: { status: "pending", requestedBy: new mongoose.Types.ObjectId(senderId), requestedAt: new Date() } },
      { timestamps: false }
    );
    if (modifiedCount === 1) return { ok: true, isRequest: true, acceptedNow: false };
    // Someone else claimed it first — loop and re-read.
  }
  return { ok: false, code: "REQUEST_PENDING", message: PENDING_MESSAGE };
}

/** Opens the conversation for both people. True if it changed. */
export async function acceptRequest(conversationId: string): Promise<boolean> {
  const { modifiedCount } = await Conversation.updateOne(
    { _id: conversationId, status: { $ne: "accepted" } },
    { $set: { status: "accepted" } },
    { timestamps: false }
  );
  return modifiedCount === 1;
}

/**
 * After `accepterId` accepts: the request's messages count as read now (no
 * "Seen" was shown while it was a request), and both people's screens
 * switch to a normal chat.
 */
export async function announceAccepted(
  io: SocketServer | null,
  conversationId: string,
  accepterId: string,
  requesterId: string | null
): Promise<void> {
  const now = new Date();
  await DirectMessage.updateMany(
    { conversationId, sender: { $ne: accepterId }, "readBy.userId": { $ne: accepterId } },
    { $push: { readBy: { userId: accepterId, readAt: now } } }
  );
  if (!io) return;
  io.to(`dm:${conversationId}`).emit("dm:read", { conversationId, readBy: accepterId, readAt: now });
  const rooms = [`user:${accepterId}`, ...(requesterId ? [`user:${requesterId}`] : [])];
  io.to(rooms).emit("dm:accepted", { conversationId });
}

/** Hides a request from the person it was sent to. The sender isn't told. */
export async function declineRequest(conversationId: string): Promise<boolean> {
  const { modifiedCount } = await Conversation.updateOne(
    { _id: conversationId, status: "pending" },
    { $set: { status: "declined" } },
    { timestamps: false }
  );
  return modifiedCount === 1;
}
