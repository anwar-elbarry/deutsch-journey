"use client";

import { useState, useTransition } from "react";
import { setLessonsForDays } from "@/app/actions";
import { useT } from "./LangProvider";

interface Day {
  date: string;
  /** e.g. "Mon 23 Nov 2026" */
  label: string;
  count: number;
}

/** Lessons per day for the last two weeks, editable: for days before the app was used, or to fix a mistake. */
export default function LessonHistory({ days }: { days: Day[] }) {
  const { t } = useT();
  const [pending, start] = useTransition();
  const [values, setValues] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const value = (d: Day) => values[d.date] ?? String(d.count);
  const changed = days.filter((d) => values[d.date] !== undefined && Number(values[d.date] || 0) !== d.count);
  const total = days.reduce((sum, d) => sum + (Number(value(d)) || 0), 0);

  const save = () =>
    start(async () => {
      await setLessonsForDays(changed.map((d) => ({ date: d.date, count: Math.round(Number(values[d.date] || 0)) })));
      setValues({});
      setSaved(true);
    });

  return (
    <details className="lesson-history mt">
      <summary className="small">{t("lesson.history")}</summary>
      <p className="small muted">{t("lesson.historyHint")}</p>
      <div className="lesson-days">
        {days.map((d) => (
          <label key={d.date} className="lesson-day">
            <span>{d.label}</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={40}
              value={value(d)}
              onChange={(e) => {
                setSaved(false);
                setValues({ ...values, [d.date]: e.target.value });
              }}
            />
          </label>
        ))}
      </div>
      <div className="row between mt">
        <span className="small muted">
          {saved && changed.length === 0 ? `✓ ${t("common.saved")} · ` : ""}
          {t("lesson.historyTotal", { n: total })}
        </span>
        <button className="primary" disabled={pending || changed.length === 0} onClick={save}>
          {pending ? "…" : t("common.save")}
        </button>
      </div>
    </details>
  );
}
