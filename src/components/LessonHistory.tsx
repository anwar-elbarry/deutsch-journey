"use client";

import { useState, useTransition } from "react";
import { setLessonsForDays } from "@/app/actions";
import { useT } from "./LangProvider";

const MAX_PER_DAY = 40;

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
  // Same limits as the server: whole numbers from 0 to 40 lessons a day.
  const invalid = (d: Day) => {
    const n = Number(value(d) || 0);
    return !Number.isInteger(n) || n < 0 || n > MAX_PER_DAY;
  };
  const hasInvalid = days.some(invalid);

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
              max={MAX_PER_DAY}
              aria-invalid={invalid(d)}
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
          {hasInvalid ? (
            <span className="bad-text">{t("lesson.historyInvalid", { max: MAX_PER_DAY })}</span>
          ) : (
            <>
              {saved && changed.length === 0 ? `✓ ${t("common.saved")} · ` : ""}
              {t("lesson.historyTotal", { n: total })}
            </>
          )}
        </span>
        <button className="primary" disabled={pending || changed.length === 0 || hasInvalid} onClick={save}>
          {pending ? "…" : t("common.save")}
        </button>
      </div>
    </details>
  );
}
