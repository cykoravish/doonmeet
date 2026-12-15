import { sendGAEvent } from "@next/third-parties/google";

// Browser-only helpers for PushPrompt: when the "turn on notifications" card
// may show. Call them from effects and event handlers only, never in render.

const STORAGE_KEY = "doonmeet:push-prompt";
const DAY_MS = 24 * 60 * 60 * 1000;
/** Days to wait after the 1st and the 2nd "Not now". */
const GAP_DAYS = [3, 14];
/** After this many "Not now"s the card never comes back. */
export const MAX_DISMISSALS = 3;

export interface PushPromptState {
  dismissals: number;
  /** When "Not now" was last pressed (ms). */
  last: number;
}

/** null when localStorage is blocked or the saved value is broken. */
export function readPushPromptState(): PushPromptState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { dismissals: 0, last: 0 };
    const saved = JSON.parse(raw) as Partial<PushPromptState>;
    return {
      dismissals: Number.isFinite(saved.dismissals) ? Number(saved.dismissals) : 0,
      last: Number.isFinite(saved.last) ? Number(saved.last) : 0,
    };
  } catch {
    return null;
  }
}

export function writePushPromptState(state: PushPromptState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function isPushPromptDue(state: PushPromptState, now: number): boolean {
  if (state.dismissals >= MAX_DISMISSALS) return false;
  if (state.dismissals === 0) return true;
  return now - state.last >= GAP_DAYS[state.dismissals - 1] * DAY_MS;
}

// Live site only, so local testing never lands in DoonMeet's Analytics.
export function trackPushPrompt(action: string) {
  if (window.location.hostname !== "doonmeet.in") return;
  try {
    sendGAEvent("event", "push_prompt", { action });
  } catch {
    // Analytics must never break the page.
  }
}
