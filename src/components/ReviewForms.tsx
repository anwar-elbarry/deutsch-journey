"use client";

import { useActionState, useTransition } from "react";
import { addReviewAction, createReview, removeReview, type ActionState } from "@/app/learning-actions";
import { useT } from "./LangProvider";

export function GenerateReviewForm() {
  const { t } = useT();
  const [state, action, pending] = useActionState<ActionState, FormData>(createReview, {});
  return (
    <form action={action} className="stack">
      {state.error && <div className="error-box small">{state.error}</div>}
      <div>
        <button className="primary" disabled={pending}>
          {pending ? t("review.generating") : t("review.generate")}
        </button>
      </div>
    </form>
  );
}

export function AddActionButton({ reviewId, index, added }: { reviewId: number; index: number; added: boolean }) {
  const { t } = useT();
  const [pending, start] = useTransition();
  if (added) return <span className="badge ok">{t("review.added")}</span>;
  return (
    <button className="small" disabled={pending} onClick={() => start(() => addReviewAction(reviewId, index))}>
      {t("review.addTask")}
    </button>
  );
}

export function DeleteReviewButton({ id }: { id: number }) {
  const { t } = useT();
  const [pending, start] = useTransition();
  return (
    <button
      className="ghost small"
      disabled={pending}
      title={t("common.delete")}
      onClick={() => {
        if (confirm(t("review.confirmDelete"))) start(() => removeReview(id));
      }}
    >
      ✕
    </button>
  );
}
