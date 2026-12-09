"use client";

// Remembers (in this browser) that the person closed the Doon Quiz strip, and
// until when. The strip comes back by itself a little before the next game;
// the brain button in the chat header brings it back sooner. Shared by
// QuizPanel and the chat header, so both stay in step (other tabs too).

import { useEffect, useState, useSyncExternalStore } from "react";
import { nextQuizStart } from "@/lib/quiz/shared";

const KEY = "doonmeet:quiz-strip-hidden-until";
/** The strip comes back this long before the game, for the countdown and reminder. */
const BACK_BEFORE_MS = 10 * 60 * 1000;

const listeners = new Set<() => void>();

function read(): number {
  try {
    return Number(localStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
}

function write(value: number | null) {
  try {
    if (value === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, String(value));
  } catch {
    // Private mode / storage full: the strip just stays visible.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/**
 * Hide the strip until 10 minutes before the next game (or until the game
 * starts, if it's already that close). The live game always shows.
 */
export function hideQuizStrip(now: number) {
  const start = nextQuizStart(now);
  write(start - now > BACK_BEFORE_MS ? start - BACK_BEFORE_MS : start);
}

export function showQuizStrip() {
  write(null);
}

/** True while the person has the strip closed. Always false on the server. */
export function useQuizStripHidden(): boolean {
  const until = useSyncExternalStore(subscribe, read, () => 0);
  const [now, setNow] = useState(() => Date.now());
  // Wake up when the hidden time runs out, so the strip comes back on its own.
  useEffect(() => {
    if (until <= now) return;
    const t = setTimeout(() => setNow(Date.now()), until - Date.now() + 100);
    return () => clearTimeout(t);
  }, [until, now]);
  return until > now;
}
