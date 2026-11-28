import mongoose, { Document, Schema } from "mongoose";
import { CONTACT_TOPIC_VALUES, type ContactTopic } from "@/lib/contactShared";

// A message sent through the /contact form. Read and answered from the admin
// dashboard (Inbox), which only changes `status` / `resolvedAt` (or deletes spam).
export interface IContactMessage extends Document {
  /** The sender's account, when they were logged in. */
  user: mongoose.Types.ObjectId | null;
  name: string | null;
  /** Where replies go (prefilled from the account, but the sender can change it). */
  email: string;
  topic: ContactTopic;
  message: string;
  /** Page the form was opened from (e.g. "support", "grievance"), for context. */
  source: string | null;
  status: "new" | "read" | "resolved";
  resolvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ContactMessageSchema = new Schema<IContactMessage>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", default: null },
    name: { type: String, trim: true, maxlength: 60, default: null },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    topic: { type: String, enum: CONTACT_TOPIC_VALUES, required: true },
    message: { type: String, required: true, maxlength: 2000 },
    source: { type: String, maxlength: 40, default: null },
    status: { type: String, enum: ["new", "read", "resolved"], default: "new" },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Dashboard Inbox: newest first per status. Email: the per-sender daily
// limit on confirmation emails.
ContactMessageSchema.index({ status: 1, createdAt: -1 });
ContactMessageSchema.index({ email: 1, createdAt: -1 });

export const ContactMessage =
  mongoose.models.ContactMessage ??
  mongoose.model<IContactMessage>("ContactMessage", ContactMessageSchema);
