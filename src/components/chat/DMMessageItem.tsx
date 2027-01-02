"use client";

import { memo, useState } from "react";
import Link from "next/link";
import { Check, CheckCheck, Reply, SmilePlus } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import PhotoViewButton from "@/components/ui/PhotoViewButton";
import MessageText from "./MessageText";
import { useMessageGestures } from "./useMessageGestures";
import type { DMMessage } from "./dmTypes";

// Swipe right to reply, press and hold for reactions / more (useMessageGestures).
// Mouse users get small buttons on hover instead.

interface DMMessageItemProps {
  message: DMMessage;
  isOwn: boolean;
  /** Pre-formatted time (computed once per message upstream). */
  time: string;
  lastInGroup: boolean;
  currentUserId: string;
  /** Shown on reply quotes of the other person's messages. */
  otherFirstName: string;
  /** Briefly true after jumping here from a reply quote. */
  highlighted: boolean;
  onReply: (message: DMMessage) => void;
  onOpenActions: (message: DMMessage) => void;
  onToggleReaction: (messageId: string, emoji: string) => void;
  onJumpTo: (messageId: string) => void;
  onOpenLink: (href: string) => void;
  /** My messages only: ✓ sent / ✓✓ seen by the other person. */
  receipt?: "sent" | "seen";
  /** Double tap → ❤️. Omitted when reacting isn't possible (e.g. blocked). */
  onHeart?: (messageId: string) => void;
}

/** ✓ / ✓✓ next to the time on my messages (WhatsApp-style). */
function ReceiptTicks({ status }: { status: "sent" | "seen" }) {
  return (
    <>
      {status === "seen" ? (
        <CheckCheck size={15} strokeWidth={2.4} className="shrink-0 text-seen" aria-hidden="true" />
      ) : (
        <Check size={15} strokeWidth={2.4} className="shrink-0" aria-hidden="true" />
      )}
      <span className="sr-only">{status === "seen" ? "Seen" : "Sent"}</span>
    </>
  );
}

function groupReactions(reactions: DMMessage["reactions"], currentUserId: string) {
  const groups = new Map<string, { emoji: string; count: number; mine: boolean }>();
  for (const r of reactions ?? []) {
    const g = groups.get(r.emoji) ?? { emoji: r.emoji, count: 0, mine: false };
    g.count += 1;
    if (r.userId === currentUserId) g.mine = true;
    groups.set(r.emoji, g);
  }
  return [...groups.values()];
}

