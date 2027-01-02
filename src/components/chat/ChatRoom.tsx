"use client";

import { useState, useEffect, useRef, useMemo, useCallback, type ReactNode } from "react";
import { onConnected, onReconnected, useSocket } from "@/lib/socket-client";
import { ChevronUp, Loader2, MessagesSquare, Phone, Reply, Send, X } from "lucide-react";
import ChatMessage from "./ChatMessage";
import LinkWarningSheet from "./LinkWarningSheet";
import MessageActionsSheet from "./MessageActionsSheet";
import JoinChatModal from "./JoinChatModal";
import VoiceCallBar from "./voice/VoiceCallBar";
import VoiceJoinSheet from "./voice/VoiceJoinSheet";
import type { VoiceCall } from "./voice/useVoiceCall";
import { appendUnique, buildChatRows, groupRowsByDay, hasCatchUpGap, mergeCatchUp, prependUnique } from "./chatUtils";
import { DayDivider, JumpToLatestButton } from "./ChatListParts";
import { useChatScroll } from "./useChatScroll";
import { useToast } from "@/providers/toast-provider";
import { replyPreviewText } from "@/lib/dmShared";
import type { RoomReplyTo } from "@/lib/roomShared";

interface Message {
  _id: string;
  content: string;
  createdAt: string;
  replyTo?: RoomReplyTo | null;
  sender: {
    _id: string;
    name: string;
    avatar: string | null;
  };
}

interface CurrentUser {
  _id: string;
  name: string;
  avatar: string | null;
}

const HIGHLIGHT_MS = 1600;
// First screen of history. Fewer bubbles = less layout work on cheap phones;
// "Load earlier messages" still fetches 50 at a time.
const INITIAL_MESSAGES = 30;

interface ChatRoomProps {
  currentUser: CurrentUser | null;
  // Open a DM with this user (switches to the Messages tab).
  onStartDm?: (userId: string) => void;
  // House-rules / about card shown at the top of the history (server-rendered
  // by the page so its text is in the HTML for search engines).
  about: ReactNode;
  /** The public-chat voice call (owned by ChatTabs so it outlives this tab). */
  voice: VoiceCall;
}

