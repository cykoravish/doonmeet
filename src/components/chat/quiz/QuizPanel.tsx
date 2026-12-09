"use client";

// Doon Quiz card at the top of the public chat. Between games it's a slim
// one-line strip (next start, reminder, leaderboard, close). Closing it hides
// it until shortly before the next game (see quizStripStore). At 9 PM it opens
// into the live game: one question for everyone at the same time, tap an
// option, see the answer, who got it and who was fastest, then the winners.
// Cheap on low-end phones: no animation except one transform-only timer bar,
// and the per-second countdowns live in tiny child components.

import { memo, useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import type { Socket } from "socket.io-client";
import { Bell, BellRing, Brain, Check, ChevronDown, ChevronUp, Trophy, X, Zap } from "lucide-react";
import { useToast } from "@/providers/toast-provider";
import { enablePushNotifications, isPushSupported } from "@/lib/push-client";
import type { QuizLivePublic, QuizPlayerScore } from "@/lib/quiz/shared";
import { QUIZ_QUESTION_MS, nextQuizStart } from "@/lib/quiz/shared";
import { useDoonQuiz, type DoonQuiz } from "./useDoonQuiz";
import { hideQuizStrip, useQuizStripHidden } from "./quizStripStore";

const QuizLeaderboardSheet = dynamic(() => import("./QuizLeaderboardSheet"));

const MEDALS = ["🥇", "🥈", "🥉"];
const IST = "Asia/Kolkata";

interface QuizPanelProps {
  socket: Socket | null;
  loggedIn: boolean;
  /** Guest tapped something that needs an account. */
  onNeedLogin: () => void;
}

export default function QuizPanel({ socket, loggedIn, onNeedLogin }: QuizPanelProps) {
  const quiz = useDoonQuiz(socket);
  const [boardOpen, setBoardOpen] = useState(false);
  const [collapsedRound, setCollapsedRound] = useState<string | null>(null);
  const stripHidden = useQuizStripHidden();

  if (!quiz.ready) return null;

  const live = quiz.live;
  const collapsed = !!live && collapsedRound === live.roundId;
  // The live game always shows (it can be collapsed); only the strip closes.
  if (!live && stripHidden) return null;

  return (
    <>
      {live && !collapsed ? (
        <LiveCard
          quiz={quiz}
          live={live}
          loggedIn={loggedIn}
          onNeedLogin={onNeedLogin}
          onCollapse={() => setCollapsedRound(live.roundId)}
          onOpenBoard={() => setBoardOpen(true)}
        />
      ) : live ? (
        <button
          type="button"
          onClick={() => setCollapsedRound(null)}
          className="flex w-full shrink-0 items-center gap-2 border-b border-border bg-primary-soft px-3 py-2 text-left sm:px-6"
        >
          <Brain size={18} className="shrink-0 text-primary-fg" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate text-[14px] font-bold text-primary-fg">
            Doon Quiz is live
            {live.index >= 0 && live.phase !== "ended" ? ` · Q${live.index + 1}/${live.total}` : ""}
            {" · tap to "}
            {live.phase === "ended" ? "see winners" : "play"}
          </span>
          <ChevronDown size={18} className="shrink-0 text-primary-fg" aria-hidden="true" />
        </button>
      ) : (
        <IdleStrip
          quiz={quiz}
          loggedIn={loggedIn}
          onNeedLogin={onNeedLogin}
          onOpenBoard={() => setBoardOpen(true)}
        />
      )}

      {boardOpen && <QuizLeaderboardSheet onClose={() => setBoardOpen(false)} />}
    </>
  );
}

// ---------------------------------------------------------------- between games

function IdleStrip({
  quiz,
  loggedIn,
  onNeedLogin,
  onOpenBoard,
}: {
  quiz: DoonQuiz;
  loggedIn: boolean;
  onNeedLogin: () => void;
  onOpenBoard: () => void;
}) {
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  const winner = recentWinner(quiz);

  async function toggleReminder() {
    if (!loggedIn) {
      onNeedLogin();
      return;
    }
    if (quiz.reminder) {
      quiz.setReminder(false);
      showToast("Quiz reminder turned off.", "info");
      return;
    }
    setBusy(true);
    try {
      // The reminder is a push notification, so the browser has to allow it.
      if (!isPushSupported()) {
        showToast("This browser can't show notifications. The quiz is every night at 9 PM!", "info");
        return;
      }
      const error = await enablePushNotifications();
      if (error) {
        showToast(error, "error");
        return;
      }
      quiz.setReminder(true);
      showToast("Done! We'll remind you at 8:45 PM on quiz nights.", "success");
    } finally {
      setBusy(false);
    }
  }

  function close() {
    hideQuizStrip(quiz.serverNow());
    showToast("Quiz bar hidden. It comes back just before 9 PM, or tap 🧠 at the top.", "info");
  }

  // One slim line, so the chat keeps the screen.
  return (
    <div className="flex h-11 shrink-0 items-center gap-1 border-b border-border bg-surface pr-1 pl-3 sm:pr-4 sm:pl-6">
      <Brain size={18} className="shrink-0 text-primary-fg" aria-hidden="true" />
      <p className="ml-1 min-w-0 flex-1 truncate text-[14px] font-bold">
        Doon Quiz <StartsIn quiz={quiz} />
        {/* Last winner only where there's room for it. */}
        {winner && (
          <span className="hidden font-normal text-muted sm:inline">
            {" "}
            · {MEDALS[0]} {winner.name}, {winner.points} pts
          </span>
        )}
      </p>
      <StripButton
        onClick={toggleReminder}
        disabled={busy}
        pressed={!!quiz.reminder}
        label={quiz.reminder ? "Quiz reminder on (tap to turn off)" : "Remind me at 8:45 PM"}
        active={!!quiz.reminder}
      >
        {quiz.reminder ? (
          <BellRing size={17} aria-hidden="true" />
        ) : (
          <Bell size={17} aria-hidden="true" />
        )}
      </StripButton>
      <StripButton onClick={onOpenBoard} label="Quiz leaderboard">
        <Trophy size={17} aria-hidden="true" />
      </StripButton>
      <StripButton onClick={close} label="Hide quiz bar">
        <X size={17} aria-hidden="true" />
      </StripButton>
    </div>
  );
}

function StripButton({
  onClick,
  label,
  children,
  disabled,
  pressed,
  active = false,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
  disabled?: boolean;
  pressed?: boolean;
  /** Highlighted (e.g. the reminder is on). */
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      aria-label={label}
      title={label}
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-50 ${
        active ? "bg-primary-soft text-primary-fg" : "text-muted hover:bg-surface-2 hover:text-text"
      }`}
    >
      {children}
    </button>
  );
}

/** The last game's winner, if it was in the last day and a half. */
function recentWinner(quiz: DoonQuiz): QuizPlayerScore | null {
  const last = quiz.last;
  if (!last || last.top.length === 0) return null;
  if (quiz.serverNow() - Date.parse(last.endedAt) > 36 * 60 * 60 * 1000) return null;
  return last.top[0];
}

const dayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: IST });

/** "· tonight 9 PM" / "· starts in 12 min" / "· starts in 4:59". */
const StartsIn = memo(function StartsIn({ quiz }: { quiz: DoonQuiz }) {
  const { serverNow } = quiz;
  const t = useTicker(serverNow);
  const nextStartAt = nextQuizStart(t);
  const left = nextStartAt - t;
  if (left > 60 * 60 * 1000) {
    const sameDay = dayFmt.format(nextStartAt) === dayFmt.format(t);
    return (
      <span className="font-semibold text-muted">· {sameDay ? "tonight" : "tomorrow"} 9 PM</span>
    );
  }
  if (left > 10 * 60 * 1000) {
    return (
      <span className="font-semibold text-primary-fg">· starts in {Math.ceil(left / 60000)} min</span>
    );
  }
  return (
    <span className="font-semibold text-primary-fg tabular-nums">
      · starts in {formatClock(Math.max(0, left))}
    </span>
  );
});

/**
 * Server time, refreshed every second in the last 11 minutes before the
 * next game and every 30 s before that.
 */
function useTicker(serverNow: () => number): number {
  const [now, setNow] = useState(serverNow);
  const fast = nextQuizStart(now) - now < 11 * 60 * 1000;
  useEffect(() => {
    const t = setInterval(() => setNow(serverNow()), fast ? 1000 : 30_000);
    return () => clearInterval(t);
  }, [fast, serverNow]);
  return now;
}

function formatClock(ms: number): string {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// ---------------------------------------------------------------- live game

function LiveCard({
  quiz,
  live,
  loggedIn,
  onNeedLogin,
  onCollapse,
  onOpenBoard,
}: {
  quiz: DoonQuiz;
  live: QuizLivePublic;
  loggedIn: boolean;
  onNeedLogin: () => void;
  onCollapse: () => void;
  onOpenBoard: () => void;
}) {
  return (
    <section
      aria-label="Doon Quiz"
      className="max-h-[62%] shrink-0 overflow-y-auto border-b border-border bg-surface px-3 pt-2 pb-3 sm:px-6"
    >
      <div className="flex items-center gap-2">
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold tracking-wide ${
            live.phase === "ended"
              ? "bg-surface-2 text-muted"
              : live.practice
                ? "bg-primary-soft text-primary-fg"
                : "bg-danger text-white"
          }`}
        >
          {live.phase === "ended" ? "ENDED" : live.practice ? "PRACTICE" : "LIVE"}
        </span>
        <p className="min-w-0 flex-1 truncate text-[14px] font-bold">
          Doon Quiz
          {live.index >= 0 && live.phase !== "ended" && (
            <span className="text-muted">
              {" "}
              · Q{live.index + 1}/{live.total}
            </span>
          )}
        </p>
        {loggedIn && live.phase !== "intro" && (
          <span className="shrink-0 text-[13px] font-semibold text-primary-fg tabular-nums">
            {quiz.myPoints} pts
          </span>
        )}
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Hide quiz"
          title="Hide quiz"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-text"
        >
          <ChevronUp size={18} aria-hidden="true" />
        </button>
      </div>

      {live.phase === "intro" && <Intro quiz={quiz} live={live} />}
      {(live.phase === "question" || live.phase === "reveal") && live.question && (
        <QuestionView quiz={quiz} live={live} loggedIn={loggedIn} onNeedLogin={onNeedLogin} />
      )}
      {live.phase === "ended" && (
        <Ended quiz={quiz} live={live} loggedIn={loggedIn} onOpenBoard={onOpenBoard} />
      )}
    </section>
  );
}

