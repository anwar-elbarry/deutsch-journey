"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth";
import { GRAMMAR_BY_ID, questionKey } from "@/lib/content/grammar";
import { getDb } from "@/lib/db";

export interface GrammarAnswer {
  ruleId: string;
  questionId: string;
  correct: boolean;
  given: string;
}

/**
 * Saves answers: a wrong answer goes to the mistakes list (or counts again), a right one removes it.
 * With `testOf`, the answers are a full test of that rule and the score is stored too.
 */
export async function saveGrammarAnswers(answers: GrammarAnswer[], testOf?: string) {
  await requireAuth();
  if (!Array.isArray(answers)) return;
  // Only questions that exist in the content are accepted.
  const valid = answers
    .slice(0, 200)
    .filter((a) => a && GRAMMAR_BY_ID.get(a.ruleId)?.questions.some((q) => q.id === a.questionId))
    .map((a) => ({ ...a, correct: a.correct === true, given: String(a.given ?? "").slice(0, 300) }));
  if (!valid.length) return;
  const sql = await getDb();
  await sql.begin(async (tx) => {
    for (const a of valid) {
      const key = questionKey(a.ruleId, a.questionId);
      if (a.correct) {
        await tx`DELETE FROM grammar_mistakes WHERE question_key = ${key}`;
      } else {
        await tx`
          INSERT INTO grammar_mistakes (question_key, rule_id, given) VALUES (${key}, ${a.ruleId}, ${a.given})
          ON CONFLICT (question_key) DO UPDATE
          SET given = excluded.given, wrong_count = grammar_mistakes.wrong_count + 1,
              last_wrong = to_char(now() at time zone 'UTC', 'YYYY-MM-DD HH24:MI:SS')`;
      }
    }
    const rule = testOf ? GRAMMAR_BY_ID.get(testOf) : undefined;
    if (rule) {
      const ofRule = valid.filter((a) => a.ruleId === rule.id);
      if (ofRule.length) {
        await tx`
          INSERT INTO grammar_results (rule_id, score, total)
          VALUES (${rule.id}, ${ofRule.filter((a) => a.correct).length}, ${ofRule.length})`;
      }
    }
  });
  revalidatePath("/grammatik", "layout");
}

export async function clearGrammarMistake(key: string) {
  await requireAuth();
  const sql = await getDb();
  await sql`DELETE FROM grammar_mistakes WHERE question_key = ${String(key).slice(0, 100)}`;
  revalidatePath("/grammatik", "layout");
}
