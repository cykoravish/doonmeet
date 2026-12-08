import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { withAuth, type AuthenticatedRequest } from "@/middleware/auth";
import { generalLimiter } from "@/middleware/rateLimit";
import { QuizReminder } from "@/models/QuizReminder";

// -------------------------------------------------------
// POST   /api/quiz/reminder — "Remind me": push at 8:45 PM on quiz nights
// DELETE /api/quiz/reminder — turn it off
// (Push itself is switched on in the browser first, see lib/push-client.ts.)
// -------------------------------------------------------
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  const limited = generalLimiter(req, String(req.user._id));
  if (limited) return limited;

  try {
    await connectDB();
    await QuizReminder.updateOne(
      { user: req.user._id },
      { $setOnInsert: { user: req.user._id } },
      { upsert: true }
    );
    return NextResponse.json({ success: true, reminder: true });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return NextResponse.json({ success: true, reminder: true }); // double tap
    }
    console.error("[POST /quiz/reminder] Error:", error);
    return NextResponse.json({ success: false, message: "Something went wrong." }, { status: 500 });
  }
});

export const DELETE = withAuth(async (req: AuthenticatedRequest) => {
  const limited = generalLimiter(req, String(req.user._id));
  if (limited) return limited;

  try {
    await connectDB();
    await QuizReminder.deleteOne({ user: req.user._id });
    return NextResponse.json({ success: true, reminder: false });
  } catch (error) {
    console.error("[DELETE /quiz/reminder] Error:", error);
    return NextResponse.json({ success: false, message: "Something went wrong." }, { status: 500 });
  }
});
