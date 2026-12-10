"use client";

// Voice call UI at the top of the public chat:
//   • someone's on a call, you're not → a slim "Voice call · 3/5 · Join" strip;
//   • you're on it → people's faces (a green ring while they talk, a red mic
//     badge when muted), a call timer, Mute and Leave.
// Plus VoiceMiniBar: a one-line "you're on a call" bar for the Messages tab.
// No animation; the timer ticks in its own tiny component.

import { memo, useEffect, useRef, useState } from "react";
import { Mic, MicOff, PhoneOff, UserMinus, X } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import {
  VOICE_MAX_MEMBERS,
  type VoiceCallPublic,
  type VoiceMemberPublic,
} from "@/lib/voice/shared";
import type { VoiceCall } from "./useVoiceCall";

interface VoiceCallBarProps {
  voice: VoiceCall;
  currentUserId: string | null;
  /** Open the join sheet (or the sign-up sheet for guests). */
  onOpenJoin: () => void;
}

export default function VoiceCallBar({ voice, currentUserId, onOpenJoin }: VoiceCallBarProps) {
  const { call, status } = voice;
  if (status === "in_call" && call) {
    return <InCallPanel voice={voice} call={call} currentUserId={currentUserId} />;
  }
  if (!call) return null;
  return <LiveStrip call={call} joining={status === "joining"} onOpenJoin={onOpenJoin} />;
}

// ---------------------------------------------------------------- not on the call

function LiveStrip({
  call,
  joining,
  onOpenJoin,
}: {
  call: VoiceCallPublic;
  joining: boolean;
  onOpenJoin: () => void;
}) {
  const count = call.members.length;
  const full = count >= VOICE_MAX_MEMBERS;
  const names = call.members.map((m) => m.name.split(" ")[0]);
  const who = names.length <= 2 ? names.join(" & ") : `${names[0]} & ${names.length - 1} others`;

  return (
    <button
      type="button"
      onClick={onOpenJoin}
      disabled={joining}
      aria-label={full ? `Voice call with ${who}, full` : `Voice call with ${who}. Join`}
      className="flex h-12 w-full shrink-0 items-center gap-2.5 border-b border-border bg-primary-soft px-3 text-left sm:px-6"
    >
      <LiveDot />
      <span className="flex shrink-0 -space-x-2" aria-hidden="true">
        {call.members.slice(0, 3).map((m) => (
          <Avatar
            key={m.userId}
            name={m.name}
            src={m.avatar}
            size={26}
            className="rounded-full ring-2 ring-surface"
          />
        ))}
      </span>
      <span className="min-w-0 flex-1 truncate text-[14px] text-primary-fg">
        <span className="font-bold">Voice call</span>
        <span className="hidden min-[380px]:inline"> · {who}</span>
        <span className="font-semibold">
          {" "}
          · {count}/{VOICE_MAX_MEMBERS}
        </span>
      </span>
      {full ? (
        <span className="shrink-0 rounded-full bg-surface px-3 py-1.5 text-[13px] font-bold text-muted">
          Full
        </span>
      ) : (
        <span className="shrink-0 rounded-full bg-primary px-4 py-1.5 text-[14px] font-bold text-on-primary">
          {joining ? "Joining…" : "Join"}
        </span>
      )}
    </button>
  );
}

function LiveDot() {
  return (
    <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
      <span className="h-2.5 w-2.5 rounded-full bg-online ring-[3px] ring-online/25" />
    </span>
  );
}

// ---------------------------------------------------------------- on the call

