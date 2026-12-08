// Doon Quiz engine: runs the nightly 9 PM quiz inside the public chat.
//
// Everything happens on the server: picking questions, timing, checking
// answers and scoring. The right answer is only sent out at the reveal, so
// nobody can read it from the page early. No AI, no paid API: the questions
// are hand-written in src/data/quizQuestions.ts.
//
// Keep this file free of any "next/…" import — server.ts and socket.ts load
// it. API routes run in Next's own copy of this module, so the live game is
// kept on globalThis (same process), like getIO() in lib/socket.ts.

import type { Server as SocketServer, Socket } from "socket.io";
import { connectDB } from "@/lib/db";
import { QuizRound } from "@/models/QuizRound";
import { QuizScore } from "@/models/QuizScore";
import { QuizReminder } from "@/models/QuizReminder";
import { User } from "@/models/User";
import { sendPushToUser } from "@/lib/push";
import { isOwnerId } from "@/lib/owner";
import { isRateLimited } from "@/lib/rateLimitStore";
import { QUIZ_QUESTIONS, type QuizQuestion } from "@/data/quizQuestions";
import {
  QUIZ_ENDED_HOLD_MS,
  QUIZ_INTRO_MS,
  QUIZ_QUESTION_MS,
  QUIZ_QUESTIONS_PER_ROUND,
  QUIZ_REVEAL_MS,
  istDayKey,
  istWeekKey,
  nextQuizStart,
  quizPoints,
  type QuizLastResult,
  type QuizLivePublic,
  type QuizPhase,
  type QuizPlayerScore,
  type QuizRevealPublic,
  type QuizSnapshot,
  type QuizYou,
} from "./shared";

const ROOM = "room:global";
/** Questions used in this many recent rounds are skipped when picking. */
const NO_REPEAT_ROUNDS = 12;
const TOP_LIVE = 5;
const LAST_RESULT_TTL_MS = 5 * 60 * 1000;

// Tests only: QUIZ_TIME_SCALE=0.1 plays a whole round in ~30 seconds.
const TIME_SCALE = Number(process.env.QUIZ_TIME_SCALE) > 0 ? Number(process.env.QUIZ_TIME_SCALE) : 1;
const scaled = (ms: number) => Math.max(300, Math.round(ms * TIME_SCALE));
const INTRO_MS = scaled(QUIZ_INTRO_MS);
const QUESTION_MS = scaled(QUIZ_QUESTION_MS);
const REVEAL_MS = scaled(QUIZ_REVEAL_MS);
const ENDED_HOLD_MS = scaled(QUIZ_ENDED_HOLD_MS);

// "Are you there?" re-syncs after a reconnect — a few a minute is plenty.
const QUIZ_SYNC_LIMIT = { keyPrefix: "quiz_sync", windowMs: 60_000, max: 20 };

interface PreparedQuestion {
  id: string;
  q: string;
  options: string[];
  answer: number;
  fact: string;
  link: string | null;
}

interface Player {
  userId: string;
  name: string;
  avatar: string | null;
  points: number;
  correct: number;
}

interface LiveRound {
  id: string;
  practice: boolean;
  questions: PreparedQuestion[];
  index: number;
  phase: QuizPhase;
  phaseEndsAt: number | null;
  questionStartedAt: number;
  /** Answers to the current question, by user id. */
  answers: Map<string, { choice: number; ms: number }>;
  players: Map<string, Player>;
  reveal: QuizRevealPublic | null;
  finalTop: QuizPlayerScore[] | null;
  timer: ReturnType<typeof setTimeout> | null;
}

interface QuizState {
  io: SocketServer | null;
  live: LiveRound | null;
  starting: boolean;
  answeredTimer: ReturnType<typeof setTimeout> | null;
  last: { value: QuizLastResult | null; loadedAt: number } | null;
}

const shared = globalThis as typeof globalThis & { __doonQuiz?: QuizState };
const state: QuizState = (shared.__doonQuiz ??= {
  io: null,
  live: null,
  starting: false,
  answeredTimer: null,
  last: null,
});

