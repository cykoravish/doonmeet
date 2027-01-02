"use client";

import { useEffect, useRef } from "react";
import { ExternalLink, X } from "lucide-react";

interface LinkWarningSheetProps {
  href: string;
  onClose: () => void;
}

// Asked before a link in a chat message opens another website. On a phone a
// new tab is confusing, so this says where the link goes and how to come back.
// Same look as MessageActionsSheet.
export default function LinkWarningSheet({ href, onClose }: LinkWarningSheetProps) {
  const openRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    openRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="absolute inset-0 z-30 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="link-warning-title"
      aria-describedby="link-warning-text"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="composer-backdrop absolute inset-0 bg-black/40"
      />
      <div className="composer-sheet relative w-full max-w-md rounded-t-[24px] border border-border bg-surface px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-lg sm:mb-4 sm:rounded-[24px]">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border sm:hidden" aria-hidden="true" />

        <h2 id="link-warning-title" className="px-1 text-lg font-bold text-text">
          Open another website?
        </h2>
        <div className="mt-3 rounded-[14px] bg-surface-2 px-3.5 py-2.5">
          {/* The real site name, so a disguised link is easy to spot. */}
          <p className="font-bold wrap-anywhere text-text">{new URL(href).hostname}</p>
          <p className="mt-0.5 line-clamp-2 text-[13px] wrap-anywhere text-muted">{href}</p>
        </div>
        <p id="link-warning-text" className="mt-3 px-1 text-[15px] text-muted">
          It opens in a new tab. To come back, return to your DoonMeet tab. Never share a password or OTP there.
        </p>

        <div className="mt-4 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-[14px] bg-surface-2 px-3 text-[15px] font-semibold text-text"
          >
            <X size={18} aria-hidden="true" />
            Cancel
          </button>
          <a
            ref={openRef}
            href={href}
            target="_blank"
            rel="noopener noreferrer nofollow ugc"
            onClick={onClose}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-[14px] bg-primary px-3 text-[15px] font-semibold text-on-primary hover:bg-primary/90"
          >
            <ExternalLink size={18} aria-hidden="true" />
            Open link
          </a>
        </div>
      </div>
    </div>
  );
}
