import { redirect } from "next/navigation";
import { connection } from "next/server";
import { authEnabled, isAuthed } from "@/lib/auth";
import { getT } from "@/lib/lang";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  await connection();
  if (!authEnabled() || (await isAuthed())) redirect("/");
  const { t } = await getT();
  return (
    <div className="login card">
      <h1>Deutsch Journey</h1>
      <p className="muted">{t("login.prompt")}</p>
      <LoginForm />
    </div>
  );
}