// memo: a new message or a reaction elsewhere re-renders the list, but every
// other bubble's props are unchanged — skip them (long histories, cheap phones).
function DMMessageItem({
  message,
  isOwn,
  time,
  lastInGroup,
  currentUserId,
  otherFirstName,
  highlighted,
  onReply,
  onOpenActions,
  onToggleReaction,
  onJumpTo,
  onOpenLink,
  receipt,
  onHeart,
}: DMMessageItemProps) {
  // Bumped on each double tap so the ❤️ pop restarts; 0 = not showing.
  const [heartPop, setHeartPop] = useState(0);
  const { columnRef, hintRef, rowHandlers } = useMessageGestures({
    onSwipeReply: () => onReply(message),
    onLongPress: () => onOpenActions(message),
    onDoubleTap: onHeart
      ? () => {
          setHeartPop((n) => n + 1);
          onHeart(message._id);
        }
      : undefined,
  });

  const reactions = groupReactions(message.reactions, currentUserId);
  const profile = message.type === "profile" ? message.sharedProfile : null;
  const replyTo = message.replyTo;

  const hasReactions = reactions.length > 0;

  return (
    <div
      id={`dm-msg-${message._id}`}
      className={`group relative flex items-center gap-1 ${isOwn ? "justify-end" : "justify-start"} ${
        lastInGroup || hasReactions ? "mb-2.5" : "mb-0.5"
      }`}
      style={{ touchAction: "pan-y" }}
      {...rowHandlers}
    >
      {/* Swipe hint — fades in under the finger as the bubble moves right */}
      <span
        ref={hintRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-surface-2 text-muted opacity-0"
      >
        <Reply size={16} />
      </span>

      {/* Hover actions (mouse / keyboard only) */}
      <div
        className={`flex items-center opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:hidden ${
          isOwn ? "order-first" : "order-last"
        }`}
      >
        <button
          type="button"
          onClick={() => onReply(message)}
          aria-label="Reply"
          title="Reply"
          className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-text"
        >
          <Reply size={17} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onOpenActions(message)}
          aria-label="React or more options"
          title="React"
          className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-text"
        >
          <SmilePlus size={17} aria-hidden="true" />
        </button>
      </div>

      <div
        ref={columnRef}
        className={`relative flex max-w-[80%] min-w-0 flex-col ${isOwn ? "items-end" : "items-start"}`}
      >
        {heartPop > 0 && (
          <span
            key={heartPop}
            aria-hidden="true"
            onAnimationEnd={() => setHeartPop(0)}
            className="heart-pop pointer-events-none absolute inset-0 z-2 flex items-center justify-center text-5xl [text-shadow:0_2px_10px_rgb(0_0_0/0.25)]"
          >
            ❤️
          </span>
        )}
        <div
          className={`max-w-full rounded-[18px] text-[15px] leading-snug wrap-anywhere whitespace-pre-wrap transition-shadow [@media(hover:none)]:select-none ${
            profile ? "p-1.5" : "px-3.5 py-2"
          } ${replyTo ? "min-w-40" : ""} ${
            isOwn
              ? `bg-primary text-on-primary ${lastInGroup ? "rounded-br-[6px]" : ""}`
              : `border border-border bg-surface text-text ${lastInGroup ? "rounded-bl-[6px]" : ""}`
          } ${highlighted ? "ring-2 ring-accent ring-offset-2 ring-offset-background" : ""}`}
          style={{ WebkitTouchCallout: "none" }}
        >
          {replyTo && (
            <button
              type="button"
              onClick={() => onJumpTo(replyTo.messageId)}
              className={`mb-1.5 block w-full rounded-[10px] border-l-[3px] px-2.5 py-1.5 text-left ${
                isOwn ? "border-on-primary/70 bg-on-primary/15" : "border-primary bg-surface-2"
              } ${profile ? "mx-0.5 mt-0.5 w-[calc(100%-0.25rem)]" : ""}`}
            >
              <span className={`block text-[13px] font-bold ${isOwn ? "text-on-primary" : "text-primary-fg"}`}>
                {replyTo.senderId === currentUserId ? "You" : otherFirstName}
              </span>
              <span className={`line-clamp-2 block text-[13px] ${isOwn ? "text-on-primary/85" : "text-muted"}`}>
                {replyTo.preview}
              </span>
            </button>
          )}

          {profile ? (
            <>
              <div className="w-60 max-w-full overflow-hidden rounded-[14px] bg-surface text-text">
                <div className="flex items-center gap-3 p-3">
                  <PhotoViewButton src={profile.avatar} name={profile.name} className="shrink-0">
                    <Avatar name={profile.name} src={profile.avatar} size={44} />
                  </PhotoViewButton>
                  <div className="min-w-0">
                    <p className="truncate font-bold">{profile.name}</p>
                    <p className="text-[13px] text-muted">DoonMeet member</p>
                  </div>
                </div>
                <Link
                  href={`/users/${profile.userId}`}
                  className="flex h-11 items-center justify-center border-t border-border text-sm font-semibold text-primary-fg hover:bg-surface-2"
                >
                  View profile
                </Link>
              </div>
              <span
                className={`flex items-center justify-end gap-0.5 px-1.5 pt-1 text-[11px] leading-none ${
                  isOwn ? "text-on-primary/75" : "text-muted"
                }`}
              >
                {time}
                {isOwn && receipt && <ReceiptTicks status={receipt} />}
              </span>
            </>
          ) : (
            <>
              <MessageText content={message.content} isOwn={isOwn} onOpenLink={onOpenLink} />
              <span
                className={`ml-2 inline-flex translate-y-0.5 items-center gap-0.5 align-bottom text-[11px] leading-none ${
                  isOwn ? "text-on-primary/75" : "text-muted"
                }`}
              >
                {time}
                {isOwn && receipt && <ReceiptTicks status={receipt} />}
              </span>
            </>
          )}
        </div>

        {hasReactions && (
          <div className={`relative z-[1] -mt-1.5 flex flex-wrap gap-1 ${isOwn ? "justify-end pr-1.5" : "pl-1.5"}`}>
            {reactions.map((r) => (
              <button
                key={r.emoji}
                type="button"
                onClick={() => onToggleReaction(message._id, r.emoji)}
                aria-label={`${r.emoji} ${r.count}${r.mine ? ", your reaction — tap to remove" : ""}`}
                className={`flex h-7 items-center gap-0.5 rounded-full border px-2 text-sm leading-none shadow-sm ${
                  r.mine ? "border-primary bg-primary-soft" : "border-border bg-surface"
                }`}
              >
                <span aria-hidden="true">{r.emoji}</span>
                {r.count > 1 && <span className="text-xs font-semibold text-muted">{r.count}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(DMMessageItem);
