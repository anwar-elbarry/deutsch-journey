"use client";

import { useTransition } from "react";
import { deleteSession } from "@/app/actions";

export default function DeleteSessionButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  return (
    <button className="ghost small" disabled={pending} title="Delete" onClick={() => start(() => deleteSession(id))}>
      ✕
    </button>
  );
}
