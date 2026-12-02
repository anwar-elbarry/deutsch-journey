"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { acceptDrillAnswerAction, createDrill, explainDrill, removeDrill, type ActionState } from "@/app/learning-actions";
import { useT } from "./LangProvider";

export interface DrillCategory {
  value: string;
  label: string;
  /** How often the learner made this mistake in the last 30 days. */
  count: number;
}

/** Category picker + button. With `fixedCategory`, only the button is shown. */
export function GenerateDrillForm({
  categories,
  defaultCategory,
  fixedCategory,
}: {
  categories?: DrillCategory[];
  defaultCategory?: string;
  fixedCategory?: string;
}) {
  const { t } = useT();
  const [state, action, pending] = useActionState<ActionState, FormData>(createDrill, {});
  return (
    <form action={action} className="stack">
      {fixedCategory ? (
        <input type="hidden" name="category" value={fixedCategory} />
      ) : (
        <label>
          {t("drill.type")}
          <select name="category" defaultValue={defaultCategory}>
            {(categories ?? []).map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
                {c.count > 0 ? ` — ${t("drill.count", { n: c.count })}` : ""}
              </option>
            ))}
          </select>
        </label>
      )}
      {state.error && <div className="error-box small">{state.error}</div>}
      <div>
        <button className={fixedCategory ? "" : "primary"} disabled={pending}>
          {pending ? t("drill.generating") : fixedCategory ? t("drill.another") : t("drill.generate")}
        </button>
      </div>
    </form>
  );
}

export function DeleteDrillButton({ id }: { id: number }) {
  const { t } = useT();
  const [pending, start] = useTransition();
  return (
    <button
      className="ghost small"
      disabled={pending}
      title={t("common.delete")}
      onClick={() => {
        if (confirm(t("drill.confirmDelete"))) start(() => removeDrill(id));
      }}
    >
      ✕
    </button>
  );
}

/** Asks the AI to explain the wrong answers of a finished drill (one request), then shows them. */
export function DrillExplainLoader({ id }: { id: number }) {
  const { t } = useT();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const asked = useRef(false);
  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    explainDrill(id)
      .then((r) => (r.error ? setError(r.error) : router.refresh()))
      .catch(() => setError(t("drill.explainFailed")));
  }, [id, router, t]);
  return (
    <div className="explain-box small" aria-live="polite">
      {error ? <span className="bad-text">{error}</span> : <span className="muted">💡 {t("drill.explaining")}</span>}
    </div>
  );
}

/** "Count it as right" for an answer the AI judged correct. */
export function AcceptDrillAnswerButton({ id, index }: { id: number; index: number }) {
  const { t } = useT();
  const [pending, start] = useTransition();
  return (
    <button className="small" disabled={pending} onClick={() => start(() => acceptDrillAnswerAction(id, index))}>
      {t("gram.countRight")}
    </button>
  );
}
