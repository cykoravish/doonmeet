import { NextResponse } from "next/server";
import { withGuestAllowed, type AuthenticatedRequest } from "@/middleware/auth";
import { generalLimiter } from "@/middleware/rateLimit";
import { getQuizSnapshot } from "@/lib/quiz/engine";

// -------------------------------------------------------
// GET /api/quiz — Doon Quiz state for the chat screen: next start time, the
// round being played (if any), the last winners and, for members, whether
// their reminder is on. Guests poll this while a round is live (they have no
// socket); members get live updates over the socket instead.
// -------------------------------------------------------
export const GET = withGuestAllowed(async (req: AuthenticatedRequest) => {
  const userId = req.user?._id ? String(req.user._id) : null;
  // Guests are limited per IP, not as one shared "guest" bucket.
  const limited = generalLimiter(req, userId ?? undefined);
  if (limited) return limited;

  try {
    const snapshot = await getQuizSnapshot(userId);
    return NextResponse.json(
      { success: true, ...snapshot },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[GET /quiz] Error:", error);
    return NextResponse.json({ success: false, message: "Something went wrong." }, { status: 500 });
  }
});
