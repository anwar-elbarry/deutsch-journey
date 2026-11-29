"use client";

import { useActionState } from "react";
import { login } from "@/app/actions";
import { useT } from "@/components/LangProvider";

export default function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  const { t } = useT();
  return (
    <form action={action} className="stack mt">
      <input type="password" name="password" placeholder={t("login.password")} autoFocus required />
      {error && <div className="error-box small">{error}</div>}
      <button className="primary" disabled={pending}>
        {pending ? "…" : t("login.submit")}
      </button>
    </form>
  );
}
