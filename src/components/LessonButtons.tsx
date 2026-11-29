"use client";

import { useTransition } from "react";
import { logLessons } from "@/app/actions";
import { useT } from "./LangProvider";

export default function LessonButtons({ todayCount }: { todayCount: number }) {
  const [pending, start] = useTransition();
  const { t } = useT();
  const add = (n: number) => start(() => logLessons(n));
  return (
    <div className="row mt">
      <button className="primary" disabled={pending} onClick={() => add(1)}>
        {t("lesson.add1")}
      </button>
      <button disabled={pending} onClick={() => add(3)}>
        + 3
      </button>
      <button className="ghost" disabled={pending || todayCount <= 0} onClick={() => add(-1)} title={t("lesson.undo")}>
        − 1
      </button>
      <span className="small muted">{t("lesson.today", { n: todayCount })}</span>
    </div>
  );
}
