"use client";

import { useOptimistic, useTransition } from "react";
import { deleteTask, setTaskStatus } from "@/app/actions";
import type { Task } from "@/lib/queries";

const NEXT: Record<Task["status"], Task["status"]> = { todo: "done", doing: "done", done: "todo" };

export default function TaskRow({ task, categoryLabel, overdue }: { task: Task; categoryLabel: string; overdue: boolean }) {
  const [pending, start] = useTransition();
  const [status, setStatus] = useOptimistic(task.status);
  const done = status === "done";

  return (
    <div className={`task ${done ? "done" : ""}`}>
      <button
        className={`check ${done ? "on" : ""}`}
        aria-label={done ? "Mark as not done" : "Mark as done"}
        disabled={pending}
        onClick={() =>
          start(async () => {
            const next = NEXT[status];
            setStatus(next);
            await setTaskStatus(task.id, next);
          })
        }
      >
        {done ? "✓" : ""}
      </button>
      <div className="title">
        {task.checkpoint ? "✅ " : ""}
        {task.title}
        <div className="row small" style={{ gap: 6, marginTop: 2 }}>
          <span className="badge">{categoryLabel}</span>
          {status === "doing" && <span className="badge warn">in Arbeit</span>}
          {overdue && <span className="badge bad">überfällig</span>}
        </div>
      </div>
      {!done && (
        <button
          className="ghost small"
          disabled={pending}
          title={status === "doing" ? "Back to to-do" : "Mark as in progress"}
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
        title="Delete"
        onClick={() => {
          if (confirm(`Delete “${task.title}”?`)) start(() => deleteTask(task.id));
        }}
      >
        ✕
      </button>
    </div>
  );
}
