"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { logSession } from "@/app/actions";
import { finishVocabSession, gradeCard } from "@/app/learning-actions";
import type { VocabCard } from "@/lib/learning";
import { GRADES, intervalLabel, schedule, type Grade } from "@/lib/srs";
import { useT } from "./LangProvider";

const GRADE_KEYS = { again: "vocab.again", hard: "vocab.hard", good: "vocab.good", easy: "vocab.easy" } as const;
const GRADE_CLASS = { again: "bad", hard: "warn", good: "ok", easy: "ok" } as const;

export default function VocabReview({ cards }: { cards: VocabCard[] }) {
  const { t } = useT();
  const [queue, setQueue] = useState<VocabCard[] | null>(null); // null = no session running
  const [revealed, setRevealed] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [finishedCount, setFinishedCount] = useState<number | null>(null);
  const [, startTransition] = useTransition();
  const startedAt = useRef(0);

  const current = queue?.[0];

  const finish = useCallback(
    (count: number) => {
      setQueue(null);
      setRevealed(false);
      setFinishedCount(count);
      const minutes = Math.round((Date.now() - startedAt.current) / 6000) / 10;
      startTransition(async () => {
        if (count > 0 && minutes >= 1) await logSession("anki", minutes, "Vokabeltrainer");
        await finishVocabSession();
      });
    },
    [startTransition],
  );

  const grade = useCallback(
    (g: Grade) => {
      if (!queue || !current || !revealed) return;
      const next = schedule(
        { interval: current.interval_days, ease: current.ease, reps: current.reps, lapses: current.lapses },
        g,
      );
      startTransition(() => gradeCard(current.id, g));
      const rest = queue.slice(1);
      // A card graded "again" comes back at the end of this session.
      const updated = { ...current, interval_days: next.interval, ease: next.ease, reps: next.reps, lapses: next.lapses };
      const nextQueue = g === "again" ? [...rest, updated] : rest;
      const count = reviewed + 1;
      setReviewed(count);
      setRevealed(false);
      if (nextQueue.length === 0) finish(count);
      else setQueue(nextQueue);
    },
    [queue, current, revealed, reviewed, finish, startTransition],
  );

  useEffect(() => {
    if (!queue) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed && ["1", "2", "3", "4"].includes(e.key)) {
        grade(GRADES[Number(e.key) - 1]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [queue, revealed, grade]);

  const start = () => {
    startedAt.current = Date.now();
    setReviewed(0);
    setFinishedCount(null);
    setRevealed(false);
    setQueue(cards);
  };

  if (!queue || !current) {
    return (
      <div className="card">
        <h2>{t("vocab.session")}</h2>
        {finishedCount !== null && finishedCount > 0 && <div className="ok-box">{t("vocab.finished", { n: finishedCount })}</div>}
        {cards.length === 0 ? (
          <p className="muted mt">{t("vocab.nothingDue")}</p>
        ) : (
          <div className="mt">
            <button className="primary" onClick={start}>
              {t("vocab.start", { n: cards.length })}
            </button>
          </div>
        )}
      </div>
    );
  }

  const state = { interval: current.interval_days, ease: current.ease, reps: current.reps, lapses: current.lapses };

  return (
    <div className="card">
      <div className="row between">
        <h2>{t("vocab.session")}</h2>
        <span className="row small muted">
          {t("vocab.left", { n: queue.length })}
          <button className="ghost small" onClick={() => finish(reviewed)}>
            {t("vocab.end")}
          </button>
        </span>
      </div>

      <div className="flashcard">
        <div className="flash-front" lang="de">
          {current.german}
        </div>
        {revealed ? (
          <div className="flash-back">{current.meaning}</div>
        ) : (
          <button className="primary" onClick={() => setRevealed(true)}>
            {t("vocab.show")}
          </button>
        )}
      </div>

      {revealed && (
        <div className="grade-row">
          {GRADES.map((g, i) => (
            <button key={g} className={`grade ${GRADE_CLASS[g]}`} onClick={() => grade(g)}>
              <strong>
                {i + 1} · {t(GRADE_KEYS[g])}
              </strong>
              <span className="small">{intervalLabel(schedule(state, g).interval)}</span>
            </button>
          ))}
        </div>
      )}
      <p className="small muted mt" style={{ textAlign: "center" }}>
        {t("vocab.keys")}
      </p>
    </div>
  );
}
