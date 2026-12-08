// Doon Quiz: types, timings and time helpers shared by the server engine
// (src/lib/quiz/engine.ts), the API routes and the chat UI.
// Keep this file free of server-only imports — the browser bundles it.

/** Nightly start time, India time. */
export const QUIZ_HOUR_IST = 21;
export const QUIZ_QUESTIONS_PER_ROUND = 10;
/** "Starting soon" screen before question 1. */
export const QUIZ_INTRO_MS = 15_000;
export const QUIZ_QUESTION_MS = 20_000;
export const QUIZ_REVEAL_MS = 8_000;
/** How long the final results stay on screen before the quiz card closes. */
export const QUIZ_ENDED_HOLD_MS = 90_000;
/** A right answer is worth 10, plus up to 10 more for answering fast. */
export const QUIZ_BASE_POINTS = 10;
export const QUIZ_SPEED_POINTS = 10;

export type QuizPhase = "intro" | "question" | "reveal" | "ended";

export interface QuizPlayerScore {
  userId: string;
  name: string;
  avatar: string | null;
  points: number;
}

export interface QuizRevealPublic {
  /** Index of the right option. */
  answer: number;
  /** How many people picked each option. */
  counts: number[];
  /** Quickest right answers, fastest first. */
  fastest: { name: string; ms: number }[];
  fact: string;
  link: string | null;
}

/** What everyone (guests too) sees of the round being played. */
export interface QuizLivePublic {
  roundId: string;
  /** Owner's "Start now" round: scores don't count for the leaderboard. */
  practice: boolean;
  phase: QuizPhase;
  /** 0-based question number (-1 during the intro). */
  index: number;
  total: number;
  /** Server time (ms) when this phase ends; null once the round has ended. */
  endsAt: number | null;
  question: { q: string; options: string[] } | null;
  reveal: QuizRevealPublic | null;
  /** People who answered the current question. */
  answered: number;
  /** People who answered at least one question this round. */
  players: number;
  top: QuizPlayerScore[];
}

export interface QuizLastResult {
  endedAt: string;
  players: number;
  top: QuizPlayerScore[];
}

export interface QuizMine {
  /** Question the choice below belongs to. */
  index: number;
  choice: number | null;
  points: number;
}

export interface QuizSnapshot {
  /** Server clock, to correct the phone's clock for countdowns. */
  now: number;
  nextStartAt: number;
  live: QuizLivePublic | null;
  mine: QuizMine | null;
  last: QuizLastResult | null;
  /** null for guests. */
  reminder: boolean | null;
  /** Owner only: may start a test round right away. */
  canStart: boolean;
}

/** Sent to one player after each reveal. */
export interface QuizYou {
  index: number;
  correct: boolean;
  gained: number;
  points: number;
}

export interface QuizLeaderboardRow {
  rank: number;
  userId: string;
  name: string;
  avatar: string | null;
  points: number;
}

export interface QuizLeaderboard {
  week: QuizLeaderboardRow[];
  me: QuizLeaderboardRow | null;
  lastWeek: QuizLeaderboardRow[];
  last: QuizLastResult | null;
}

export function quizPoints(msTaken: number, questionMs = QUIZ_QUESTION_MS): number {
  const left = Math.max(0, Math.min(1, 1 - msTaken / questionMs));
  return QUIZ_BASE_POINTS + Math.round(QUIZ_SPEED_POINTS * left);
}

// ---- India time (UTC+5:30, no daylight saving) ----

const IST_OFFSET_MS = 330 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** "YYYY-MM-DD" of the India date at `ms`. */
export function istDayKey(ms: number): string {
  return new Date(ms + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** Week id: the India date of that week's Monday. Weeks run Monday–Sunday. */
export function istWeekKey(ms: number): string {
  const ist = new Date(ms + IST_OFFSET_MS);
  const daysSinceMonday = (ist.getUTCDay() + 6) % 7;
  return new Date(ms + IST_OFFSET_MS - daysSinceMonday * DAY_MS).toISOString().slice(0, 10);
}

/** The week before `weekKey`. */
export function previousWeekKey(weekKey: string): string {
  return new Date(Date.parse(`${weekKey}T00:00:00Z`) - 7 * DAY_MS).toISOString().slice(0, 10);
}

/** Next 9 PM India time at or after `ms` (today's if it hasn't passed yet). */
export function nextQuizStart(ms: number): number {
  const ist = new Date(ms + IST_OFFSET_MS);
  const todayStartUtc =
    Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate(), QUIZ_HOUR_IST) - IST_OFFSET_MS;
  return ms <= todayStartUtc ? todayStartUtc : todayStartUtc + DAY_MS;
}
