"use client";

import { useEffect } from "react";
import { INSTAGRAM_VISITED_EVENT, markInstagramVisited, trackInstagram } from "./instagramNudgeStore";

// Mounted once in the root layout, so it covers every page (chat too). A
// click on any Instagram link (`a[data-ig]`, see InstagramLink):
// - goes to Google Analytics as "instagram_click" with its placement, so we
//   can see which spot brings people to Instagram;
// - stops the Instagram nudge for good: they've found us.
export default function InstagramClickTracker() {
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-ig]") : null;
      if (!link) return;
      markInstagramVisited();
      window.dispatchEvent(new Event(INSTAGRAM_VISITED_EVENT));
      trackInstagram("instagram_click", { placement: link.dataset.ig || "unknown" });
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return null;
}
