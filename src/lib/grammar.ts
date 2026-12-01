import "server-only";
import { getDb, plain } from "./db";

export interface RuleProgress {
  /** Best score in percent. */
  best: number;
  /** Score of the last test in percent. */
  last: number;
  attempts: number;
}

/** Test results per rule: best and last score in percent. */
export async function grammarProgress(): Promise<Record<string, RuleProgress>> {
  const sql = await getDb();
  const rows = await sql<{ rule_id: string; best: number; last: number; attempts: number }[]>`
    SELECT rule_id,
           MAX(ROUND(100.0 * score / total))::int AS best,
           (ARRAY_AGG(ROUND(100.0 * score / total)::int ORDER BY id DESC))[1] AS last,
           COUNT(*)::int AS attempts
    FROM grammar_results GROUP BY rule_id`;
  return Object.fromEntries(rows.map((r) => [r.rule_id, { best: r.best, last: r.last, attempts: r.attempts }]));
}

export interface GrammarMistake {
  question_key: string;
  rule_id: string;
  given: string;
  wrong_count: number;
  last_wrong: string;
}

export async function grammarMistakes(ruleId?: string): Promise<GrammarMistake[]> {
  const sql = await getDb();
  return plain<GrammarMistake>(
    await sql`
      SELECT question_key, rule_id, given, wrong_count, last_wrong FROM grammar_mistakes
      ${ruleId ? sql`WHERE rule_id = ${ruleId}` : sql``}
      ORDER BY last_wrong DESC`,
  );
}

export interface Attempt {
  score: number;
  total: number;
  created_at: string;
}

export async function grammarAttempts(ruleId: string, limit = 5): Promise<Attempt[]> {
  const sql = await getDb();
  return plain<Attempt>(
    await sql`SELECT score, total, created_at FROM grammar_results WHERE rule_id = ${ruleId} ORDER BY id DESC LIMIT ${limit}`,
  );
}

/** Mastered = best test score of at least this many percent. */
export const MASTERY_PERCENT = 80;
