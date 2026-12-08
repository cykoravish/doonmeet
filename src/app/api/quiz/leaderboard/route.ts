import { NextResponse } from "next/server";
import { withGuestAllowed, type AuthenticatedRequest } from "@/middleware/auth";
import { generalLimiter } from "@/middleware/rateLimit";
import { getQuizLeaderboard } from "@/lib/quiz/leaderboard";

// -------------------------------------------------------
// GET /api/quiz/leaderboard — this week's top 10 (+ your rank if you're
// logged in), last week's top 3 and the last game's winners.
// -------------------------------------------------------
export const GET = withGuestAllowed(async (req: AuthenticatedRequest) => {
  const userId = req.user?._id ? String(req.user._id) : null;
  const limited = generalLimiter(req, userId ?? undefined);
  if (limited) return limited;

  try {
    const board = await getQuizLeaderboard(userId);
    return NextResponse.json(
      { success: true, ...board },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[GET /quiz/leaderboard] Error:", error);
    return NextResponse.json({ success: false, message: "Something went wrong." }, { status: 500 });
  }
});
