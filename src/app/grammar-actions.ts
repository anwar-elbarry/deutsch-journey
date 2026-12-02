"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth";
import { GRAMMAR_BY_ID, questionKey, questionText } from "@/lib/content/grammar";
import { AiError, hasApiKey } from "@/lib/ai";
import { explainGrammarAnswer, type GrammarFeedback } from "@/lib/ai-learning";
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

export type GrammarExplainResult = { feedback: GrammarFeedback } | { error: string };

/** Why a grammar answer was wrong (AI), saved per question and answer so the same mistake needs no new AI call. */
export async function explainGrammar(ruleId: string, questionId: string, given: string): Promise<GrammarExplainResult> {
  await requireAuth();
  const rule = GRAMMAR_BY_ID.get(ruleId);
  const q = rule?.questions.find((x) => x.id === questionId);
  const answer = String(given ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
  if (!rule || !q || !answer) return { error: "invalid" };
  if (!(await hasApiKey())) return { error: "No API key set." };
  const key = `${questionKey(rule.id, q.id)}:${answer.toLowerCase()}`;
  const sql = await getDb();
  const [cached] = await sql<{ payload: string }[]>`SELECT payload FROM grammar_feedback WHERE cache_key = ${key}`;
  if (cached) return { feedback: JSON.parse(cached.payload) as GrammarFeedback };
  try {
    const feedback = await explainGrammarAnswer({
      rule: `${rule.title} (${rule.titleEn})`,
      ruleSummary: rule.summary,
      question: q.type === "choice" ? `${q.q} Options: ${q.options.join(" / ")}` : questionText(q),
      expected: q.type === "choice" ? [q.answer] : q.answers.map((a) => (q.type === "order" && q.prefix ? `${q.prefix} ${a}` : a)),
      given: q.type === "order" && q.prefix ? `${q.prefix} ${answer}` : answer,
      why: q.why,
    });
    await sql`
      INSERT INTO grammar_feedback (cache_key, rule_id, payload) VALUES (${key}, ${rule.id}, ${JSON.stringify(feedback)})
      ON CONFLICT (cache_key) DO NOTHING`;
    return { feedback };
  } catch (error) {
    return { error: error instanceof AiError ? error.message : "The explanation could not be loaded." };
  }
}