export interface QuizSocketUser {
  userId: string;
  name: string;
  avatar: string | null;
}

// ------------------------------------------------------------------ setup

/**
 * Called once from server.ts after the socket server starts. In production a
 * fresh process isn't playing anything, so a round still marked "live" was cut
 * off by a restart. Not in dev: local dev uses the LIVE database.
 */
export async function initQuiz(io: SocketServer, opts: { closeStaleRounds: boolean }): Promise<void> {
  state.io = io;
  if (!opts.closeStaleRounds) return;
  try {
    await connectDB();
    await QuizRound.updateMany({ status: "live" }, { $set: { status: "abandoned" } });
  } catch (err) {
    console.error("[quiz] Couldn't close stale rounds:", err);
  }
}

// ------------------------------------------------------------------ helpers

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function prepare(q: QuizQuestion): PreparedQuestion {
  const options = shuffle([q.correct, ...q.wrong]);
  return {
    id: q.id,
    q: q.q,
    options,
    answer: options.indexOf(q.correct),
    fact: q.fact,
    link: q.link ?? null,
  };
}

async function pickQuestions(): Promise<PreparedQuestion[]> {
  // Practice rounds don't count, so testing never uses up tonight's questions.
  const recent = await QuizRound.find({ status: { $in: ["live", "done", "abandoned"] }, dayKey: { $type: "string" } })
    .sort({ startedAt: -1 })
    .limit(NO_REPEAT_ROUNDS)
    .select("questionIds")
    .lean<{ questionIds: string[] }[]>();
  const used = new Set(recent.flatMap((r) => r.questionIds ?? []));

  const fresh = shuffle(QUIZ_QUESTIONS.filter((q) => !used.has(q.id)));
  const picked = fresh.slice(0, QUIZ_QUESTIONS_PER_ROUND);
  if (picked.length < QUIZ_QUESTIONS_PER_ROUND) {
    const rest = shuffle(QUIZ_QUESTIONS.filter((q) => used.has(q.id)));
    picked.push(...rest.slice(0, QUIZ_QUESTIONS_PER_ROUND - picked.length));
  }
  return picked.map(prepare);
}

function ranked(round: LiveRound): Player[] {
  return [...round.players.values()].sort((a, b) => b.points - a.points || b.correct - a.correct);
}

function toScore(p: Player): QuizPlayerScore {
  return { userId: p.userId, name: p.name, avatar: p.avatar, points: p.points };
}

function livePublic(round: LiveRound): QuizLivePublic {
  const current = round.index >= 0 ? round.questions[round.index] : null;
  const showQuestion = current && (round.phase === "question" || round.phase === "reveal");
  return {
    roundId: round.id,
    practice: round.practice,
    phase: round.phase,
    index: round.index,
    total: round.questions.length,
    endsAt: round.phaseEndsAt,
    question: showQuestion ? { q: current.q, options: current.options } : null,
    reveal: round.phase === "reveal" ? round.reveal : null,
    answered: round.answers.size,
    players: round.players.size,
    top: round.finalTop ?? ranked(round).slice(0, TOP_LIVE).map(toScore),
  };
}

function broadcast(): void {
  if (!state.io) return;
  state.io.to(ROOM).emit("quiz:state", {
    now: Date.now(),
    live: state.live ? livePublic(state.live) : null,
  });
}

function schedule(round: LiveRound, ms: number, next: () => void): void {
  if (round.timer) clearTimeout(round.timer);
  round.phaseEndsAt = Date.now() + ms;
  round.timer = setTimeout(() => {
    try {
      next();
    } catch (err) {
      console.error("[quiz] Step failed:", err);
    }
  }, ms);
}

// ------------------------------------------------------------------ game flow

export type StartResult = { ok: true; roundId: string } | { ok: false; reason: "running" | "already" | "error" };

/**
 * Starts a round. `dayKey` is set for the nightly game (only one per night,
 * across processes); the owner's practice rounds pass null.
 */
