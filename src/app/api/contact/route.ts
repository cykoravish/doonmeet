import { NextResponse, after } from "next/server";
import { randomBytes } from "crypto";
import { connectDB } from "@/lib/db";
import { ContactMessage } from "@/models/ContactMessage";
import { withGuestAllowed, AuthenticatedRequest } from "@/middleware/auth";
import { validateBody } from "@/middleware/validate";
import { contactLimiter } from "@/middleware/rateLimit";
import { contactSchema, type ContactInput } from "@/validations/contact";
import { CONTACT_MIN_FILL_MS, contactReference, contactTopicLabel } from "@/lib/contactShared";
import { sendContactAckEmail, sendContactAlertEmail } from "@/lib/email";

const DAY_MS = 24 * 60 * 60 * 1000;
// Emails share Resend's small free daily quota with sign-up codes, so a
// flood of messages can't use it up: confirmations go to at most 2 messages
// per address a day and 30 in total; admin alerts stop after 50 a day (the
// dashboard Inbox still gets every message).
const ACK_PER_EMAIL_PER_DAY = 2;
const ACK_TOTAL_PER_DAY = 30;
const ALERT_TOTAL_PER_DAY = 50;

// -------------------------------------------------------
// POST /api/contact — the /contact form. Open to everyone: guests, members,
// and banned members too (they may want to appeal).
// -------------------------------------------------------
export const POST = withGuestAllowed(async (req: AuthenticatedRequest) => {
  const userId = req.user ? String(req.user._id) : null;
  const limited = contactLimiter(req, userId ?? undefined);
  if (limited) return limited;

  const result = await validateBody(req, contactSchema);
  if (result instanceof NextResponse) return result;
  const input = result.data as ContactInput;

  // Bots fill the hidden field or "type" the whole form in a blink. They get
  // the normal success answer (so they learn nothing), but nothing is saved or sent.
  if (
    input.website ||
    typeof input.elapsedMs !== "number" ||
    input.elapsedMs < CONTACT_MIN_FILL_MS
  ) {
    return NextResponse.json(
      {
        success: true,
        reference: `#${randomBytes(3).toString("hex").toUpperCase()}`,
        confirmationEmail: false,
      },
      { status: 201 }
    );
  }

  // One line, no stray whitespace — it ends up in an email subject.
  const name = input.name?.replace(/\s+/g, " ").trim() || req.user?.name || null;
  const source = input.source?.replace(/[^a-z0-9-]/gi, "").slice(0, 40) || null;

  try {
    await connectDB();

    const since = new Date(Date.now() - DAY_MS);
    const [sameEmailToday, totalToday] = await Promise.all([
      ContactMessage.countDocuments({ email: input.email, createdAt: { $gte: since } }),
      ContactMessage.countDocuments({ createdAt: { $gte: since } }),
    ]);

    const doc = await ContactMessage.create({
      user: userId,
      name,
      email: input.email,
      topic: input.topic,
      message: input.message,
      source,
    });

    const reference = contactReference(String(doc._id));
    const topicLabel = contactTopicLabel(input.topic);
    const sendAck = sameEmailToday < ACK_PER_EMAIL_PER_DAY && totalToday < ACK_TOTAL_PER_DAY;
    const sendAlert = totalToday < ALERT_TOTAL_PER_DAY;

    // After the response — the sender never waits on the email provider.
    after(async () => {
      const results = await Promise.allSettled([
        sendAlert
          ? sendContactAlertEmail({
              reference,
              topicLabel,
              name,
              email: input.email,
              message: input.message,
              userId,
              source,
            })
          : null,
        sendAck
          ? sendContactAckEmail({
              to: input.email,
              name,
              reference,
              topic: input.topic,
              topicLabel,
              userId,
            })
          : null,
      ]);
      for (const r of results) {
        if (r.status === "rejected") console.error("[POST /contact] email failed:", r.reason);
      }
    });

    return NextResponse.json(
      { success: true, reference, confirmationEmail: sendAck },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /contact] Error:", error);
    return NextResponse.json(
      { success: false, message: "Couldn't send your message. Please try again in a moment." },
      { status: 500 }
    );
  }
});
