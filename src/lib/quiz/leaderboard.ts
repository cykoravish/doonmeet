// Doon Quiz leaderboards: this week's top 10 (plus your own rank), last
// week's champions and the last game's winners. Names and photos come from
// the live user record, so renamed members show their new name and banned or
// deleted ones drop off.

import { connectDB } from "@/lib/db";
import { QuizScore } from "@/models/QuizScore";
import { User } from "@/models/User";
import { getLastQuizResult } from "./engine";
import { istWeekKey, previousWeekKey, type QuizLeaderboard, type QuizLeaderboardRow } from "./shared";

interface ScoreRow {
  user: { _id: unknown; name: string; avatar?: string | null; isActive: boolean; isDeleted?: boolean } | null;
  points: number;
}

async function topForWeek(weekKey: string, limit: number): Promise<QuizLeaderboardRow[]> {
  // Fetch a few extra in case some of them are banned/deleted.
  const rows = await QuizScore.find({ weekKey, points: { $gt: 0 } })
    .sort({ points: -1, updatedAt: 1 })
    .limit(limit + 10)
    .populate({ path: "user", model: User, select: "name avatar isActive isDeleted" })
    .lean<ScoreRow[]>();

  return rows
    .filter((r) => r.user && r.user.isActive && !r.user.isDeleted)
    .slice(0, limit)
    .map((r, i) => ({
      rank: i + 1,
      userId: String(r.user!._id),
      name: r.user!.name,
      avatar: r.user!.avatar ?? null,
      points: r.points,
    }));
}

export async function getQuizLeaderboard(userId: string | null): Promise<QuizLeaderboard> {
  await connectDB();
  const weekKey = istWeekKey(Date.now());

  const [week, lastWeek, last] = await Promise.all([
    topForWeek(weekKey, 10),
    topForWeek(previousWeekKey(weekKey), 3),
    getLastQuizResult(),
  ]);

  let me: QuizLeaderboardRow | null = week.find((r) => r.userId === userId) ?? null;
  if (!me && userId) {
    const mine = await QuizScore.findOne({ user: userId, weekKey }).select("points").lean<{ points: number }>();
    if (mine && mine.points > 0) {
      const ahead = await QuizScore.countDocuments({ weekKey, points: { $gt: mine.points } });
      const user = await User.findById(userId).select("name avatar").lean<{ name: string; avatar?: string | null }>();
      if (user) {
        me = { rank: ahead + 1, userId, name: user.name, avatar: user.avatar ?? null, points: mine.points };
      }
    }
  }

  return { week, me, lastWeek, last };
}
