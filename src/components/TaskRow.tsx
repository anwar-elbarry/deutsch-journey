"use client";

import { useOptimistic, useTransition } from "react";
import { deleteTask, setTaskStatus, undoTaskStatus } from "@/app/actions";
import type { Task } from "@/lib/queries";
import { useT } from "./LangProvider";
import { taskTitle } from "@/lib/plan-text";
import { showToast } from "./Toaster";

const NEXT: Record<Task["status"], Task["status"]> = { todo: "done", doing: "done", done: "todo" };

export default function TaskRow({
  task,
  categoryLabel,
  overdue,
  autoHint,
  showDue,
}: {
  task: Task;
  categoryLabel: string;
  overdue: boolean;
  /** When the milestone ticks itself; shown as an "automatic" badge. */
  autoHint?: string;
  /** Formatted due date, shown as a badge (the Heute page lists tasks from several phases). */
  showDue?: string;
}) {
  const [pending, start] = useTransition();
  const [status, setStatus] = useOptimistic(task.status);
  const { t, lang } = useT();
  const title = taskTitle(lang, task.title);
  const done = status === "done";

  return (
    <div className={`task ${done ? "done" : ""}`}>
      <button
        className={`check ${done ? "on" : ""}`}
        aria-label={done ? t("today.markNotDone") : t("today.markDone")}
        disabled={pending}
        onClick={() =>
          start(async () => {
            const previous = status;
            const next = NEXT[previous];
            setStatus(next);
            // Done tasks disappear from the list, so offer a way back.
            if (next === "done") {
              showToast({
                message: t("tasks.doneToast", { name: title }),
                action: { label: t("common.undo"), run: () => undoTaskStatus(task.id, previous === "done" ? "todo" : previous, task.auto) },
              });
            }
            await setTaskStatus(task.id, next);
          })
        }
      >
        {done ? "✓" : ""}
      </button>
      <div className="title">
        {task.checkpoint ? "✅ " : ""}
        {title}
        <div className="row small" style={{ gap: 6, marginTop: 2 }}>
          <span className="badge">{categoryLabel}</span>
          {status === "doing" && <span className="badge warn">{t("tasks.inProgress")}</span>}
          {showDue && <span className={`badge ${overdue ? "bad" : ""}`}>{showDue}</span>}
          {overdue && !showDue && <span className="badge bad">{t("tasks.overdue")}</span>}
          {autoHint && <span className="badge ok">⚡ {t("tasks.auto")}</span>}
        </div>
        {autoHint && !done && <div className="small muted auto-hint">{autoHint}</div>}
      </div>
      {!done && (
        <button
          className="ghost small"
          disabled={pending}
          title={status === "doing" ? t("tasks.backToTodo") : t("tasks.markInProgress")}
          onClick={() =>
            start(async () => {
              const next = status === "doing" ? "todo" : "doing";
              setStatus(next);
              await setTaskStatus(task.id, next);
            })
          }
        >
          {status === "doing" ? "⏸" : "▶"}
        </button>
      )}
      <button
        className="ghost small"
        disabled={pending}
        title={t("common.delete")}
        onClick={() => {
          if (confirm(t("tasks.confirmDelete", { name: title }))) start(() => deleteTask(task.id));
        }}
      >
        ✕
      </button>
    </div>
  );
}
