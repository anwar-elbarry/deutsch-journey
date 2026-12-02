"use client";

import { useOptimistic, useState, useTransition } from "react";
import { deleteTask, setTaskDone, updateTask } from "@/app/actions";
import { formatDate, weekday } from "@/lib/dates";
import { taskTitle } from "@/lib/plan-text";
import type { Task } from "@/lib/queries";
import { useT } from "./LangProvider";
import { showToast } from "./Toaster";

/** One task: tick it, change its title or date, or delete it. */
export default function TaskRow({ task, today }: { task: Task; today: string }) {
  const { t, lang } = useT();
  const [pending, start] = useTransition();
  const [done, setDone] = useOptimistic(task.status === "done");
  const [editing, setEditing] = useState(false);
  const title = taskTitle(lang, task.title);
  const overdue = !done && !!task.due_date && task.due_date < today;

  const toggle = () =>
    start(async () => {
      const next = !done;
      setDone(next);
      // Done tasks leave the list, so offer a way back.
      if (next) showToast({ message: t("tasks.doneToast", { name: title }), action: { label: t("common.undo"), run: () => setTaskDone(task.id, false) } });
      await setTaskDone(task.id, next);
    });

  if (editing) {
    return (
      <form
        className="task editing"
        action={(form) =>
          start(async () => {
            await updateTask(task.id, String(form.get("title") ?? ""), String(form.get("due") ?? ""));
            setEditing(false);
          })
        }
      >
        <input name="title" defaultValue={title} required autoFocus style={{ flex: 1 }} aria-label={t("tasks.title")} />
        <input name="due" type="date" defaultValue={task.due_date ?? ""} aria-label={t("tasks.due")} />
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
    <div className={`task ${done ? "done" : ""}`}>
      <button
        className={`check ${done ? "on" : ""}`}
        aria-label={done ? t("today.markNotDone") : t("today.markDone")}
        disabled={pending}
        onClick={toggle}
      >
        {done ? "✓" : ""}
      </button>
      <div className="title">
        {title}
        {task.due_date && (
          <div className="small" style={{ marginTop: 2 }}>
            <span className={`badge ${overdue ? "bad" : ""}`}>
              {overdue ? `${t("tasks.overdue")} · ` : ""}
              {weekday(task.due_date, lang)} {formatDate(task.due_date, lang)}
            </span>
          </div>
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
          if (confirm(t("tasks.confirmDelete", { name: title }))) start(() => deleteTask(task.id));
        }}
      >
        ✕
      </button>
    </div>
  );
}
