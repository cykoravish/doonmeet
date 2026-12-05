"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Send, X } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import { INSTAGRAM } from "@/lib/social";
import InstagramGlyph from "./InstagramGlyph";
import InstagramLink from "./InstagramLink";
import {
  INSTAGRAM_VISITED_EVENT,
  isNudgeDue,
  readNudgeState,
  trackInstagram,
  writeNudgeState,
} from "./instagramNudgeStore";

/*
 * A small "we're on Instagram" card that floats above the bottom nav (bottom
 * left on desktop). Rare enough that it never nags:
 *
 * - Show 1 comes on the first visit, ~8 s in, so people see the page first.
 * - Closing it brings it back once after 7 days, then once after 30 more.
 *   3 shows max, ever (limits in instagramNudgeStore).
 * - A click on ANY Instagram link on the site (this card, the home card, the
 *   menu, the footer...) stops it for good (InstagramClickTracker).
 * - Never on sign-in, payment or form pages, or on pages that already have
 *   their own bar above the bottom nav. Never over an open sheet or menu,
 *   never while someone is typing, never while the home page's Instagram
 *   card is on screen, and never for visitors who came from Instagram.
 * - No working localStorage (blocked storage) means it never shows: without
 *   storage it couldn't keep track of the limits above.
 */

const FIRST_TRY_MS = 8000;
/** When the moment is wrong (menu open, typing...), look again after this. */
const RETRY_MS = 8000;

// Pages where a pop-up would get in the way: sign-in, payments, forms.
const QUIET_PAGES = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/support",
  "/contact",
  "/promote",
  "/profile",
  "/events/create",
];
// Detail pages under these already have a bar above the bottom nav on
// phones (comment box, Message button). The lists themselves are fine.
const QUIET_DETAIL_PAGES = ["/posts", "/users"];

const MESSAGES = [
  {
    title: "Psst! DoonMeet is on Instagram 👋",
    text: "Doon ke events aur updates, seedha aapki feed mein. Follow karo ya DM, jo mann kare 🙂",
  },
  {
    title: "Doon updates, right in your feed 📸",
    text: "We share events, new spots and community picks on Instagram. Come say hi!",
  },
  {
    title: "Have you met us on Instagram? 🌄",
    text: "Follow us for weekend plans around Dehradun. Last time we ask, promise 🤞",
  },
];

function isQuietPath(pathname: string): boolean {
  return (
    QUIET_PAGES.some((page) => pathname === page || pathname.startsWith(`${page}/`)) ||
    QUIET_DETAIL_PAGES.some((page) => pathname.startsWith(`${page}/`))
  );
}

function cameFromInstagram(): boolean {
  // Opened inside Instagram's in-app browser.
  if (/\bInstagram\b/i.test(navigator.userAgent)) return true;
  try {
    return /(^|\.)instagram\.com$/i.test(new URL(document.referrer).hostname);
  } catch {
    return false; // no referrer
  }
}

function canShowNow(pathname: string): boolean {
  if (isQuietPath(pathname) || document.visibilityState !== "visible") return false;
  // A sheet, the menu or the photo viewer is open.
  if (document.querySelector('[aria-modal="true"]')) return false;
  // Someone is typing: don't pull their eyes away.
  const active = document.activeElement;
  if (active instanceof HTMLElement && (active.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName))) {
    return false;
  }
  // The home page's Instagram card is already on screen.
  const card = document.querySelector("[data-ig-card]");
  if (card) {
    const rect = card.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) return false;
  }
  return true;
}

interface InstagramNudgeProps {
  /** Logged-in member's first name, for a friendlier first greeting. */
  firstName?: string | null;
}

export default function InstagramNudge({ firstName }: InstagramNudgeProps) {
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  // Which message is up (1–3), or 0 while hidden.
  const [showNumber, setShowNumber] = useState(0);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  // They clicked an Instagram link somewhere: close for good.
  useEffect(() => {
    const hide = () => setShowNumber(0);
    window.addEventListener(INSTAGRAM_VISITED_EVENT, hide);
    return () => window.removeEventListener(INSTAGRAM_VISITED_EVENT, hide);
  }, []);

  // Once per page load: is a show due? If so, wait for a calm moment.
  useEffect(() => {
    const state = readNudgeState();
    if (!state || !isNudgeDue(state, Date.now()) || cameFromInstagram()) return;

    let timer = window.setTimeout(function tryShow() {
      if (!canShowNow(pathnameRef.current)) {
        timer = window.setTimeout(tryShow, RETRY_MS);
        return;
      }
      // Read again: another tab may have shown it, or a link was clicked.
      const latest = readNudgeState();
      if (!latest || !isNudgeDue(latest, Date.now())) return;
      const next = { ...latest, shows: latest.shows + 1, last: Date.now() };
      // Counted the moment it appears, so a reload doesn't bring it back.
      if (!writeNudgeState(next)) return;
      setShowNumber(next.shows);
      trackInstagram("instagram_nudge", { action: "shown", show: next.shows });
    }, FIRST_TRY_MS);

    return () => window.clearTimeout(timer);
  }, []);

  if (showNumber === 0 || isQuietPath(pathname)) return null;

  const message = MESSAGES[showNumber - 1] ?? MESSAGES[0];
  const title = showNumber === 1 && firstName ? `Hey ${firstName}! DoonMeet is on Instagram 👋` : message.title;

  function dismiss() {
    setShowNumber(0);
    trackInstagram("instagram_nudge", { action: "dismissed", show: showNumber });
  }

  return (
    <aside
      aria-label="DoonMeet on Instagram"
      className="toast-enter fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 rounded-[20px] border border-border bg-surface p-4 shadow-[0_8px_24px_rgb(0_0_0/0.18)] md:inset-x-auto md:bottom-6 md:left-6 md:w-[22rem]"
    >
      <div className="flex items-start gap-3">
        <span className="bg-instagram flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] text-white">
          <InstagramGlyph size={22} />
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="font-display text-base leading-snug font-bold break-words text-text">{title}</p>
          <p className="mt-1 text-sm leading-snug text-muted">{message.text}</p>
        </div>
        <IconButton label="Close" variant="ghost" onClick={dismiss} className="-mt-1.5 -mr-1.5">
          <X size={18} aria-hidden="true" />
        </IconButton>
      </div>
      <div className="mt-3 flex gap-2">
        <InstagramLink placement="nudge" className={buttonClasses("primary", "md", "flex-1")}>
          <InstagramGlyph size={17} />
          <span className="md:hidden">Follow us</span>
          <span className="hidden md:inline">Follow {INSTAGRAM.label}</span>
        </InstagramLink>
        {/* ig.me chat links only work in the Instagram app, so phones only. */}
        <InstagramLink placement="nudge_dm" dm className={buttonClasses("outline", "md", "flex-1 md:hidden")}>
          <Send size={16} aria-hidden="true" />
          Send a DM
        </InstagramLink>
      </div>
    </aside>
  );
}