export async function startQuizRound(dayKey: string | null): Promise<StartResult> {
  if (state.live || state.starting) return { ok: false, reason: "running" };
  state.starting = true;
  try {
    await connectDB();
    const questions = await pickQuestions();
    const fields = {
      status: "live" as const,
      startedAt: new Date(),
      questionIds: questions.map((q) => q.id),
    };

    let roundId: string | null = null;
    if (dayKey) {
      // Reminders already created tonight's round ("scheduled") — claim it.
      const claimed = await QuizRound.findOneAndUpdate(
        { dayKey, status: "scheduled" },
        { $set: fields },
        { returnDocument: "after" }
      ).lean<{ _id: unknown }>();
      if (claimed) {
        roundId = String(claimed._id);
      } else {
        try {
          const created = await QuizRound.create({ dayKey, ...fields });
          roundId = String(created._id);
        } catch (err) {
          if ((err as { code?: number }).code === 11000) return { ok: false, reason: "already" };
          throw err;
        }
      }
    } else {
      const created = await QuizRound.create({ dayKey: null, ...fields });
      roundId = String(created._id);
    }

    const round: LiveRound = {
      id: roundId,
      practice: !dayKey,
      questions,
      index: -1,
      phase: "intro",
      phaseEndsAt: null,
      questionStartedAt: 0,
      answers: new Map(),
      players: new Map(),
      reveal: null,
      finalTop: null,
      timer: null,
    };
    state.live = round;
    schedule(round, INTRO_MS, () => nextQuestion(round));
    broadcast();
    console.log(`[quiz] Round ${roundId} started${dayKey ? ` (${dayKey})` : " (test)"}`);
    return { ok: true, roundId };
  } catch (err) {
    console.error("[quiz] Couldn't start a round:", err);
    return { ok: false, reason: "error" };
  } finally {
    state.starting = false;
  }
}

function nextQuestion(round: LiveRound): void {
  if (state.live !== round) return;
  round.index += 1;
  if (round.index >= round.questions.length) {
    void endRound(round);
    return;
  }
  round.phase = "question";
  round.answers = new Map();
  round.reveal = null;
  round.questionStartedAt = Date.now();
  schedule(round, QUESTION_MS, () => reveal(round));
  broadcast();
}

function reveal(round: LiveRound): void {
  if (state.live !== round) return;
  const question = round.questions[round.index];
  const counts = question.options.map(() => 0);
  const rightOnes: { name: string; ms: number }[] = [];

  for (const [userId, a] of round.answers) {
    counts[a.choice] += 1;
    const player = round.players.get(userId);
    if (!player) continue;
    const correct = a.choice === question.answer;
    const gained = correct ? quizPoints(a.ms, QUESTION_MS) : 0;
    if (correct) {
      player.points += gained;
      player.correct += 1;
      rightOnes.push({ name: player.name, ms: a.ms });
    }
    const you: QuizYou = { index: round.index, correct, gained, points: player.points };
    state.io?.to(`user:${userId}`).emit("quiz:you", you);
  }

  round.reveal = {
    answer: question.answer,
    counts,
    fastest: rightOnes.sort((a, b) => a.ms - b.ms).slice(0, 3),
    fact: question.fact,
    link: question.link,
  };
  round.phase = "reveal";
  schedule(round, REVEAL_MS, () => nextQuestion(round));
  broadcast();
}