function Intro({ quiz, live }: { quiz: DoonQuiz; live: QuizLivePublic }) {
  return (
    <div className="py-3 text-center">
      <p className="text-lg font-extrabold">
        Starting in <SecondsLeft quiz={quiz} endsAt={live.endsAt} />
      </p>
      <p className="mt-1 text-[14px] text-muted">
        {live.total} questions about Dehradun · 20 seconds each · faster right answers score more
      </p>
    </div>
  );
}

function SecondsLeft({ quiz, endsAt }: { quiz: DoonQuiz; endsAt: number | null }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);
  if (!endsAt) return null;
  const s = Math.max(0, Math.ceil((endsAt - quiz.serverNow()) / 1000));
  return <span className="tabular-nums">{s}s</span>;
}

function QuestionView({
  quiz,
  live,
  loggedIn,
  onNeedLogin,
}: {
  quiz: DoonQuiz;
  live: QuizLivePublic;
  loggedIn: boolean;
  onNeedLogin: () => void;
}) {
  const question = live.question!;
  const reveal = live.phase === "reveal" ? live.reveal : null;
  const myChoice = quiz.myChoice;
  const total = reveal ? reveal.counts.reduce((a, b) => a + b, 0) : 0;
  const locked = !loggedIn || myChoice !== null || !!reveal;

  return (
    <div className="mt-1">
      {!reveal && <TimerBar key={`${live.roundId}-${live.index}`} quiz={quiz} endsAt={live.endsAt} />}
      <p className="mt-2 text-[16px] leading-snug font-bold">{question.q}</p>

      <div className="mt-2 grid grid-cols-2 gap-2">
        {question.options.map((option, i) => {
          const isMine = myChoice === i;
          const isAnswer = reveal?.answer === i;
          let style = "border-border bg-surface-2";
          if (reveal) {
            if (isAnswer) style = "border-online bg-online/15";
            else if (isMine) style = "border-danger bg-danger/10";
            else style = "border-border bg-surface-2 opacity-60";
          } else if (isMine) {
            style = "border-primary bg-primary-soft text-primary-fg";
          } else if (locked && loggedIn) {
            style = "border-border bg-surface-2 opacity-60";
          } else if (loggedIn) {
            style = "border-border bg-surface-2 hover:border-primary";
          }
          const pct = reveal && total > 0 ? Math.round((reveal.counts[i] / total) * 100) : null;
          return (
            <button
              key={i}
              type="button"
              disabled={locked}
              onClick={() => quiz.answer(i)}
              aria-pressed={isMine}
              className={`flex min-h-12 items-center gap-1.5 rounded-[14px] border-[1.5px] px-3 py-2 text-left text-[14px] leading-snug font-semibold transition-colors disabled:cursor-default ${style}`}
            >
              {reveal && isAnswer && (
                <Check size={16} className="shrink-0 text-online" aria-label="Right answer" />
              )}
              {reveal && isMine && !isAnswer && (
                <X size={16} className="shrink-0 text-danger" aria-label="Your answer" />
              )}
              <span className="min-w-0 flex-1">{option}</span>
              {pct !== null && (
                <span className="shrink-0 text-[12px] font-bold text-muted tabular-nums">{pct}%</span>
              )}
            </button>
          );
        })}
      </div>

      {reveal ? (
        <RevealFooter quiz={quiz} live={live} loggedIn={loggedIn} />
      ) : (
        <div className="mt-2 flex items-center justify-between gap-2 text-[13px]">
          {loggedIn ? (
            <span className={myChoice !== null ? "font-semibold text-primary-fg" : "text-muted"}>
              {myChoice !== null ? "Locked in ✓ Wait for the answer…" : "Tap an answer. Faster = more points!"}
            </span>
          ) : (
            <button
              type="button"
              onClick={onNeedLogin}
              className="h-10 rounded-full bg-primary px-4 text-[14px] font-bold text-on-primary hover:bg-primary/90"
            >
              Sign up free to play
            </button>
          )}
          <span className="shrink-0 text-muted tabular-nums">{live.answered} answered</span>
        </div>
      )}
    </div>
  );
}

