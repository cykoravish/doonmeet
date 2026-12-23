"use client";

// Site-wide one-to-one call UI (calls with the owner's account). Mounted once
// in the root layout so a call keeps going while you move between pages, and
// an incoming call rings on any page. A small banner at the top, not a
// full-screen takeover, so the chat stays usable during a call.

import { useEffect, useState } from "react";
import { Mic, MicOff, Phone, PhoneOff } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { useSocket } from "@/lib/socket-client";
import { useToast } from "@/providers/toast-provider";
import type { DmCallParty } from "@/lib/voice/dmCallShared";
import { useDmCall, type DmCallView } from "./useDmCall";
import { DM_CALL_START_EVENT } from "./dmCallEvents";

function formatDuration(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

function CallTimer({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return <>{formatDuration(now - since)}</>;
}

function statusLine(view: DmCallView): React.ReactNode {
  switch (view.phase) {
    case "outgoing":
      return "Calling…";
    case "incoming":
      return "Incoming voice call";
    case "connecting":
      return "Connecting…";
    case "active":
      return view.connectedAt ? (
        <>
          <CallTimer since={view.connectedAt} />
          {view.peerMuted ? " · muted" : ""}
        </>
      ) : (
        "Connected"
      );
    case "ended":
      return view.endText;
    default:
      return null;
  }
}

const roundBtn = "flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors";

export default function DmCallManager({ userId }: { userId: string }) {
  const socket = useSocket(userId);
  const call = useDmCall(socket);
  const { showToast } = useToast();
  const { view, start } = call;

  // The DM header's call button (dmCallEvents.ts).
  useEffect(() => {
    function onStart(e: Event) {
      const peer = (e as CustomEvent<DmCallParty>).detail;
      if (!peer) return;
      start(peer).then((err) => err && showToast(err, "error"));
    }
    window.addEventListener(DM_CALL_START_EVENT, onStart);
    return () => window.removeEventListener(DM_CALL_START_EVENT, onStart);
  }, [start, showToast]);

  if (view.phase === "idle" || !view.peer) return null;

  const live = view.phase === "connecting" || view.phase === "active";

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] flex justify-center px-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
      <div
        role={view.phase === "incoming" ? "alertdialog" : "status"}
        aria-label={view.phase === "incoming" ? `Incoming call from ${view.peer.name}` : `Call with ${view.peer.name}`}
        className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-[20px] border border-border bg-surface p-3 shadow-lg"
      >
        <Avatar name={view.peer.name} src={view.peer.avatar} size={44} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate font-bold text-text">{view.peer.name}</p>
          <p
            className={`truncate text-[13px] ${view.phase === "active" ? "font-semibold text-primary-fg" : "text-muted"}`}
            aria-live="polite"
          >
            {statusLine(view)}
          </p>
        </div>

        {view.phase === "incoming" && (
          <>
            <button
              type="button"
              onClick={call.decline}
              aria-label="Decline call"
              className={`${roundBtn} bg-danger text-white hover:bg-danger/90`}
            >
              <PhoneOff size={22} />
            </button>
            <button
              type="button"
              onClick={() => call.accept().then((err) => err && showToast(err, "error"))}
              aria-label="Answer call"
              className={`${roundBtn} bg-online text-white hover:bg-online/90`}
            >
              <Phone size={22} />
            </button>
          </>
        )}

        {(view.phase === "outgoing" || live) && (
          <>
            {live && (
              <button
                type="button"
                onClick={call.toggleMute}
                aria-label={view.muted ? "Unmute microphone" : "Mute microphone"}
                aria-pressed={view.muted}
                className={`${roundBtn} ${view.muted ? "bg-text text-surface" : "bg-surface-2 text-text hover:bg-border"}`}
              >
                {view.muted ? <MicOff size={22} /> : <Mic size={22} />}
              </button>
            )}
            <button
              type="button"
              onClick={call.hangup}
              aria-label="End call"
              className={`${roundBtn} bg-danger text-white hover:bg-danger/90`}
            >
              <PhoneOff size={22} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