async function endRound(round: LiveRound): Promise<void> {
  if (state.live !== round) return;
  if (round.timer) clearTimeout(round.timer);
  round.phase = "ended";
  round.phaseEndsAt = null;
  round.reveal = null;

  const players = ranked(round);
  let top: QuizPlayerScore[] = [];
  try {
    await connectDB();
    // Banned or deleted meanwhile → off the winners list.
    const okIds = new Set(
      (
        await User.find({
          _id: { $in: players.map((p) => p.userId) },
          isActive: true,
          isDeleted: { $ne: true },
        })
          .select("_id")
          .lean<{ _id: unknown }[]>()
      ).map((u) => String(u._id))
    );
    top = players.filter((p) => okIds.has(p.userId) && p.points > 0).slice(0, TOP_LIVE).map(toScore);
    round.finalTop = top;
    broadcast();

    const endedAt = new Date();
    await QuizRound.updateOne(
      { _id: round.id },
      {
        $set: {
          status: round.practice ? "practice" : "done",
          endedAt,
          players: players.length,
          top: top.map((t) => ({ user: t.userId, name: t.name, avatar: t.avatar, points: t.points })),
        },
      }
    );

    const weekKey = istWeekKey(Date.now());
    if (players.length > 0 && !round.practice) {
      await QuizScore.bulkWrite(
        players
          .filter((p) => okIds.has(p.userId))
          .map((p) => ({
            updateOne: {
              filter: { user: p.userId, weekKey },
              update: { $inc: { points: p.points, rounds: 1, correct: p.correct } },
              upsert: true,
            },
          }))
      );
    }
    if (players.length > 0 && !round.practice) {
      state.last = {
        value: { endedAt: endedAt.toISOString(), players: players.length, top },
        loadedAt: Date.now(),
      };
    }
    console.log(`[quiz] Round ${round.id} done${round.practice ? " (practice)" : ""}: ${players.length} player(s)`);
  } catch (err) {
    console.error("[quiz] Couldn't save the round:", err);
    round.finalTop = round.finalTop ?? players.slice(0, TOP_LIVE).map(toScore);
    broadcast();
  }

  // Keep the results on screen for a bit, then close the quiz card.
  round.timer = setTimeout(() => {
    if (state.live !== round) return;
    state.live = null;
    broadcast();
  }, ENDED_HOLD_MS);
}

// ------------------------------------------------------------------ answers & sync

function emitAnsweredSoon(): void {
  if (state.answeredTimer) return;
  state.answeredTimer = setTimeout(() => {
    state.answeredTimer = null;
    const round = state.live;
    if (!round || round.phase !== "question" || !state.io) return;
    state.io.to(ROOM).emit("quiz:answered", {
      index: round.index,
      answered: round.answers.size,
      players: round.players.size,
    });
  }, 400);
}

type Ack = (res: { ok: boolean; reason?: string; choice?: number }) => void;

/** Records an answer. Exported for tests; the socket handler calls it. */
export function submitQuizAnswer(
  user: QuizSocketUser,
  data: unknown
): { ok: true; choice: number } | { ok: false; reason: string } {
  const round = state.live;
  const d = data as { index?: unknown; choice?: unknown } | null;
  const index = d?.index;
  const choice = d?.choice;
  if (!round || round.phase !== "question") return { ok: false, reason: "closed" };
  if (!Number.isInteger(index) || index !== round.index) return { ok: false, reason: "closed" };
  const options = round.questions[round.index].options.length;
  if (!Number.isInteger(choice) || (choice as number) < 0 || (choice as number) >= options) {
    return { ok: false, reason: "invalid" };
  }
  if (round.answers.has(user.userId)) return { ok: false, reason: "already" };

  const ms = Math.min(QUESTION_MS, Date.now() - round.questionStartedAt);
  round.answers.set(user.userId, { choice: choice as number, ms });
  if (!round.players.has(user.userId)) {
    round.players.set(user.userId, {
      userId: user.userId,
      name: user.name,
      avatar: user.avatar,
      points: 0,
      correct: 0,
    });
  }
  emitAnsweredSoon();
  return { ok: true, choice: choice as number };
}

export function registerQuizSocket(socket: Socket, user: QuizSocketUser): void {
  socket.on("quiz:answer", (data: unknown, ack?: Ack) => {
    const res = submitQuizAnswer(user, data);
    if (typeof ack === "function") ack(res);
  });

  // Fresh state for this player (after opening the chat or a reconnect).
  socket.on("quiz:sync", async (ack?: (snap: QuizSnapshot | null) => void) => {
    if (typeof ack !== "function") return;
    if (isRateLimited(QUIZ_SYNC_LIMIT, user.userId)) return ack(null);
    try {
      ack(await getQuizSnapshot(user.userId));
    } catch (err) {
      console.error("[quiz] sync failed:", err);
      ack(null);
    }
  });

  // Owner only: play a practice round right now (scores don't count).
  socket.on("quiz:start_now", async (ack?: (res: StartResult) => void) => {
    if (!isOwnerId(user.userId)) return;
    const res = await startQuizRound(null);
    if (typeof ack === "function") ack(res);
  });
}

