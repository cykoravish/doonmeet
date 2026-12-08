"use client";

// Doon Quiz leaderboard: this week's top 10 (+ your own rank), the last
// game's winners and last week's champions. Loaded only when opened.

import { useEffect, useRef, useState } from "react";
import { Loader2, Trophy, X } from "lucide-react";
import IconButton from "@/components/ui/IconButton";
import Avatar from "@/components/ui/Avatar";
import type { QuizLeaderboard, QuizLeaderboardRow, QuizPlayerScore } from "@/lib/quiz/shared";

const MEDALS = ["🥇", "🥈", "🥉"];

export default function QuizLeaderboardSheet({ onClose }: { onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const [board, setBoard] = useState<QuizLeaderboard | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/quiz/leaderboard", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.success) setBoard(d as QuizLeaderboard);
        else setFailed(true);
      })
      .catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCloseRef.current();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previouslyFocused?.focus();
    };
  }, []);

  const meInTop = !!board?.me && board.week.some((r) => r.userId === board.me!.userId);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <div className="composer-backdrop absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quiz-board-title"
        tabIndex={-1}
        className="composer-sheet relative flex max-h-[85dvh] w-full max-w-md flex-col rounded-t-[28px] bg-surface outline-none sm:rounded-[28px]"
      >
        <div className="flex items-center gap-3 px-5 pt-5 pb-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-primary-soft text-primary-fg">
            <Trophy size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="quiz-board-title" className="text-xl font-extrabold">
              Doon Quiz leaderboard
            </h2>
            <p className="text-[13px] text-muted">Every night at 9 PM · resets every Monday</p>
          </div>
          <IconButton label="Close" onClick={onClose}>
            <X size={20} />
          </IconButton>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          {!board ? (
            <div className="flex h-40 items-center justify-center">
              {failed ? (
                <p className="text-muted">Couldn&apos;t load the leaderboard. Try again later.</p>
              ) : (
                <Loader2 size={22} className="animate-spin text-muted" aria-label="Loading leaderboard" />
              )}
            </div>
          ) : (
            <>
              <Section title="This week">
                {board.week.length === 0 ? (
                  <Empty text="No scores yet this week. Play tonight at 9 PM and top the board!" />
                ) : (
                  <ol className="space-y-1">
                    {board.week.map((r) => (
                      <Row key={r.userId} row={r} highlight={r.userId === board.me?.userId} />
                    ))}
                  </ol>
                )}
                {board.me && !meInTop && (
                  <ol className="mt-1 border-t border-border pt-1">
                    <Row row={board.me} highlight />
                  </ol>
                )}
              </Section>

              {board.last && board.last.top.length > 0 && (
                <Section title={`Last game · ${board.last.players} played`}>
                  <ol className="space-y-1">
                    {board.last.top.map((p, i) => (
                      <Row key={p.userId} row={fromScore(p, i)} />
                    ))}
                  </ol>
                </Section>
              )}

              {board.lastWeek.length > 0 && (
                <Section title="Last week's champions">
                  <ol className="space-y-1">
                    {board.lastWeek.map((r) => (
                      <Row key={r.userId} row={r} />
                    ))}
                  </ol>
                </Section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function fromScore(p: QuizPlayerScore, i: number): QuizLeaderboardRow {
  return { rank: i + 1, userId: p.userId, name: p.name, avatar: p.avatar, points: p.points };
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <h3 className="mb-1.5 text-[13px] font-bold tracking-wide text-muted uppercase">{title}</h3>
      {children}
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-[14px] bg-surface-2 px-3 py-3 text-[14px] text-muted">{text}</p>;
}

function Row({ row, highlight = false }: { row: QuizLeaderboardRow; highlight?: boolean }) {
  return (
    <li
      className={`flex items-center gap-3 rounded-[14px] px-2 py-1.5 ${highlight ? "bg-primary-soft" : ""}`}
    >
      <span className="w-7 text-center text-[15px] font-bold tabular-nums">
        {MEDALS[row.rank - 1] ?? row.rank}
      </span>
      <Avatar name={row.name} src={row.avatar} size={32} />
      <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">
        {row.name}
        {highlight && <span className="text-primary-fg"> (you)</span>}
      </span>
      <span className="text-[15px] font-bold tabular-nums">{row.points}</span>
    </li>
  );
}
