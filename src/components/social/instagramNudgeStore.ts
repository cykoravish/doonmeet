import { sendGAEvent } from "@next/third-parties/google";

// Browser-only helpers shared by InstagramNudge (when to show) and
// InstagramClickTracker (clicks on any Instagram link). Call them from
// effects and event handlers only, never during render.

const STORAGE_KEY = "doonmeet:ig-nudge";
const DAY_MS = 24 * 60 * 60 * 1000;
/** Days to wait after show 1 and after show 2. */
const GAP_DAYS = [7, 30];
export const MAX_SHOWS = 3;

/** Fired on window after a click on an Instagram link, so an open nudge closes. */
export const INSTAGRAM_VISITED_EVENT = "doonmeet:instagram-visited";

export interface NudgeState {
  shows: number;
  /** When it was last shown (ms). */
  last: number;
  /** Visited our Instagram from the site: never show again. */
  done: boolean;
}

/** null when localStorage is blocked or the saved value is broken. */
export function readNudgeState(): NudgeState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { shows: 0, last: 0, done: false };
    const saved = JSON.parse(raw) as Partial<NudgeState>;
    return {
      shows: Number.isFinite(saved.shows) ? Number(saved.shows) : 0,
      last: Number.isFinite(saved.last) ? Number(saved.last) : 0,
      done: saved.done === true,
    };
  } catch {
    return null;
  }
}

export function writeNudgeState(state: NudgeState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function isNudgeDue(state: NudgeState, now: number): boolean {
  if (state.done || state.shows >= MAX_SHOWS) return false;
  if (state.shows === 0) return true;
  return now - state.last >= GAP_DAYS[state.shows - 1] * DAY_MS;
}

export function markInstagramVisited() {
  const state = readNudgeState();
  if (state && !state.done) writeNudgeState({ ...state, done: true });
}

// Live site only, so local testing never lands in DoonMeet's Analytics.
export function trackInstagram(event: string, params: Record<string, string | number>) {
  if (window.location.hostname !== "doonmeet.in") return;
  try {
    sendGAEvent("event", event, params);
  } catch {
    // Analytics must never break the page.
  }
}
