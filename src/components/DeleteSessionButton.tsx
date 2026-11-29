"use client";

import { useTransition } from "react";
import { deleteSession } from "@/app/actions";
import { useT } from "./LangProvider";

export default function DeleteSessionButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  const { t } = useT();
  return (
    <button
      className="ghost small"
      disabled={pending}
      title={t("common.delete")}
      onClick={() => start(() => deleteSession(id))}
    >
      ✕
    </button>
  );
}
