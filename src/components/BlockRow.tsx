"use client";

import { useOptimistic, useTransition } from "react";
import { deleteBlock, toggleBlock } from "@/app/actions";
import { activityLabel } from "@/lib/i18n";
import type { Block } from "@/lib/queries";
import { useT } from "./LangProvider";

export default function BlockRow({ block, done, date }: { block: Block; done: boolean; date: string }) {
  const [pending, start] = useTransition();
  const [optimisticDone, setOptimisticDone] = useOptimistic(done);
  const { t, lang } = useT();
  const name = activityLabel(lang, block.activity);
  return (
    <div className={`block ${optimisticDone ? "done" : ""}`}>
      <button
        className={`check ${optimisticDone ? "on" : ""}`}
        aria-label={optimisticDone ? t("today.markNotDone") : t("today.markDone")}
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
        <strong>{name}</strong>
        <div className="small muted">{block.detail}</div>
      </div>
      <button
        className="ghost small"
        title={t("today.deleteBlock")}
        onClick={() => {
          if (confirm(t("today.confirmDeleteBlock", { name }))) start(() => deleteBlock(block.id));
        }}
      >
        ✕
      </button>
    </div>
  );
}
