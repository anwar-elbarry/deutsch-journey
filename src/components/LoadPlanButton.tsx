"use client";

import { useTransition } from "react";
import { loadResearchPlan } from "@/app/actions";
import { useT } from "./LangProvider";

export default function LoadPlanButton({ primary = false }: { primary?: boolean }) {
  const { t } = useT();
  const [pending, start] = useTransition();
  return (
    <button
      className={primary ? "primary" : ""}
      disabled={pending}
      onClick={() => {
        if (confirm(t("today.loadPlanConfirm"))) start(() => loadResearchPlan());
      }}
    >
      {pending ? "…" : t("today.loadPlan")}
    </button>
  );
}
