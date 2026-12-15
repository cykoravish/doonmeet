"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCircle2, Share, X } from "lucide-react";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import { enablePushNotifications, getPushSubscriptionStatus, isPushSupported } from "@/lib/push-client";
import {
  MAX_DISMISSALS,
  isPushPromptDue,
  readPushPromptState,
  trackPushPrompt,
  writePushPromptState,
} from "./pushPromptStore";

/*
 * "Turn on notifications" card at the top of the Messages list. DoonMeet no
 * longer emails people about new messages, so push is the only way they hear
 * about one while the site is closed.
 *
 * - Shows only when push can work here and isn't on yet, and the browser
 *   hasn't blocked it (a blocked prompt can't be asked again from the page).
 * - "Not now" hides it for 3 days, then 14; after the 3rd it never returns.
 * - iPhone/iPad outside the Home Screen app can't get push at all, so there
 *   it explains "Add to Home Screen" instead (same limits).
 * - Permission already granted but no subscription (cleared site data, a
 *   new install): subscribe again quietly, no card.
 * - No working localStorage means no card: it couldn't keep the limits.
 */

type View = "hidden" | "ask" | "ios" | "done";

const DONE_HIDE_MS = 4000;
const TURN_ON_TIMEOUT_MS = 20000;

function isIOSBrowserTab(): boolean {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true;
  return ios && !standalone;
}

export default function PushPrompt() {
  const [view, setView] = useState<View>("hidden");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const show = (next: View) => {
      if (cancelled) return;
      setView(next);
      trackPushPrompt(next === "ios" ? "shown_ios" : "shown");
    };

    (async () => {
      const state = readPushPromptState();
      if (!state) return;
      const due = isPushPromptDue(state, Date.now());

      if (!isPushSupported()) {
        if (due && isIOSBrowserTab()) show("ios");
        return;
      }
      if (Notification.permission === "denied") return;

      const subscribed = await getPushSubscriptionStatus();
      if (subscribed || cancelled) return;

      if (Notification.permission === "granted") {
        // Allowed before, subscription lost: fix it without asking.
        await enablePushNotifications();
        return;
      }
      if (due) show("ask");
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (view !== "done") return;
    const timer = window.setTimeout(() => setView("hidden"), DONE_HIDE_MS);
    return () => window.clearTimeout(timer);
  }, [view]);

  if (view === "hidden") return null;

  function dismiss() {
    const state = readPushPromptState() ?? { dismissals: 0, last: 0 };
    writePushPromptState({
      dismissals: state.dismissals + 1,
      last: Date.now(),
    });
    setView("hidden");
    trackPushPrompt("dismissed");
  }

  async function turnOn() {
    setBusy(true);
    setError("");
    // Some browsers (e.g. Brave with Google push off) never finish
    // subscribing: give up instead of spinning forever.
    const err = await Promise.race([
      enablePushNotifications(),
      new Promise<string>((resolve) =>
        window.setTimeout(() => resolve("This browser couldn't turn on notifications. Please try another browser."), TURN_ON_TIMEOUT_MS)
      ),
    ]);
    setBusy(false);
    if (!err) {
      setView("done");
      trackPushPrompt("enabled");
      return;
    }
    if (Notification.permission === "denied") {
      // Blocked in the browser's own popup: the page can't ask again.
      writePushPromptState({ dismissals: MAX_DISMISSALS, last: Date.now() });
      trackPushPrompt("blocked");
      setError("Notifications are blocked. You can allow them later from your browser's site settings.");
      return;
    }
    setError(err);
  }

  if (view === "done") {
    return (
      <div
        role="status"
        className="mb-2 flex items-center gap-3 rounded-[16px] border border-border bg-primary-soft px-3 py-3 text-primary-fg"
      >
        <CheckCircle2 size={20} aria-hidden="true" className="shrink-0" />
        <p className="text-[15px] font-semibold">Done! You&apos;ll now get a notification for new messages.</p>
      </div>
    );
  }

  const ios = view === "ios";

  return (
    <section
      aria-label="Turn on notifications"
      className="mb-2 rounded-[16px] border border-border bg-surface p-3"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-primary-soft text-primary-fg">
          <Bell size={19} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-[15px] leading-snug font-bold text-text">Never miss a message 🔔</p>
          {ios ? (
            <p className="mt-1 text-sm leading-snug text-muted">
              On iPhone, tap <Share size={14} aria-label="Share" className="inline align-[-2px]" /> in Safari,
              then <strong className="font-semibold text-text">Add to Home Screen</strong>. Open DoonMeet from
              there to turn on notifications.
            </p>
          ) : (
            <p className="mt-1 text-sm leading-snug text-muted">
              Turn on notifications to know the moment someone messages you, even when DoonMeet is closed.
            </p>
          )}
        </div>
        <IconButton label="Close" variant="ghost" onClick={dismiss} className="-mt-1.5 -mr-1.5">
          <X size={18} aria-hidden="true" />
        </IconButton>
      </div>

      {error && <p className="mt-2 text-sm text-danger">{error}</p>}

      <div className="mt-3 flex gap-2">
        {ios ? (
          <Button variant="secondary" size="sm" className="flex-1" onClick={dismiss}>
            Got it
          </Button>
        ) : error && Notification.permission === "denied" ? (
          <Button variant="secondary" size="sm" className="flex-1" onClick={() => setView("hidden")}>
            OK
          </Button>
        ) : (
          <>
            <Button size="sm" className="flex-1" onClick={turnOn} loading={busy}>
              Turn on
            </Button>
            <Button variant="ghost" size="sm" className="flex-1" onClick={dismiss} disabled={busy}>
              Not now
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
