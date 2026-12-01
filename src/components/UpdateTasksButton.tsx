"use client";

import { useTransition } from "react";
import { updateTaskList } from "@/app/actions";
import { useT } from "./LangProvider";

export default function UpdateTasksButton() {
  const { t } = useT();
  const [pending, start] = useTransition();
  return (
    <button
      className="primary"
      disabled={pending}
      onClick={() => {
        if (confirm(t("tasks.updateConfirm"))) start(() => updateTaskList());
      }}
    >
      {pending ? "…" : t("tasks.update")}
    </button>
  );
}
