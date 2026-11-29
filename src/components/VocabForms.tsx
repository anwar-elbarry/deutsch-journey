"use client";

import { useActionState, useTransition } from "react";
import { addWord, removeWord, type ActionState } from "@/app/learning-actions";
import { useT } from "./LangProvider";

export function AddWordForm() {
  const { t } = useT();
  const [state, action, pending] = useActionState<ActionState, FormData>(addWord, {});
  return (
    <form action={action} className="stack">
      <div className="form-grid">
        <label>
          {t("vocab.german")}
          <input name="german" lang="de" required placeholder={t("vocab.germanExample")} autoComplete="off" />
        </label>
        <label>
          {t("vocab.meaning")}
          <input name="meaning" required placeholder={t("vocab.meaningExample")} autoComplete="off" />
        </label>
      </div>
      {state.error && <div className="error-box small">{state.error}</div>}
      {state.message && <div className="ok-box small">{state.message}</div>}
      <div>
        <button className="primary" disabled={pending}>
          {t("common.add")}
        </button>
      </div>
    </form>
  );
}

export function DeleteWordButton({ id, word }: { id: number; word: string }) {
  const { t } = useT();
  const [pending, start] = useTransition();
  return (
    <button
      className="ghost small"
      disabled={pending}
      title={t("common.delete")}
      onClick={() => {
        if (confirm(t("vocab.confirmDelete", { word }))) start(() => removeWord(id));
      }}
    >
      ✕
    </button>
  );
}
