import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export const AUTH_COOKIE = "dj_auth";

function token(password: string): string {
  return createHash("sha256").update(`deutsch-journey:${password}`).digest("hex");
}

export function authEnabled(): boolean {
  return Boolean(process.env.APP_PASSWORD);
}

export function checkPassword(input: string): boolean {
  const expected = process.env.APP_PASSWORD ?? "";
  const a = Buffer.from(token(input));
  const b = Buffer.from(token(expected));
  return expected.length > 0 && timingSafeEqual(a, b);
}

export function sessionToken(): string {
  return token(process.env.APP_PASSWORD ?? "");
}

export async function isAuthed(): Promise<boolean> {
  if (!authEnabled()) return true;
  const c = (await cookies()).get(AUTH_COOKIE)?.value;
  return c === sessionToken();
}

/** Call at the top of every server action and route handler. */
export async function requireAuth(): Promise<void> {
  if (!(await isAuthed())) redirect("/login");
}

/** Call at the top of every page: renders on each request (data lives in SQLite) and checks the login. */
export async function requirePage(): Promise<void> {
  await connection();
  await requireAuth();
}
