"use client";

import { useState, useTransition } from "react";
import { deleteGoal, setGoalDone, updateGoal } from "@/app/actions";
import { daysBetween, formatDate } from "@/lib/dates";
import { goalTitle } from "@/lib/plan-text";
import type { Goal } from "@/lib/queries";
import { useT } from "./LangProvider";

/** One goal: its date and how many days are left, with optional progress (e.g. Nicos Weg lessons). */
export default function GoalRow({
  goal,
  today,
  progress,
}: {
  goal: Goal;
  today: string;
  progress?: { done: number; total: number };
}) {
  const { t, lang } = useT();
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);
  const title = goalTitle(lang, goal.title);
  const done = goal.done === 1;
  const days = goal.date ? daysBetween(today, goal.date) : null;

  if (editing) {
    return (
      <form
        className="task editing"
        action={(form) =>
          start(async () => {
            await updateGoal(goal.id, String(form.get("title") ?? ""), String(form.get("date") ?? ""));
            setEditing(false);
          })
        }
      >
        <input name="title" defaultValue={title} required autoFocus style={{ flex: 1 }} aria-label={t("goals.title")} />
        <input name="date" type="date" defaultValue={goal.date ?? ""} aria-label={t("goals.date")} />
        <button className="primary small" disabled={pending}>
          {t("common.save")}
        </button>
        <button type="button" className="ghost small" onClick={() => setEditing(false)}>
          {t("common.cancel")}
        </button>
      </form>
    );
  }

  return (
    <div className={`task goal ${done ? "done" : ""}`}>
      <button
        className={`check ${done ? "on" : ""}`}
        aria-label={done ? t("goals.markOpen") : t("goals.markReached")}
        disabled={pending}
        onClick={() => start(() => setGoalDone(goal.id, !done))}
      >
        {done ? "✓" : ""}
      </button>
      <div className="title">
        <strong>{title}</strong>
        <div className="small muted" style={{ marginTop: 2 }}>
          {done
            ? t("goals.reached")
            : goal.date
              ? `${formatDate(goal.date, lang)} · ${
                  days === null || days < 0 ? t("goals.passed") : days === 0 ? t("goals.today") : t("goals.daysLeft", { n: days })
                }`
              : t("goals.noDate")}
        </div>
        {progress && !done && (
          <>
            <div className="bar gold" style={{ marginTop: 6 }}>
              <span style={{ width: `${Math.min(100, (progress.done / Math.max(1, progress.total)) * 100)}%` }} />
            </div>
            <div className="small muted" style={{ marginTop: 2 }}>
              {t("goals.lessons", { done: progress.done, total: progress.total })}
            </div>
          </>
        )}
      </div>
      <button className="ghost small" disabled={pending} title={t("common.edit")} onClick={() => setEditing(true)}>
        ✎
      </button>
      <button
        className="ghost small"
        disabled={pending}
        title={t("common.delete")}
        onClick={() => {
          if (confirm(t("goals.confirmDelete", { name: title }))) start(() => deleteGoal(goal.id));
        }}
      >
        ✕
      </button>
    </div>
  );
}