export default function ChatRoom({ currentUser, onStartDm, about, voice }: ChatRoomProps) {
  const { showToast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  // Reply bar above the composer / long-press sheet / jump-to highlight.
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [actionsForId, setActionsForId] = useState<string | null>(null);
  // A link to another website, waiting for "Open link" in the warning sheet.
  const [linkToOpen, setLinkToOpen] = useState<string | null>(null);
  const closeLinkWarning = useCallback(() => setLinkToOpen(null), []);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  });
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showVoiceSheet, setShowVoiceSheet] = useState(false);
  // Set when the server rejects a message because this user was auto-muted
  // after several reports (ISO timestamp of when the mute ends).
  const [mutedUntil, setMutedUntil] = useState<string | null>(null);

  // Hide the mute notice automatically once the mute has expired.
  useEffect(() => {
    if (!mutedUntil) return;
    const ms = new Date(mutedUntil).getTime() - Date.now();
    const timer = setTimeout(() => setMutedUntil(null), Math.max(0, ms));
    return () => clearTimeout(timer);
  }, [mutedUntil]);

  // Server dropped a message for sending too fast — say so briefly.
  const [slowDown, setSlowDown] = useState(false);
  useEffect(() => {
    if (!slowDown) return;
    const timer = setTimeout(() => setSlowDown(false), 6000);
    return () => clearTimeout(timer);
  }, [slowDown]);

  // Server refused a message as an escort / adult-service ad.
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    if (!blocked) return;
    const timer = setTimeout(() => setBlocked(false), 8000);
    return () => clearTimeout(timer);
  }, [blocked]);

  // The tab's shared socket (logged-in users only — the server requires auth).
  const socket = useSocket(currentUser?._id);
  const inputRef = useRef<HTMLInputElement>(null);

  const { scrollRef, onScroll, scrollToBottom, beginPrepend, unseenCount, awayFromBottom } =
    useChatScroll({
      messages,
      ready: !loading,
      currentUserId: currentUser?._id,
    });

  // Dividers / grouping / time strings computed once per message list change.
  const rows = useMemo(() => buildChatRows(messages), [messages]);
  const days = useMemo(() => groupRowsByDay(rows), [rows]);

  // Fetch initial messages
  useEffect(() => {
    fetch(`/api/room-messages?limit=${INITIAL_MESSAGES}`)
      .then((r) => r.json())
      .then((d) => {
        setMessages(d.messages ?? []);
        setHasMore(!!d.hasMore);
        setNextCursor(d.nextCursor ?? null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function loadOlder() {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await fetch(`/api/room-messages?limit=50&cursor=${nextCursor}`);
      const d = await res.json();
      beginPrepend();
      setMessages((prev) => prependUnique(prev, d.messages ?? []));
      setHasMore(!!d.hasMore);
      setNextCursor(d.nextCursor ?? null);
    } catch {
      // Button stays available for a retry.
    } finally {
      setLoadingMore(false);
    }
  }

  // Live public-room updates over the shared socket.
  useEffect(() => {
    if (!socket) return;

    function handleMessage(message: Message) {
      setMessages((prev) => appendUnique(prev, message));
    }
    function handleMuted(data: { until: string }) {
      setMutedUntil(data.until);
    }
    function handleSlowDown() {
      setSlowDown(true);
    }
    function handleBlocked() {
      setBlocked(true);
    }
    // A moderator removed a message — take it off this screen too, and
    // blank any quotes of it so its text isn't still readable in replies.
    function handleDeleted(data: { messageId: string }) {
      const gone = data.messageId;
      setMessages((prev) =>
        prev
          .filter((m) => m._id !== gone)
          .map((m) =>
            m.replyTo?.messageId === gone
              ? { ...m, replyTo: { ...m.replyTo, preview: "", removed: true } }
              : m
          )
      );
      setReplyingTo((r) => (r?._id === gone ? null : r));
      setActionsForId((id) => (id === gone ? null : id));
    }

    socket.on("room:message", handleMessage);
    socket.on("room:muted", handleMuted);
    socket.on("room:slow_down", handleSlowDown);
    socket.on("room:blocked", handleBlocked);
    socket.on("room:message_deleted", handleDeleted);
    // Join now (if connected) and again after any reconnect.
    const stopRejoining = onConnected(socket, () => socket.emit("room:join"));
    // Back from a dropped connection (or the hidden-tab idle disconnect):
    // pick up the messages that arrived meanwhile.
    const stopCatchUp = onReconnected(socket, () => {
      const lastKnownId = messagesRef.current.at(-1)?._id ?? null;
      fetch(`/api/room-messages?limit=${INITIAL_MESSAGES}`)
        .then((r) => r.json())
        .then((d) => {
          const latest: Message[] = d.messages ?? [];
          if (latest.length === 0) return;
          const gap = hasCatchUpGap(latest, !!d.hasMore, lastKnownId);
          setMessages((prev) => mergeCatchUp(prev, latest, gap));
          if (gap) {
            setHasMore(true);
            setNextCursor(d.nextCursor ?? null);
          }
        })
        .catch(() => {});
    });

    return () => {
      stopRejoining();
      stopCatchUp();
      socket.off("room:message", handleMessage);
      socket.off("room:muted", handleMuted);
      socket.off("room:slow_down", handleSlowDown);
      socket.off("room:blocked", handleBlocked);
      socket.off("room:message_deleted", handleDeleted);
      // The socket stays open for other features — just leave the room.
      socket.emit("room:leave");
    };
  }, [socket]);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;

    // Not logged in — show the join sheet instead of sending
    if (!currentUser) {
      setShowJoinModal(true);
      return;
    }

    if (!socket) return;

    socket.emit("room:message", { content: content.trim(), replyToId: replyingTo?._id });
    setContent("");
    setReplyingTo(null);
    inputRef.current?.focus();
  }

  // ---- Message actions (stable callbacks so memoised bubbles don't re-render) ----

  const startReply = useCallback(
    (messageId: string) => {
      setActionsForId(null);
      // Replying needs an account — same sheet as trying to send.
      if (!currentUser) {
        setShowJoinModal(true);
        return;
      }
      const msg = messagesRef.current.find((m) => m._id === messageId);
      if (!msg) return;
      setReplyingTo(msg);
      inputRef.current?.focus();
    },
    [currentUser]
  );

  const openActions = useCallback((messageId: string) => setActionsForId(messageId), []);
  const closeActions = useCallback(() => setActionsForId(null), []);

  const jumpToMessage = useCallback(
    (messageId: string) => {
      const box = scrollRef.current;
      const el = document.getElementById(`room-msg-${messageId}`);
      if (!box || !el) {
        showToast("That message is further up — tap “Load earlier messages”.", "info");
        return;
      }
      const offset = el.getBoundingClientRect().top - box.getBoundingClientRect().top;
      box.scrollTo({
        top: box.scrollTop + offset - box.clientHeight / 2 + el.offsetHeight / 2,
        behavior: "smooth",
      });
      setHighlightedId(messageId);
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = setTimeout(() => setHighlightedId(null), HIGHLIGHT_MS);
    },
    [scrollRef, showToast]
  );

  useEffect(
    () => () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    },
    []
  );

  // Call button / "Join" strip: guests get the sign-up sheet first.
  function openVoice() {
    if (!currentUser) {
      setShowJoinModal(true);
      return;
    }
    setShowVoiceSheet(true);
  }

  async function joinVoice(): Promise<string | null> {
    const startingNew = !voice.call;
    const err = await voice.join();
    if (!err) {
      showToast(
        startingNew ? "Call started! People in the chat can join now. 🎙" : "You're on the call 🎙",
        "success"
      );
    }
    return err;
  }

  async function copyMessage(message: Message) {
    setActionsForId(null);
    try {
      await navigator.clipboard.writeText(message.content);
      showToast("Copied", "success");
    } catch {
      showToast("Couldn't copy on this device.", "error");
    }
  }

  const actionsFor = actionsForId ? (messages.find((m) => m._id === actionsForId) ?? null) : null;
  const replyingToName = replyingTo
    ? replyingTo.sender._id === currentUser?._id
      ? "yourself"
      : replyingTo.sender.name
    : "";

  return (
    <div className="relative flex h-full flex-col">
      {/* Voice call: a "Join" strip, or the call itself once you're on it. */}
      <VoiceCallBar voice={voice} currentUserId={currentUser?._id ?? null} onOpenJoin={openVoice} />

      {/* The relative box anchors the round "jump to latest" button just above
          the composer, however tall the composer (reply bar, notices) gets. */}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={scrollRef}
          onScroll={onScroll}
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-3 pt-3 pb-2 sm:px-6"
        >
          {/* House rules + a hint that names are tappable (a feature people
            otherwise never discover). Scrolls away with the history. */}
          {about}

          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2
                size={22}
                className="animate-spin text-muted"
                aria-label="Loading messages"
              />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-[18px] bg-primary-soft text-primary-fg">
                <MessagesSquare size={26} aria-hidden="true" />
              </span>
              <p className="font-bold">No messages yet</p>
              <p className="mt-1 text-[15px] text-muted">Say hi to Dehradun — be the first!</p>
            </div>
          ) : (
            <>
              {hasMore && (
                <div className="flex justify-center pb-3">
                  <button
                    type="button"
                    onClick={loadOlder}
                    disabled={loadingMore}
                    className="flex h-10 items-center gap-1.5 rounded-full bg-surface-2 px-4 text-sm font-semibold text-muted transition-colors hover:text-text disabled:opacity-50"
                  >
                    {loadingMore ? (
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <ChevronUp size={16} aria-hidden="true" />
                    )}
                    Load earlier messages
                  </button>
                </div>
              )}

              {/* One block per day so each date pill can stick while you scroll that day. */}
              {days.map((day) => (
                <section key={day.label}>
                  <DayDivider label={day.label} />
                  {day.rows.map((row) => (
                    <ChatMessage
                      key={row.msg._id}
                      messageId={row.msg._id}
                      content={row.msg.content}
                      senderId={row.msg.sender._id}
                      senderName={row.msg.sender.name}
                      senderAvatar={row.msg.sender.avatar}
                      isOwn={row.msg.sender._id === currentUser?._id}
                      time={row.time}
                      firstInGroup={row.firstInGroup}
                      lastInGroup={row.lastInGroup}
                      replyTo={row.msg.replyTo}
                      currentUserId={currentUser?._id}
                      highlighted={highlightedId === row.msg._id}
                      onMessageUser={onStartDm}
                      onReply={startReply}
                      onOpenActions={openActions}
                      onJumpTo={jumpToMessage}
                      onOpenLink={setLinkToOpen}
                    />
                  ))}
                </section>
              ))}
            </>
          )}
        </div>

        {(awayFromBottom || unseenCount > 0) && (
          <JumpToLatestButton count={unseenCount} onClick={() => scrollToBottom()} />
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-border bg-surface px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:px-6 md:pb-3">
        {!currentUser && (
          <p className="mb-2 text-center text-sm text-muted">
            <span className="font-semibold text-primary-fg">Sign up free</span> to send messages
          </p>
        )}
        {mutedUntil && (
          <p
            role="alert"
            className="mb-2 rounded-[12px] bg-danger/10 px-3 py-2 text-center text-sm font-medium text-danger"
          >
            You&apos;ve been muted from the public chat until{" "}
            {new Date(mutedUntil).toLocaleString("en-IN", {
              weekday: "short",
              hour: "numeric",
              minute: "2-digit",
            })}{" "}
            after reports from other members. Direct messages still work.
          </p>
        )}
        {slowDown && !mutedUntil && (
          <p
            role="status"
            className="mb-2 rounded-[12px] bg-surface-2 px-3 py-2 text-center text-sm font-medium text-text"
          >
            You&apos;re sending messages too fast — your last one wasn&apos;t sent. Wait a few
            seconds.
          </p>
        )}
        {blocked && !mutedUntil && (
          <p
            role="alert"
            className="mb-2 rounded-[12px] bg-danger/10 px-3 py-2 text-center text-sm font-medium text-danger"
          >
            Your last message wasn&apos;t sent: ads for escort or adult services aren&apos;t allowed on
            DoonMeet.
          </p>
        )}
        {replyingTo && (
          <div className="mb-2 flex items-center gap-2 rounded-[14px] border-l-[3px] border-primary bg-surface-2 py-1.5 pr-1 pl-3">
            <Reply size={16} className="shrink-0 text-primary-fg" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-primary-fg">
                Replying to {replyingToName}
              </p>
              <p className="truncate text-[13px] text-muted">
                {replyPreviewText(replyingTo.content)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReplyingTo(null)}
              aria-label="Cancel reply"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-border hover:text-text"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        )}
        <form onSubmit={handleSend} className="flex items-center gap-2">
          {voice.status !== "in_call" && (
            <button
              type="button"
              onClick={openVoice}
              aria-label={voice.call ? "Join the voice call" : "Start a voice call"}
              title={voice.call ? "Join the voice call" : "Start a voice call"}
              className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-surface-2 text-primary-fg transition-colors hover:bg-primary-soft"
            >
              <Phone size={19} aria-hidden="true" />
              {voice.call && (
                <span
                  className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full border-2 border-surface-2 bg-online"
                  aria-hidden="true"
                />
              )}
            </button>
          )}
          <label htmlFor="room-message-input" className="sr-only">
            Message the public chat
          </label>
          <input
            id="room-message-input"
            ref={inputRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && replyingTo) setReplyingTo(null);
            }}
            placeholder={replyingTo ? "Write a reply…" : "Message Doon…"}
            maxLength={500}
            autoComplete="off"
            enterKeyHint="send"
            className="h-12 min-w-0 flex-1 rounded-[16px] border-[1.5px] border-transparent bg-surface-2 px-4 text-base text-text outline-none placeholder:text-muted focus:border-primary focus:bg-surface"
          />
          <button
            type="submit"
            disabled={!content.trim()}
            aria-label="Send message"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-primary text-on-primary transition-colors hover:bg-primary/90 disabled:opacity-40"
          >
            <Send size={19} aria-hidden="true" />
          </button>
        </form>
      </div>

      {linkToOpen && <LinkWarningSheet href={linkToOpen} onClose={closeLinkWarning} />}

      {actionsFor && (
        <MessageActionsSheet
          preview={actionsFor.content}
          onReply={() => startReply(actionsFor._id)}
          onCopy={() => copyMessage(actionsFor)}
          onClose={closeActions}
        />
      )}

      {showVoiceSheet && (
        <VoiceJoinSheet
          call={voice.call}
          onConfirm={joinVoice}
          onClose={() => setShowVoiceSheet(false)}
        />
      )}

      {showJoinModal && (
        <JoinChatModal pendingMessage={content} onClose={() => setShowJoinModal(false)} />
      )}
    </div>
  );
}
