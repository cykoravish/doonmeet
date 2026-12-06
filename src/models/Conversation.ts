import mongoose, { Document, Schema } from "mongoose";

export interface IConversation extends Document {
  participants: mongoose.Types.ObjectId[];
  participantsKey: string;
  lastMessage: {
    content: string | null;
    sentAt: Date | null;
    senderId: mongoose.Types.ObjectId | null;
  };
  unreadCount: Map<string, number>;
  /** Message requests (see src/lib/dmRequests.ts). Missing on older chats. */
  status?: "pending" | "accepted" | "declined";
  requestedBy: mongoose.Types.ObjectId | null;
  requestedAt: Date | null;
}

const ConversationSchema = new Schema<IConversation>(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
    // Deterministic "sortedId1_sortedId2" string — this is what enforces
    // "one conversation per pair of users". A unique index directly on
    // `participants` would be a *multikey* index, which enforces
    // uniqueness per array ELEMENT across every document, not per pair —
    // that would let each user appear in at most one conversation, ever.
    participantsKey: { type: String, required: true, unique: true },
    lastMessage: {
      content: { type: String, default: null },
      sentAt: { type: Date, default: null },
      senderId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    },
    // Keyed by userId string — e.g. { "abc123": 3, "def456": 0 }
    unreadCount: { type: Map, of: Number, default: {} },
    // Message requests — the first message to someone waits until they
    // accept (src/lib/dmRequests.ts). NO default on `status` on purpose:
    // Mongoose would fill it in on every chat from before requests existed
    // and lock them; a missing status is read as "accepted" if it has
    // messages. New conversations get it set explicitly.
    status: { type: String, enum: ["pending", "accepted", "declined"] },
    // Who sent the first message (the request), and when — also what the
    // daily request limit counts.
    requestedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    requestedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

ConversationSchema.index({ updatedAt: -1 });
// Daily request limit: "how many requests did this person send in 24h".
ConversationSchema.index({ requestedBy: 1, requestedAt: -1 });

export const Conversation =
  mongoose.models.Conversation ?? mongoose.model<IConversation>("Conversation", ConversationSchema);
