"use client";

// "Start / join the voice call?" bottom sheet. Shown before the browser asks
// for the microphone, so nobody ends up on a call by accident and everyone
// knows what happens (max 5 people, nothing recorded).

import { useEffect, useRef, useState } from "react";
import { Headphones, Loader2, Phone, ShieldCheck, Users } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { buttonClasses } from "@/components/ui/Button";
import { VOICE_MAX_MEMBERS, type VoiceCallPublic } from "@/lib/voice/shared";

interface VoiceJoinSheetProps {
  call: VoiceCallPublic | null;
  /** Joins (or starts) the call; resolves to an error message, or null on success. */
  onConfirm: () => Promise<string | null>;
  onClose: () => void;
}

export default function VoiceJoinSheet({ call, onConfirm, onClose }: VoiceJoinSheetProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const count = call?.members.length ?? 0;
  const full = count >= VOICE_MAX_MEMBERS;

  useEffect(() => {
    confirmRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function confirm() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const err = await onConfirm();
    setBusy(false);
    if (err) setError(err);
    else onClose();
  }

  return (
    <div
      className="absolute inset-0 z-30 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-sheet-title"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="composer-backdrop absolute inset-0 bg-black/40"
      />
      <div className="composer-sheet relative w-full max-w-md rounded-t-[24px] border border-border bg-surface px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-lg sm:mb-4 sm:rounded-[24px]">
        <div
          className="mx-auto mb-4 h-1 w-10 rounded-full bg-border sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-primary-soft text-primary-fg">
            <Phone size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="voice-sheet-title" className="text-lg font-bold">
              {call ? "Join the voice call" : "Start a voice call"}
            </h2>
            <p className="text-[14px] text-muted">
              {call
                ? full
                  ? "The call is full right now."
                  : `${count} of ${VOICE_MAX_MEMBERS} on the call`
                : "Talk live with people in the public chat"}
            </p>
          </div>
        </div>

        {call && count > 0 && (
          <ul className="mt-4 flex flex-wrap gap-3" aria-label="On the call">
            {call.members.map((m) => (
              <li key={m.userId} className="flex w-14 flex-col items-center gap-1">
                <Avatar name={m.name} src={m.avatar} size={44} />
                <span className="w-full truncate text-center text-[12px] text-muted">
                  {m.name.split(" ")[0]}
                </span>
              </li>
            ))}
          </ul>
        )}

        <ul className="mt-4 space-y-2.5 text-[14px]">
          <li className="flex items-start gap-2.5">
            <Users size={18} className="mt-0.5 shrink-0 text-primary-fg" aria-hidden="true" />
            <span>
              Up to {VOICE_MAX_MEMBERS} people talk together. Everyone in the chat can see
              who&apos;s on the call.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-primary-fg" aria-hidden="true" />
            <span>Nothing is recorded or saved.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Headphones size={18} className="mt-0.5 shrink-0 text-primary-fg" aria-hidden="true" />
            <span>Earphones give the clearest sound.</span>
          </li>
        </ul>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-[12px] bg-danger/10 px-3 py-2 text-[14px] font-medium text-danger"
          >
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2">
          <button
            ref={confirmRef}
            type="button"
            onClick={confirm}
            disabled={busy || full}
            className={buttonClasses("primary", "md", "w-full gap-2")}
          >
            {busy ? (
              <>
                <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                Connecting…
              </>
            ) : (
              <>
                <Phone size={18} aria-hidden="true" />
                {full ? "Call is full" : call ? "Join call" : "Start call"}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className={buttonClasses("ghost", "md", "w-full")}
          >
            Not now
          </button>
        </div>
        {!full && (
          <p className="mt-2 text-center text-[12px] text-muted">
            Your browser will ask to use the microphone.
          </p>
        )}
      </div>
    </div>
  );
}