function InCallPanel({
  voice,
  call,
  currentUserId,
}: {
  voice: VoiceCall;
  call: VoiceCallPublic;
  currentUserId: string | null;
}) {
  const { muted, speaking, peerStates, toggleMute, leave, remove, muteMember } = voice;
  const me = call.members.find((m) => m.userId === currentUserId);
  // The owner's call looks exactly like everyone else's; tapping a face just
  // opens a small Mute / Remove sheet for them.
  const iAmOwner = !!me?.isOwner;
  const [manageId, setManageId] = useState<string | null>(null);
  const managed = manageId ? (call.members.find((m) => m.userId === manageId) ?? null) : null;
  const alone = call.members.length <= 1;
  const failed = call.members.filter((m) => peerStates[m.userId] === "failed");

  return (
    <section
      aria-label="Voice call"
      className="shrink-0 border-b border-border bg-surface px-3 pt-2 pb-2.5 sm:px-6"
    >
      <div className="flex items-center gap-2">
        <LiveDot />
        <p className="min-w-0 flex-1 truncate text-[14px] font-bold">
          On voice call
          <span className="font-normal text-muted">
            {" "}
            · <CallTimer startedAt={call.startedAt} /> · {call.members.length}/{VOICE_MAX_MEMBERS}
          </span>
        </p>
        <button
          type="button"
          onClick={toggleMute}
          aria-pressed={muted}
          aria-label={muted ? "Unmute your mic" : "Mute your mic"}
          title={muted ? "Unmute" : "Mute"}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${
            muted ? "bg-danger/10 text-danger" : "bg-surface-2 text-text hover:bg-border"
          }`}
        >
          {muted ? <MicOff size={20} aria-hidden="true" /> : <Mic size={20} aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={leave}
          className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-danger px-4 text-[14px] font-bold text-white hover:bg-danger/90"
        >
          <PhoneOff size={18} aria-hidden="true" />
          Leave
        </button>
      </div>

      <ul className="mt-2 flex gap-3 overflow-x-auto" aria-label="People on the call">
        {call.members.map((m) => {
          const isMe = m.userId === currentUserId;
          const state = isMe ? "connected" : (peerStates[m.userId] ?? "connecting");
          const talking = speaking.has(m.userId) && !m.muted && state === "connected";
          const label = `${isMe ? "You" : m.name}${m.muted ? ", muted" : ""}${
            state === "connecting" ? ", connecting" : state === "failed" ? ", couldn't connect" : ""
          }${talking ? ", talking" : ""}`;
          const face = (
            <>
              <span
                className={`relative rounded-full ring-[3px] ${
                  talking ? "ring-online" : "ring-transparent"
                } ${state === "connected" ? "" : "opacity-50"}`}
              >
                <Avatar name={m.name} src={m.avatar} size={44} />
                {m.muted && (
                  <span className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-surface bg-danger text-white">
                    <MicOff size={11} aria-hidden="true" />
                  </span>
                )}
              </span>
              <span className="w-full truncate text-center text-[12px] text-muted">
                {isMe ? "You" : state === "connecting" ? "Connecting…" : m.name.split(" ")[0]}
              </span>
            </>
          );
          return (
            <li key={m.userId} className="w-14 shrink-0">
              {iAmOwner && !isMe ? (
                <button
                  type="button"
                  onClick={() => setManageId(m.userId)}
                  aria-label={label}
                  aria-haspopup="dialog"
                  className="flex w-full flex-col items-center gap-1 pt-1"
                >
                  {face}
                </button>
              ) : (
                <div
                  aria-label={label}
                  role="img"
                  className="flex flex-col items-center gap-1 pt-1"
                >
                  {face}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {alone && (
        <p className="mt-1.5 text-[13px] text-muted">
          Waiting for others… Everyone in the public chat can see the call and join.
        </p>
      )}
      {failed.length > 0 && (
        <p role="status" className="mt-1.5 text-[13px] text-danger">
          Couldn&apos;t connect to {failed.map((m) => m.name.split(" ")[0]).join(", ")}. Their may
          be blocking calls.
        </p>
      )}

      {managed && (
        <ManageMemberSheet
          member={managed}
          onMute={() => {
            muteMember(managed.userId);
            setManageId(null);
          }}
          onRemove={() => {
            remove(managed.userId);
            setManageId(null);
          }}
          onClose={() => setManageId(null)}
        />
      )}
    </section>
  );
}

/** Owner only: what to do about one person on the call. */
function ManageMemberSheet({
  member,
  onMute,
  onRemove,
  onClose,
}: {
  member: VoiceMemberPublic;
  onMute: () => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const firstRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    firstRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const row =
    "flex min-h-12 w-full items-center gap-3 rounded-[14px] px-3 text-left text-[15px] font-semibold hover:bg-surface-2 disabled:opacity-50";
  return (
    <div
      className="absolute inset-0 z-30 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={member.name}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="composer-backdrop absolute inset-0 bg-black/40"
      />
      <div className="composer-sheet relative w-full max-w-md rounded-t-[24px] border border-border bg-surface px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-lg sm:mb-4 sm:rounded-[24px]">
        <div
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-border sm:hidden"
          aria-hidden="true"
        />
        <div className="mb-2 flex items-center gap-3 px-1">
          <Avatar name={member.name} src={member.avatar} size={40} />
          <p className="min-w-0 truncate font-bold">{member.name}</p>
        </div>
        <button
          ref={firstRef}
          type="button"
          onClick={onMute}
          disabled={member.muted}
          className={row}
        >
          <MicOff size={20} className="text-muted" aria-hidden="true" />
          {member.muted ? "Already muted" : "Mute"}
        </button>
        <button type="button" onClick={onRemove} className={`${row} text-danger`}>
          <UserMinus size={20} aria-hidden="true" />
          Remove from call
        </button>
        <button type="button" onClick={onClose} className={`${row} text-muted`}>
          <X size={20} aria-hidden="true" />
          Cancel
        </button>
      </div>
    </div>
  );
}

/** "4:07" since the call started; ticks once a second in its own component. */
const CallTimer = memo(function CallTimer({ startedAt }: { startedAt: string }) {
  const start = Date.parse(startedAt);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const secs = Math.max(0, Math.floor((now - start) / 1000));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = String(secs % 60).padStart(2, "0");
  return <span>{h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`}</span>;
});

// ---------------------------------------------------------------- Messages tab

/** One line on other tabs while you're on the call: back to it, mute, leave. */
export function VoiceMiniBar({ voice, onBack }: { voice: VoiceCall; onBack: () => void }) {
  const { call, muted, toggleMute, leave } = voice;
  if (voice.status !== "in_call" || !call) return null;
  return (
    <div className="flex h-12 shrink-0 items-center gap-1 border-b border-border bg-primary-soft pr-2 pl-3 sm:pl-6">
      <button
        type="button"
        onClick={onBack}
        className="flex h-11 min-w-0 flex-1 items-center gap-2 text-left text-[14px] text-primary-fg"
      >
        <LiveDot />
        <span className="truncate">
          <span className="font-bold">On voice call</span> · {call.members.length}/
          {VOICE_MAX_MEMBERS} · <span className="underline underline-offset-2">back to call</span>
        </span>
      </button>
      <button
        type="button"
        onClick={toggleMute}
        aria-pressed={muted}
        aria-label={muted ? "Unmute your mic" : "Mute your mic"}
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
          muted ? "bg-danger/10 text-danger" : "text-primary-fg hover:bg-surface"
        }`}
      >
        {muted ? <MicOff size={18} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
      </button>
      <button
        type="button"
        onClick={leave}
        aria-label="Leave the call"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-danger text-white"
      >
        <PhoneOff size={17} aria-hidden="true" />
      </button>
    </div>
  );
}