// ------------------------------------------------------------------ reads

async function getLastResult(): Promise<QuizLastResult | null> {
  if (state.last && Date.now() - state.last.loadedAt < LAST_RESULT_TTL_MS) return state.last.value;
  await connectDB();
  const doc = await QuizRound.findOne({ status: "done", players: { $gt: 0 } })
    .sort({ endedAt: -1 })
    .select("endedAt players top")
    .lean<{
      endedAt: Date;
      players: number;
      top: { user: unknown; name: string; avatar: string | null; points: number }[];
    }>();
  const value: QuizLastResult | null = doc
    ? {
        endedAt: doc.endedAt.toISOString(),
        players: doc.players,
        top: doc.top.map((t) => ({
          userId: String(t.user),
          name: t.name,
          avatar: t.avatar ?? null,
          points: t.points,
        })),
      }
    : null;
  state.last = { value, loadedAt: Date.now() };
  return value;
}

export { getLastResult as getLastQuizResult };

export async function getQuizSnapshot(userId: string | null): Promise<QuizSnapshot> {
  const now = Date.now();
  const round = state.live;
  const [last, reminder] = await Promise.all([
    getLastResult(),
    userId ? QuizReminder.exists({ user: userId }).then((r) => !!r) : Promise.resolve(null),
  ]);
  const player = round && userId ? round.players.get(userId) : undefined;
  return {
    now,
    nextStartAt: nextQuizStart(now),
    live: round ? livePublic(round) : null,
    mine:
      round && userId
        ? {
            index: round.index,
            choice: round.phase === "question" || round.phase === "reveal"
              ? (round.answers.get(userId)?.choice ?? null)
              : null,
            points: player?.points ?? 0,
          }
        : null,
    last,
    reminder,
    canStart: !!userId && isOwnerId(userId),
  };
}

// ------------------------------------------------------------------ nightly jobs

/** 8:45 PM: push "quiz in 15 minutes" to everyone who asked for it. */
export async function sendQuizReminders(): Promise<void> {
  try {
    await connectDB();
    const dayKey = istDayKey(Date.now());
    // One process per night gets to send (see QuizRound's dayKey index).
    const lock = await QuizRound.updateOne(
      { dayKey },
      { $setOnInsert: { dayKey, status: "scheduled" } },
      { upsert: true }
    );
    if (lock.upsertedCount !== 1) return;

    const wanted = await QuizReminder.find().select("user").lean<{ user: unknown }[]>();
    const users = await User.find({
      _id: { $in: wanted.map((r) => r.user) },
      isActive: true,
      isDeleted: { $ne: true },
    })
      .select("_id")
      .lean<{ _id: unknown }[]>();

    const payload = {
      title: "Doon Quiz starts in 15 minutes",
      body: "10 Dehradun questions at 9 PM in the public chat. Come play!",
      url: "/chat",
      tag: "doon-quiz",
    };
    // A few at a time — sendPushToUser never throws.
    for (let i = 0; i < users.length; i += 10) {
      await Promise.all(users.slice(i, i + 10).map((u) => sendPushToUser(String(u._id), payload)));
    }
    console.log(`[quiz] Reminders sent to ${users.length} member(s)`);
  } catch (err) {
    if ((err as { code?: number }).code === 11000) return; // another process won the lock
    console.error("[quiz] Reminder job failed:", err);
  }
}

/** 9 PM: start tonight's quiz. */
export async function startNightlyQuiz(): Promise<void> {
  const res = await startQuizRound(istDayKey(Date.now()));
  if (!res.ok) console.log(`[quiz] Nightly round not started: ${res.reason}`);
}