function TimerBar({ quiz, endsAt }: { quiz: DoonQuiz; endsAt: number | null }) {
  // Measured once when the question appears; the CSS animation does the rest.
  const [start] = useState(() => {
    const left = endsAt ? Math.max(0, endsAt - quiz.serverNow()) : 0;
    return { left, from: Math.min(1, left / QUIZ_QUESTION_MS) };
  });
  return (
    <div className="mt-1 flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
        <div
          className="quiz-timer-bar h-full rounded-full bg-primary"
          style={
            {
              "--quiz-from": start.from,
              animationDuration: `${start.left}ms`,
            } as React.CSSProperties
          }
        />
      </div>
      <span className="w-7 text-right text-[12px] font-bold text-muted">
        <SecondsLeft quiz={quiz} endsAt={endsAt} />
      </span>
    </div>
  );
}

function RevealFooter({
  quiz,
  live,
  loggedIn,
}: {
  quiz: DoonQuiz;
  live: QuizLivePublic;
  loggedIn: boolean;
}) {
  const reveal = live.reveal!;
  const result = quiz.myResult;
  return (
    <div className="mt-2 space-y-1.5 text-[14px]">
      {loggedIn && (
        <p className="font-bold">
          {result?.correct ? (
            <span className="text-online">Right! +{result.gained} points</span>
          ) : quiz.myChoice !== null ? (
            <span className="text-danger">Not this time</span>
          ) : (
            <span className="text-muted">You didn&apos;t answer this one</span>
          )}
        </p>
      )}
      {reveal.fastest.length > 0 && (
        <p className="flex items-center gap-1 text-muted">
          <Zap size={14} className="shrink-0 text-primary-fg" aria-hidden="true" />
          <span className="truncate">
            Fastest:{" "}
            {reveal.fastest.map((f, i) => (
              <span key={i}>
                {i > 0 && ", "}
                <span className="font-semibold text-text">{f.name}</span> ({(f.ms / 1000).toFixed(1)}s)
              </span>
            ))}
          </span>
        </p>
      )}
      <p className="rounded-xl bg-surface-2 px-3 py-2 text-[13px] leading-snug">
        {reveal.fact}
        {reveal.link && (
          <>
            {" "}
            <Link href={reveal.link} target="_blank" className="font-semibold text-primary-fg underline">
              Read more
            </Link>
          </>
        )}
      </p>
    </div>
  );
}

