import { describeDbError, getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Setup check: open /api/health after deploying. It says whether the database works and, if not, why.
 * It never shows the connection string or the password.
 */
export async function GET() {
  const checks: string[] = [];
  let ok = true;
  try {
    const sql = await getDb();
    const [{ n }] = await sql<{ n: number }[]>`SELECT COUNT(*)::int AS n FROM schedule_blocks`;
    checks.push(`✓ Database connected, tables ready (${n} blocks in the weekly plan).`);
  } catch (error) {
    ok = false;
    checks.push(`✗ ${describeDbError(error)}`);
  }
  checks.push(
    process.env.APP_PASSWORD
      ? "✓ APP_PASSWORD is set: the app is protected by a login."
      : "! APP_PASSWORD is not set: anyone with the link can open the app. Add it in Vercel and redeploy.",
  );
  return new Response(checks.join("\n") + "\n", {
    status: ok ? 200 : 500,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
