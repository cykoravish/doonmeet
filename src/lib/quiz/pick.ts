// Doon Quiz: chooses and orders tonight's questions (see engine.ts).
// Pure functions, no database, so they're easy to test.
//
// A good night is a mix, not 10 random picks:
// - at most 3 questions from one topic, and at most 2 "which year" ones
// - never two questions about the same thing (same place page or `group`),
//   so one question can't give away another's answer
// - a few fun-format questions (clue, emoji, odd one out, which is true)
// - a fun one to open and one to close, the year questions near the end

import type { QuizQuestion } from "@/data/quizQuestions";

const MAX_PER_TOPIC = 3;
const MAX_DATE_QUESTIONS = 2;
const FUN_PER_ROUND = 3;

/** "In which year…" style questions: fine now and then, dull in a row. */
export function isDateQuestion(q: QuizQuestion): boolean {
  return /\b\d{4}s?\b/.test(q.correct) && /\b(year|decade|date|when)\b/i.test(q.q);
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * `fresh` = questions not played lately, `used` = the rest; both already
 * shuffled. Fresh ones always come first; old ones only fill gaps.
 */
export function buildRound(fresh: QuizQuestion[], used: QuizQuestion[], count: number): QuizQuestion[] {
  const picked: QuizQuestion[] = [];
  const topics = new Map<string, number>();
  const groups = new Set<string>();
  let dates = 0;

  // strict 2: every rule · 1: only "nothing about the same thing" · 0: anything
  const fits = (q: QuizQuestion, strict: number) => {
    if (picked.includes(q)) return false;
    const group = q.group ?? q.link;
    if (strict >= 1 && group && groups.has(group)) return false;
    if (strict >= 2) {
      if ((topics.get(q.topic) ?? 0) >= MAX_PER_TOPIC) return false;
      if (isDateQuestion(q) && dates >= MAX_DATE_QUESTIONS) return false;
    }
    return true;
  };
  const fill = (pool: QuizQuestion[], limit: number, strict: number) => {
    for (const q of pool) {
      if (picked.length >= limit) return;
      if (!fits(q, strict)) continue;
      picked.push(q);
      topics.set(q.topic, (topics.get(q.topic) ?? 0) + 1);
      const group = q.group ?? q.link;
      if (group) groups.add(group);
      if (isDateQuestion(q)) dates++;
    }
  };

  fill(fresh.filter((q) => q.kind), FUN_PER_ROUND, 2);
  fill(fresh, count, 2);
  fill(used, count, 2);
  for (const strict of [1, 0]) {
    fill(fresh, count, strict);
    fill(used, count, strict);
  }
  return orderRound(picked);
}

/** A fun question first and last, year questions just before the end. */
function orderRound(picked: QuizQuestion[]): QuizQuestion[] {
  const fun = picked.filter((q) => q.kind);
  const dated = picked.filter((q) => !q.kind && isDateQuestion(q));
  const rest = picked.filter((q) => !q.kind && !isDateQuestion(q));
  const first = fun.shift();
  const last = fun.shift();
  const middle = shuffle([...rest, ...fun]);
  return [first, ...middle, ...dated, last].filter((q): q is QuizQuestion => !!q);
}
