"use client";

import { useTransition } from "react";
import { logLessons } from "@/app/actions";

export default function LessonButtons({ todayCount }: { todayCount: number }) {
  const [pending, start] = useTransition();
  const add = (n: number) => start(() => logLessons(n));
  return (
    <div className="row mt">
      <button className="primary" disabled={pending} onClick={() => add(1)}>
        + 1 Lektion
      </button>
      <button disabled={pending} onClick={() => add(3)}>
        + 3
      </button>
      <button className="ghost" disabled={pending || todayCount <= 0} onClick={() => add(-1)} title="Undo one lesson">
        − 1
      </button>
      <span className="small muted">heute: {todayCount}</span>
    </div>
  );
}
