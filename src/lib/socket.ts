import { Server as HttpServer } from "http";
import { Server as SocketServer, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/db";
import { RoomMessage } from "@/models/RoomMessage";
import { DirectMessage } from "@/models/DirectMessage";
import { Conversation } from "@/models/Conversation";
import { Notification } from "@/models/Notification";
import { User } from "@/models/User";
import { maybeSendGlobalChatNotificationEmail } from "@/lib/email";
import { sendPushToUser } from "@/lib/push";
import { getSenderState, isBlockedEitherWay } from "@/lib/safety";
import { watchRoomMessageDeletes } from "@/lib/realtime/roomMessageDeletes";
// Not @/middleware/rateLimit: that imports next/server, which crashes the custom server.
import {
  DM_LIMIT,
  DM_REACT_LIMIT,
  PRESENCE_WATCH_LIMIT,
  ROOM_CHAT_LIMIT,
  isRateLimited,
} from "@/lib/rateLimitStore";
import { getPresenceFor, prepareDmFields, setDmReaction, toDmPayload } from "@/lib/dm";
import { isDmReaction } from "@/lib/dmShared";
import { isOwnerId } from "@/lib/owner";
import { announceAccepted, authorizeDmSend, effectiveStatus, requestViewFor } from "@/lib/dmRequests";
import { prepareRoomReply } from "@/lib/roomChat";
import { isSolicitation } from "@/lib/contentFilter";
import { registerQuizSocket } from "@/lib/quiz/engine";
import { initVoice, registerVoiceSocket } from "@/lib/voice/engine";
import { initDmCalls, registerDmCallSocket } from "@/lib/voice/dmCall";

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET as string;

const isObjectId = (id: unknown): id is string => typeof id === "string" && /^[a-f\d]{24}$/i.test(id);

/** Sockets watching one person's online status (from their Messages list). */
const presenceRoomFor = (userId: string) => `presence:user:${userId}`;

interface AuthenticatedSocket extends Socket {
  userId: string;
  role: string;
  name: string;
  avatar: string | null;
}

let io: SocketServer;
/** See getIO(): how API routes (a separate module instance) reach the server. */
const sharedIO = globalThis as typeof globalThis & { __doonmeetIO?: SocketServer };

// Is this user currently connected with the given room joined? Used to
// avoid spamming a "new message" notification at someone who's already
// looking at that exact conversation in real time.
export function isUserActiveInRoom(server: SocketServer, room: string, userId: string): boolean {
  const socketIds = server.sockets.adapter.rooms.get(room);
  if (!socketIds) return false;
  for (const id of socketIds) {
    const s = server.sockets.sockets.get(id) as AuthenticatedSocket | undefined;
    if (s?.userId === userId) return true;
  }
  return false;
}

// How many live sockets does this user currently have open (multiple tabs/
// devices count separately)? Used to decide whether a single disconnect
// should actually flip them to "offline", or if another tab is still up.
function countUserSockets(server: SocketServer, userId: string): number {
  let count = 0;
  for (const s of server.sockets.sockets.values()) {
    if ((s as AuthenticatedSocket).userId === userId) count += 1;
  }
  return count;
}

export function initSocket(httpServer: HttpServer): SocketServer {
  if (io) return io; // singleton

  io = new SocketServer(httpServer, {
    cors: {
      origin: [process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000", "http://localhost:3000"],
      methods: ["GET", "POST"],
      credentials: true,
    },
    // 20 s (the Socket.IO default). It was 5 s: a slow mobile connection
    // missed the deadline, got dropped and redialled in a loop all day.
    pingTimeout: 20000,
    pingInterval: 25000,
  });
  sharedIO.__doonmeetIO = io;

  // -------------------------------------------------------
  // Auth middleware — runs before every connection
  // -------------------------------------------------------
  io.use(async (socket: Socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ??
        socket.handshake.headers?.cookie
          ?.split(";")
          .find((c) => c.trim().startsWith("access_token="))
          ?.split("=")[1];

      if (!token) return next(new Error("Authentication required"));

      const payload = jwt.verify(token, ACCESS_TOKEN_SECRET) as {
        userId: string;
        role: string;
      };

      await connectDB();
      const user = await User.findById(payload.userId).select("name avatar role isActive").lean();

      if (!user) return next(new Error("User not found"));
      if (!user.isActive) return next(new Error("Account suspended"));

      const s = socket as AuthenticatedSocket;
      s.userId = String(user._id);
      s.role = user.role;
      s.name = user.name;
      s.avatar = user.avatar ?? null;

      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  // -------------------------------------------------------
  // Connection handler
  // -------------------------------------------------------
  io.on("connection", (rawSocket: Socket) => {
    const socket = rawSocket as AuthenticatedSocket;

    console.log(`[socket] Connected: ${socket.name} (${socket.userId})`);

    // Each user joins their personal room for notifications
    socket.join(`user:${socket.userId}`);

    // -------------------------------------------------------
    // PRESENCE — flip user online
    // -------------------------------------------------------
    User.updateOne({ _id: socket.userId }, { $set: { isOnline: true } })
      .then(async () => {
        // A connection that dropped while this write was in flight: its
        // "offline" write may have landed first and been overwritten by this
        // "online" one, leaving the person online for good. Undo it.
        if (socket.disconnected) {
          if (countUserSockets(io, socket.userId) === 0) {
            await User.updateOne({ _id: socket.userId }, { $set: { isOnline: false } });
          }
          return;
        }
        // The members panel ("presence:room") and anyone watching this person
        // from their Messages list (presence:watch). One emit — a socket in
        // both rooms still gets it once.
        io.to("presence:room").to(presenceRoomFor(socket.userId)).emit("presence:update", {
          userId: socket.userId,
          isOnline: true,
          lastSeenAt: null,
        });
      })
      .catch((err) => console.error("[socket] Failed to mark user online:", err));

    // -------------------------------------------------------
    // PUBLIC ROOM — join/leave
    // -------------------------------------------------------
    socket.on("room:join", () => {
      socket.join("room:global");
      console.log(`[socket] ${socket.name} joined global room`);
    });

    socket.on("room:leave", () => {
      socket.leave("room:global");
    });

    // Doon Quiz — answers, re-sync after reconnect, owner test start.
    registerQuizSocket(socket, { userId: socket.userId, name: socket.name, avatar: socket.avatar });

    // Voice call in the public chat (max 5 people, audio phone-to-phone).
    registerVoiceSocket(socket, { userId: socket.userId, name: socket.name, avatar: socket.avatar });

    // One-to-one voice calls with the owner's account (lib/voice/dmCall.ts).
    registerDmCallSocket(socket, { userId: socket.userId, name: socket.name, avatar: socket.avatar });

    // -------------------------------------------------------
    // PUBLIC ROOM — send message
    // -------------------------------------------------------
    // { content, replyToId? } — replyToId quotes another public-chat message.
    socket.on("room:message", async (data: { content: string; replyToId?: string }) => {
      try {
        if (!data?.content || typeof data.content !== "string") return;

        const content = data.content.replace(/<[^>]*>/g, "").trim();
        if (!content || content.length > 500) return;

        // Flood control — same limit as POST /api/room-messages.
        if (isRateLimited(ROOM_CHAT_LIMIT, socket.userId)) {
          socket.emit("room:slow_down");
          return;
        }

        // Banned, or auto-muted after several reports (src/lib/safety.ts).
        // Checked per message — either can start while the socket is open.
        const { active, mutedUntil } = await getSenderState(socket.userId);
        if (!active) {
          socket.disconnect(true);
          return;
        }
        if (mutedUntil) {
          socket.emit("room:muted", { until: mutedUntil.toISOString() });
          return;
        }

        // Escort / adult-service ads never reach the room (src/lib/contentFilter.ts).
        if (isSolicitation(content)) {
          console.warn(`[socket room:message] Blocked an adult-service ad from user ${socket.userId}`);
          socket.emit("room:blocked");
          return;
        }

        // A quote of another public-chat message (null if not a reply, or
        // the original was removed meanwhile — then it's sent without one).
        const reply = await prepareRoomReply(data.replyToId);

        const message = await RoomMessage.create({
          sender: socket.userId,
          content,
          replyTo: reply?.stored ?? null,
        });

        io.to("room:global").emit("room:message", {
          _id: message._id,
          content: message.content,
          createdAt: message.createdAt,
          replyTo: reply?.payload ?? null,
          sender: {
            _id: socket.userId,
            name: socket.name,
            avatar: socket.avatar,
          },
        });

        // Fire-and-forget admin alert — internally throttled (see
        // maybeSendGlobalChatNotificationEmail), so this is safe to call on
        // every message without spamming the admin inbox.
        maybeSendGlobalChatNotificationEmail(socket.name, content).catch((err) =>
          console.error("[socket room:message] Admin notification email failed:", err)
        );
      } catch (error) {
        console.error("[socket room:message] Error:", error);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // -------------------------------------------------------
    // PRESENCE — join/leave the shared presence room. Only sockets that
    // currently have the "All members" panel open subscribe here, so we're
    // not broadcasting presence churn to every connected client all the time.
    // -------------------------------------------------------
    socket.on("presence:join", () => {
      socket.join("presence:room");
    });

    socket.on("presence:leave", () => {
      socket.leave("presence:room");
    });

    // -------------------------------------------------------
    // DMs — join conversation room
    // -------------------------------------------------------
    socket.on("dm:join", async (data: { conversationId: string }) => {
      if (!/^[a-f\d]{24}$/i.test(data?.conversationId)) return;

      try {
        const conversation = await Conversation.findOne({
          _id: data.conversationId,
          participants: socket.userId,
        }).lean();

        if (!conversation) return;

        socket.join(`dm:${data.conversationId}`);

        // Looking at a request someone sent me isn't "seen" — they only get
        // read receipts once I accept (dmRequests.ts → announceAccepted).
        const view = requestViewFor(conversation, socket.userId);
        const sendReceipts = view !== "incoming" && view !== "declined";

        const now = new Date();
        if (sendReceipts) {
          await DirectMessage.updateMany(
            {
              conversationId: data.conversationId,
              sender: { $ne: socket.userId },
              "readBy.userId": { $ne: socket.userId },
            },
            { $push: { readBy: { userId: socket.userId, readAt: now } } }
          );
        }

        await Conversation.updateOne(
          { _id: data.conversationId },
          { $set: { [`unreadCount.${socket.userId}`]: 0 } }
        );

        // Opening this conversation means its unread DM notifications have
        // effectively been seen — clear them so the bell/notifications page
        // stay consistent with the conversation's own read state.
        const otherParticipantId = conversation.participants.find(
          (p: unknown) => String(p) !== socket.userId
        );
        if (otherParticipantId) {
          const { modifiedCount } = await Notification.updateMany(
            {
              recipient: socket.userId,
              type: { $in: ["new_dm", "dm_request"] },
              "actor.userId": otherParticipantId,
              isRead: false,
            },
            { $set: { isRead: true } }
          );
          if (modifiedCount > 0) {
            io.to(`user:${socket.userId}`).emit("notification:read_bulk", {
              count: modifiedCount,
            });
          }
        }

        if (sendReceipts) {
          socket.to(`dm:${data.conversationId}`).emit("dm:read", {
            conversationId: data.conversationId,
            readBy: socket.userId,
            readAt: now,
          });
        }
      } catch (error) {
        console.error("[socket dm:join] Error:", error);
      }
    });

    // -------------------------------------------------------
    // DMs — leave conversation room
    // Clients now share ONE socket per tab, so closing a conversation no
    // longer disconnects. Leaving explicitly matters: isUserActiveInRoom()
    // treats anyone still in the room as "looking at it right now" — new
    // messages would be auto-marked read and their notification skipped.
    // -------------------------------------------------------
    socket.on("dm:leave", (data: { conversationId: string }) => {
      if (!/^[a-f\d]{24}$/i.test(data?.conversationId)) return;
      socket.leave(`dm:${data.conversationId}`);
    });

    // -------------------------------------------------------
    // DMs — send message
    // -------------------------------------------------------
    // { conversationId, content, replyToId? } — a text message, optionally a reply
    // { conversationId, sharedProfileUserId, replyToId? } — a profile card
    socket.on(
      "dm:message",
      async (data: { conversationId: string; content?: string; replyToId?: string; sharedProfileUserId?: string }) => {
      if (!isObjectId(data?.conversationId)) return;

      const isProfileShare = isObjectId(data?.sharedProfileUserId);
      const rawContent = typeof data?.content === "string" ? data.content.replace(/<[^>]*>/g, "").trim() : "";
      if (!isProfileShare && (!rawContent || rawContent.length > 1000)) return;

      // Flood control — same limit as the REST send route. The owner has no limits.
      if (!isOwnerId(socket.userId) && isRateLimited(DM_LIMIT, socket.userId)) {
        socket.emit("dm:slow_down", { conversationId: data.conversationId });
        return;
      }

      try {
        // Banned since this socket connected → stop here.
        if (!(await getSenderState(socket.userId)).active) {
          socket.disconnect(true);
          return;
        }

        const conversation = await Conversation.findOne({
          _id: data.conversationId,
          participants: socket.userId,
        });

        if (!conversation) return;

        const recipientId = conversation.participants.find(
          (p: unknown) => String(p) !== socket.userId
        );

        if (!recipientId) return;

        // Either side blocked the other → DMs are closed both ways.
        if (await isBlockedEitherWay(socket.userId, String(recipientId))) {
          socket.emit("dm:blocked", { conversationId: data.conversationId });
          return;
        }

        // Text / reply quote / profile card — validated the same way as the REST route.
        const prepared = await prepareDmFields(data.conversationId, {
          content: rawContent,
          replyToId: data.replyToId,
          sharedProfileUserId: isProfileShare ? data.sharedProfileUserId : undefined,
        });
        if (!prepared.ok) {
          socket.emit("dm:error", {
            conversationId: data.conversationId,
            code: prepared.code,
            message: prepared.message,
          });
          return;
        }
        const { content } = prepared.fields;

        // Message requests: one message until they accept (dmRequests.ts).
        const allowed = await authorizeDmSend(data.conversationId, socket.userId);
        if (!allowed.ok) {
          socket.emit("dm:error", {
            conversationId: data.conversationId,
            code: allowed.code,
            message: allowed.message,
          });
          return;
        }
        const { isRequest } = allowed;
        if (allowed.acceptedNow) {
          await announceAccepted(io, data.conversationId, socket.userId, String(recipientId));
        }

        const dmRoom = `dm:${data.conversationId}`;
        // Is the recipient already looking at this exact conversation right
        // now? If so, treat the message as instantly read for them — both
        // the unread badge and any notification should reflect that they've
        // already seen it live, not that it's still waiting to be read.
        // Except a request: no "Seen" until they accept.
        const recipientActive = isUserActiveInRoom(io, dmRoom, String(recipientId));
        const readNow = recipientActive && !isRequest;

        const readBy = [{ userId: socket.userId, readAt: new Date() }];
        if (readNow) {
          readBy.push({ userId: recipientId, readAt: new Date() });
        }

        const message = await DirectMessage.create({
          conversationId: data.conversationId,
          sender: socket.userId,
          content,
          type: prepared.fields.type,
          replyTo: prepared.fields.replyTo,
          sharedProfile: prepared.fields.sharedProfile,
          readBy,
        });

        const conversationUpdate: Record<string, unknown> = {
          $set: {
            lastMessage: {
              content: content.slice(0, 100),
              sentAt: message.createdAt,
              senderId: socket.userId,
            },
          },
        };
        if (!recipientActive) {
          conversationUpdate.$inc = { [`unreadCount.${String(recipientId)}`]: 1 };
        }
        await Conversation.updateOne({ _id: data.conversationId }, conversationUpdate);

        const messagePayload = toDmPayload(message, data.conversationId, {
          _id: socket.userId,
          name: socket.name,
          avatar: socket.avatar,
        });

        io.to(dmRoom).emit("dm:message", messagePayload);

        if (readNow) {
          // Let the sender's UI show an instant "read" state for this message.
          socket.emit("dm:read", {
            conversationId: data.conversationId,
            readBy: String(recipientId),
            readAt: readBy[1].readAt,
          });
        }

        // Skip the notification if the recipient already has this exact
        // conversation open — they're seeing the message live via
        // dm:message above, a notification would just be noise (and would
        // make the bell count drift out of sync with what's actually
        // unread).
        if (!recipientActive) {
          const notificationType = isRequest ? "dm_request" : "new_dm";
          const notification = await Notification.create({
            recipient: recipientId,
            type: notificationType,
            refModel: "DirectMessage",
            refId: message._id,
            preview: content.slice(0, 100),
            actor: {
              userId: socket.userId,
              name: socket.name,
              avatar: socket.avatar,
            },
          });

          io.to(`user:${String(recipientId)}`).emit("notification:new", {
            _id: notification._id,
            type: notificationType,
            preview: notification.preview,
            actor: notification.actor,
            createdAt: notification.createdAt,
            isRead: false,
          });

          // Push only — no "new message" emails (users found them irritating).
          sendPushToUser(String(recipientId), {
            title: isRequest ? `${socket.name} sent you a message request` : socket.name,
            body: content.slice(0, 120),
            url: "/chat",
            tag: `dm-${data.conversationId}`,
          }).catch(() => {
            // Errors are already logged inside the helper.
          });
        }
      } catch (error) {
        console.error("[socket dm:message] Error:", error);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // -------------------------------------------------------
    // DMs — emoji reaction. { conversationId, messageId, emoji } sets mine,
    // emoji: null removes it. Everyone in the conversation room gets the
    // message's fresh reaction list. ack({ ok, reactions? }) for the sender.
    // -------------------------------------------------------
    socket.on(
      "dm:react",
      async (
        data: { conversationId: string; messageId: string; emoji: string | null },
        ack?: (res: { ok: boolean; reactions?: { userId: string; emoji: string }[]; code?: string }) => void
      ) => {
        const reply = typeof ack === "function" ? ack : () => {};
        if (!isObjectId(data?.conversationId) || !isObjectId(data?.messageId)) return reply({ ok: false, code: "INVALID" });
        const emoji = data.emoji === null ? null : isDmReaction(data.emoji) ? data.emoji : undefined;
        if (emoji === undefined) return reply({ ok: false, code: "INVALID" });

        if (isRateLimited(DM_REACT_LIMIT, socket.userId)) return reply({ ok: false, code: "SLOW_DOWN" });

        try {
          if (!(await getSenderState(socket.userId)).active) {
            socket.disconnect(true);
            return;
          }

          const conversation = await Conversation.findOne({
            _id: data.conversationId,
            participants: socket.userId,
          })
            .select("participants status requestedBy lastMessage")
            .lean<{
              participants: unknown[];
              status?: "pending" | "accepted" | "declined";
              requestedBy?: unknown;
              lastMessage?: { sentAt?: Date | null };
            }>();
          if (!conversation) return reply({ ok: false, code: "NOT_FOUND" });
          // No reactions on a request — a ❤️ would tell them it was seen.
          if (effectiveStatus(conversation) !== "accepted") return reply({ ok: false, code: "REQUEST" });

          const otherId = conversation.participants.map(String).find((p) => p !== socket.userId);
          if (otherId && (await isBlockedEitherWay(socket.userId, otherId))) {
            socket.emit("dm:blocked", { conversationId: data.conversationId });
            return reply({ ok: false, code: "BLOCKED" });
          }

          const reactions = await setDmReaction(data.conversationId, data.messageId, socket.userId, emoji);
          if (!reactions) return reply({ ok: false, code: "NOT_FOUND" });

          io.to(`dm:${data.conversationId}`).emit("dm:reaction", {
            conversationId: data.conversationId,
            messageId: data.messageId,
            reactions,
          });
          reply({ ok: true, reactions });
        } catch (error) {
          console.error("[socket dm:react] Error:", error);
          reply({ ok: false, code: "ERROR" });
        }
      }
    );

    // -------------------------------------------------------
    // PRESENCE — watch specific people (the Messages list): get their
    // current state in the ack, then presence:update whenever they come
    // online or go offline. People with a block either way are skipped.
    // -------------------------------------------------------
    socket.on(
      "presence:watch",
      async (
        data: { userIds: string[] },
        ack?: (res: { ok: boolean; presence?: Record<string, { isOnline: boolean; lastSeenAt: string | null }> }) => void
      ) => {
        const reply = typeof ack === "function" ? ack : () => {};
        if (!Array.isArray(data?.userIds)) return reply({ ok: false });
        if (isRateLimited(PRESENCE_WATCH_LIMIT, socket.userId)) return reply({ ok: false });
        try {
          const { visible, visibleIds } = await getPresenceFor(socket.userId, data.userIds);
          for (const id of visibleIds) socket.join(presenceRoomFor(id));
          reply({ ok: true, presence: visible });
        } catch (error) {
          console.error("[socket presence:watch] Error:", error);
          reply({ ok: false });
        }
      }
    );

    socket.on("presence:unwatch", (data: { userIds: string[] }) => {
      if (!Array.isArray(data?.userIds)) return;
      for (const id of data.userIds.slice(0, 100)) {
        if (isObjectId(id)) socket.leave(presenceRoomFor(id));
      }
    });

    // -------------------------------------------------------
    // Typing indicators
    // -------------------------------------------------------
    // Only from someone who joined the conversation (dm:join checks they're a participant).
    socket.on("typing:start", (data: { conversationId: string }) => {
      if (!/^[a-f\d]{24}$/i.test(data?.conversationId)) return;
      if (!socket.rooms.has(`dm:${data.conversationId}`)) return;
      socket.to(`dm:${data.conversationId}`).emit("typing:start", {
        conversationId: data.conversationId,
        userId: socket.userId,
        name: socket.name,
      });
    });

    socket.on("typing:stop", (data: { conversationId: string }) => {
      if (!/^[a-f\d]{24}$/i.test(data?.conversationId)) return;
      if (!socket.rooms.has(`dm:${data.conversationId}`)) return;
      socket.to(`dm:${data.conversationId}`).emit("typing:stop", {
        conversationId: data.conversationId,
        userId: socket.userId,
      });
    });

    // -------------------------------------------------------
    // Disconnect
    // -------------------------------------------------------
    socket.on("disconnect", async () => {
      console.log(`[socket] Disconnected: ${socket.name} (${socket.userId})`);

      try {
        // Socket.IO removes this socket from io.sockets.sockets BEFORE it
        // fires "disconnect" (Socket#_onclose → _cleanup → nsp._remove), so
        // the count below no longer includes it — 0 means this was the
        // user's last open tab/device. (It used to check <= 1, which marked
        // people offline while another tab was still open.)
        const remaining = countUserSockets(io, socket.userId);
        const wasLastSocket = remaining === 0;

        const update: Record<string, unknown> = { lastSeenAt: new Date() };
        if (wasLastSocket) update.isOnline = false;

        await User.updateOne({ _id: socket.userId }, update);

        // The owner always shows online (lib/owner.ts). The DB still records
        // them as offline, so DM emails keep reaching them.
        if (wasLastSocket && !isOwnerId(socket.userId)) {
          io.to("presence:room").to(presenceRoomFor(socket.userId)).emit("presence:update", {
            userId: socket.userId,
            isOnline: false,
            lastSeenAt: update.lastSeenAt,
          });
        }
      } catch (error) {
        console.error("[socket disconnect] Error updating presence:", error);
      }
    });
  });

  initVoice(io);
  initDmCalls(io);

  // Admin deletes in the dashboard → remove the message from open chat screens.
  watchRoomMessageDeletes(io);

  return io;
}

export function getIO(): SocketServer {
  // API routes run in Next's own copy of this module, where `io` was never
  // set — the server is shared through globalThis (same process).
  const server = io ?? sharedIO.__doonmeetIO;
  if (!server) throw new Error("Socket.io not initialized");
  return server;
}
