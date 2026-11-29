"use client";

import { useActionState } from "react";
import { login } from "@/app/actions";

export default function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="stack mt">
      <input type="password" name="password" placeholder="Passwort" autoFocus required />
      {error && <div className="error-box small">{error}</div>}
      <button className="primary" disabled={pending}>
        {pending ? "…" : "Einloggen"}
      </button>
    </form>
  );
}
