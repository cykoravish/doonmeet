"use client";

// Client side of the Doon Quiz (see src/lib/quiz/engine.ts).
// Members get live updates over the shared socket. Guests have no socket, so
// they poll GET /api/quiz: every few seconds while a round is on, otherwise
// once a minute (and right at 9 PM). Hidden tabs don't poll.

import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { onConnected } from "@/lib/socket-client";
import type {
  QuizLastResult,
  QuizLivePublic,
  QuizSnapshot,
  QuizYou,
} from "@/lib/quiz/shared";

const LIVE_POLL_MS = 3000;
const IDLE_POLL_MS = 60_000;

export interface DoonQuiz {
  ready: boolean;
  live: QuizLivePublic | null;
  nextStartAt: number | null;
  last: QuizLastResult | null;
  reminder: boolean | null;
  canStart: boolean;
  /** This player's pick for the current question (null = not answered). */
  myChoice: number | null;
  myPoints: number;
  /** Result of the current question for this player, during the reveal. */
  myResult: QuizYou | null;
  /** Server clock now, as best we know (phone clocks drift). */
  serverNow: () => number;
  answer: (choice: number) => void;
  setReminder: (on: boolean) => void;
  startNow: () => Promise<string | null>;
}

export function useDoonQuiz(socket: Socket | null): DoonQuiz {
  const [ready, setReady] = useState(false);
  const [live, setLive] = useState<QuizLivePublic | null>(null);
  const [nextStartAt, setNextStartAt] = useState<number | null>(null);
  const [last, setLast] = useState<QuizLastResult | null>(null);
  const [reminder, setReminderState] = useState<boolean | null>(null);
  const [canStart, setCanStart] = useState(false);
  const [mine, setMine] = useState<{ roundId: string; index: number; choice: number } | null>(null);
  const [points, setPoints] = useState<{ roundId: string; points: number } | null>(null);
  const [you, setYou] = useState<QuizYou | null>(null);

  const offsetRef = useRef(0);
  const liveRef = useRef<QuizLivePublic | null>(null);
  useEffect(() => {
    liveRef.current = live;
  });

  const serverNow = useCallback(() => Date.now() + offsetRef.current, []);

  const apply = useCallback((s: QuizSnapshot) => {
    offsetRef.current = s.now - Date.now();
    setNextStartAt(s.nextStartAt);
    setLast(s.last);
    setReminderState(s.reminder);
    setCanStart(s.canStart);
    setLive(s.live);
    if (s.live && s.mine) {
      const roundId = s.live.roundId;
      setPoints({ roundId, points: s.mine.points });
      setMine(s.mine.choice === null ? null : { roundId, index: s.mine.index, choice: s.mine.choice });
    }
    setReady(true);
  }, []);

  const load = useCallback((onlyIfVisible = false) => {
    if (onlyIfVisible && document.hidden) return;
    fetch("/api/quiz", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.success) apply(d as QuizSnapshot);
      })
      .catch(() => {});
  }, [apply]);

  useEffect(() => {
    load();
  }, [load]);

  // ---- Members: live updates over the socket ----
  useEffect(() => {
    if (!socket) return;

    function onState(d: { now: number; live: QuizLivePublic | null }) {
      offsetRef.current = d.now - Date.now();
      setLive(d.live);
      // Round closed — fetch the saved winners and the next start time.
      if (!d.live && liveRef.current) load();
    }
    function onAnswered(d: { index: number; answered: number; players: number }) {
      setLive((l) =>
        l && l.phase === "question" && l.index === d.index
          ? { ...l, answered: d.answered, players: d.players }
          : l
      );
    }
    function onYou(d: QuizYou) {
      setYou(d);
      const roundId = liveRef.current?.roundId;
      if (roundId) setPoints({ roundId, points: d.points });
    }

    socket.on("quiz:state", onState);
    socket.on("quiz:answered", onAnswered);
    socket.on("quiz:you", onYou);
    const stop = onConnected(socket, () => {
      socket.emit("quiz:sync", (snap: QuizSnapshot | null) => {
        if (snap) apply(snap);
      });
    });
    return () => {
      stop();
      socket.off("quiz:state", onState);
      socket.off("quiz:answered", onAnswered);
      socket.off("quiz:you", onYou);
    };
  }, [socket, apply, load]);

  // ---- Guests (and members whose socket isn't up): poll ----
  const isLive = !!live;
  useEffect(() => {
    if (socket || !ready) return;
    // Between games once a minute (the owner can start a practice round at
    // any time), plus one check right after 9 PM.
    const poll = setInterval(() => load(true), isLive ? LIVE_POLL_MS : IDLE_POLL_MS);
    let atStart: ReturnType<typeof setTimeout> | null = null;
    if (!isLive && nextStartAt !== null) {
      const untilStart = nextStartAt - serverNow() + 1500;
      if (untilStart < IDLE_POLL_MS) atStart = setTimeout(() => load(true), Math.max(1000, untilStart));
    }
    return () => {
      clearInterval(poll);
      if (atStart) clearTimeout(atStart);
    };
  }, [socket, ready, isLive, nextStartAt, load, serverNow]);

  // Coming back to a hidden tab: catch up straight away.
  useEffect(() => {
    if (socket) return;
    const onShow = () => {
      if (!document.hidden) load();
    };
    document.addEventListener("visibilitychange", onShow);
    return () => document.removeEventListener("visibilitychange", onShow);
  }, [socket, load]);

  const roundId = live?.roundId ?? null;
  const myChoice =
    mine && live && mine.roundId === roundId && mine.index === live.index ? mine.choice : null;
  const myPoints = points && points.roundId === roundId ? points.points : 0;
  const myResult =
    you && live && live.phase === "reveal" && you.index === live.index ? you : null;

  const answer = useCallback(
    (choice: number) => {
      const l = liveRef.current;
      if (!socket || !l || l.phase !== "question") return;
      const pick = { roundId: l.roundId, index: l.index, choice };
      setMine(pick);
      socket.emit(
        "quiz:answer",
        { index: l.index, choice },
        (res: { ok: boolean; reason?: string }) => {
          // "already" = this person answered from another tab; keep the pick.
          if (!res?.ok && res?.reason !== "already") {
            setMine((m) => (m === pick ? null : m));
          }
        }
      );
    },
    [socket]
  );

  const setReminder = useCallback((on: boolean) => {
    setReminderState(on);
    fetch("/api/quiz/reminder", { method: on ? "POST" : "DELETE" })
      .then((r) => {
        if (!r.ok) throw new Error();
      })
      .catch(() => setReminderState(!on));
  }, []);

  const startNow = useCallback((): Promise<string | null> => {
    if (!socket) return Promise.resolve("Not connected.");
    return new Promise((resolve) => {
      socket.emit("quiz:start_now", (res: { ok: boolean; reason?: string }) => {
        resolve(res?.ok ? null : res?.reason === "running" ? "A quiz is already running." : "Couldn't start the quiz.");
      });
    });
  }, [socket]);

  return {
    ready,
    live,
    nextStartAt,
    last,
    reminder,
    canStart,
    myChoice,
    myPoints,
    myResult,
    serverNow,
    answer,
    setReminder,
    startNow,
  };
}
