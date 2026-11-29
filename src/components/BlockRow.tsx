"use client";

import { useOptimistic, useTransition } from "react";
import { deleteBlock, toggleBlock } from "@/app/actions";
import type { Block } from "@/lib/queries";

export default function BlockRow({ block, done, date }: { block: Block; done: boolean; date: string }) {
  const [pending, start] = useTransition();
  const [optimisticDone, setOptimisticDone] = useOptimistic(done);
  return (
    <div className={`block ${optimisticDone ? "done" : ""}`}>
      <button
        className={`check ${optimisticDone ? "on" : ""}`}
        aria-label={optimisticDone ? "Mark as not done" : "Mark as done"}
        disabled={pending}
        onClick={() =>
          start(async () => {
            setOptimisticDone(!optimisticDone);
            await toggleBlock(block.id, date);
          })
        }
      >
        {optimisticDone ? "✓" : ""}
      </button>
      <div className="time">
        {block.start_time}–{block.end_time}
      </div>
      <div className="body">
        <strong>{block.activity}</strong>
        <div className="small muted">{block.detail}</div>
      </div>
      <button
        className="ghost small"
        title="Delete this block from the daily template"
        onClick={() => {
          if (confirm(`Delete “${block.activity}” from your daily plan?`)) start(() => deleteBlock(block.id));
        }}
      >
        ✕
      </button>
    </div>
  );
}