/** "tonight" or "tomorrow", for the next 9 PM game. */
function NextQuizDay({ quiz }: { quiz: DoonQuiz }) {
  // Worked out from the clock, not the start time loaded with the page
  // (which is tonight's, even once tonight's game is over).
  const now = quiz.serverNow();
  return <>{dayFmt.format(nextQuizStart(now)) === dayFmt.format(now) ? "tonight" : "tomorrow"}</>;
}

function Ended({
  quiz,
  live,
  loggedIn,
  onOpenBoard,
}: {
  quiz: DoonQuiz;
  live: QuizLivePublic;
  loggedIn: boolean;
  onOpenBoard: () => void;
}) {
  return (
    <div className="mt-1">
      <p className="text-[16px] font-extrabold">
        {live.practice ? "Practice round winners" : "Tonight’s winners"}
      </p>
      {live.practice && (
        <p className="text-[13px] text-muted">Practice scores don&apos;t count for the leaderboard.</p>
      )}
      {live.top.length === 0 ? (
        <p className="mt-1 text-[14px] text-muted">No winners this time. Come back at 9 PM!</p>
      ) : (
        <ol className="mt-1 space-y-1">
          {live.top.map((p, i) => (
            <li key={p.userId} className="flex items-center gap-2 text-[14px]">
              <span className="w-6 text-center">{MEDALS[i] ?? `${i + 1}.`}</span>
              <span className="min-w-0 flex-1 truncate font-semibold">{p.name}</span>
              <span className="font-bold tabular-nums">{p.points} pts</span>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
        <span>
          {loggedIn ? `Your score: ${quiz.myPoints} pts · ` : ""}
          {live.players} played · Next quiz <NextQuizDay quiz={quiz} /> 9 PM
        </span>
        <button
          type="button"
          onClick={onOpenBoard}
          className="flex h-10 items-center gap-1.5 rounded-full bg-surface-2 px-3 font-semibold text-text hover:bg-border"
        >
          <Trophy size={15} aria-hidden="true" /> Weekly board
        </button>
      </div>
    </div>
  );
}
