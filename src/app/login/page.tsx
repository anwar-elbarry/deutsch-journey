import { redirect } from "next/navigation";
import { connection } from "next/server";
import { authEnabled, isAuthed } from "@/lib/auth";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  await connection();
  if (!authEnabled() || (await isAuthed())) redirect("/");
  return (
    <div className="login card">
      <h1>Deutsch Journey</h1>
      <p className="muted">Passwort eingeben (enter your password)</p>
      <LoginForm />
    </div>
  );
}
