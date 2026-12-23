// DMs the server writes on someone's behalf: the owner's welcome message
// (lib/welcomeDm.ts) and "Missed voice call" lines (lib/voice/dmCall.ts).
// Same effects as a normal send: message, conversation preview + unread,
// live delivery, bell notification and push.
//
// Keep this file free of any "next/…" import — server.ts loads it.
import { Conversation } from "@/models/Conversation";
import { DirectMessage } from "@/models/DirectMessage";
import { Notification } from "@/models/Notification";
import { initialRequestFields } from "@/lib/dmRequests";
import { toDmPayload } from "@/lib/dm";
import { sendPushToUser } from "@/lib/push";
import { getIO } from "@/lib/socket";

/** The conversation between two people, created if needed. Returns its id. */
export async function ensureConversation(userA: string, userB: string): Promise<string | null> {
  const participants = [userA, userB].sort();
  const participantsKey = participants.join("_");
  try {
    const conv = await Conversation.findOneAndUpdate(
      { participantsKey },
      {
        $setOnInsert: {
          participants,
          participantsKey,
          unreadCount: {},
          lastMessage: { content: null, sentAt: null, senderId: null },
          ...initialRequestFields(participants),
        },
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    )
      .select("_id")
      .lean();
    return conv ? String(conv._id) : null;
  } catch {
    // Two upserts raced on the unique key; the other one created it.
    const conv = await Conversation.findOne({ participantsKey }).select("_id").lean();
    return conv ? String(conv._id) : null;
  }
}

export interface ServerDmOptions {
  conversationId: string;
  sender: { _id: string; name: string; avatar: string | null };
  recipientId: string;
  content: string;
  /** Send a push too (skip it when one already went out, e.g. the ringing call). */
  push?: boolean;
}

export async function sendServerDm(opts: ServerDmOptions): Promise<void> {
  const { conversationId, sender, recipientId, content } = opts;

  const message = await DirectMessage.create({
    conversationId,
    sender: sender._id,
    content,
    type: "text",
    readBy: [{ userId: sender._id, readAt: new Date() }],
  });

  await Conversation.updateOne(
    { _id: conversationId },
    {
      $set: { lastMessage: { content: content.slice(0, 100), sentAt: message.createdAt, senderId: sender._id } },
      $inc: { [`unreadCount.${recipientId}`]: 1 },
    }
  );

  const actor = { userId: sender._id, name: sender.name, avatar: sender.avatar };
  const notification = await Notification.create({
    recipient: recipientId,
    type: "new_dm",
    refModel: "DirectMessage",
    refId: message._id,
    preview: content.slice(0, 100),
    actor,
  });

  try {
    const io = getIO();
    // Anyone with this chat open (both sides) sees it appear.
    io.to(`dm:${conversationId}`).emit("dm:message", toDmPayload(message, conversationId, sender));
    io.to(`user:${recipientId}`).emit("notification:new", {
      _id: notification._id,
      type: "new_dm",
      preview: notification.preview,
      actor,
      createdAt: notification.createdAt,
      isRead: false,
    });
  } catch {
    // Socket server not up — they'll see it on their next load.
  }

  if (opts.push !== false) {
    void sendPushToUser(recipientId, {
      title: sender.name,
      body: content.slice(0, 120),
      url: "/chat",
      tag: `dm-${conversationId}`,
    });
  }
}
