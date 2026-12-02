import Link from "next/link";
import { requirePage } from "@/lib/auth";
import { GRAMMAR_BY_ID } from "@/lib/content/grammar";
import { grammarMistakes } from "@/lib/grammar";
import { getT } from "@/lib/lang";
import { hasApiKey } from "@/lib/ai";
import GrammarQuiz, { type QuizItem } from "@/components/GrammarQuiz";

/** All saved grammar mistakes as one quiz. A right answer removes the mistake. */
export default async function GrammarMistakesPage() {
  await requirePage();
  const { t } = await getT();
  const [mistakes, canExplain] = await Promise.all([grammarMistakes(), hasApiKey()]);
  const items: QuizItem[] = mistakes.flatMap((m) => {
    const rule = GRAMMAR_BY_ID.get(m.rule_id);
    const q = rule?.questions.find((x) => `${rule.id}:${x.id}` === m.question_key);
    return rule && q ? [{ ruleId: rule.id, ruleTitle: rule.title, q }] : [];
  });

  return (
    <>
      <div className="page-head">
        <p className="small">
          <Link href="/grammatik">{t("gram.back")}</Link>
        </p>
        <h1>{t("gram.mistakesTitle")}</h1>
        <p>{items.length > 0 ? t("gram.mistakesText") : t("gram.mistakesEmpty")}</p>
      </div>
      <div className="card">
        <GrammarQuiz items={items} startLabel={t("gram.startMistakes", { n: items.length })} showRule canExplain={canExplain} />
      </div>
    </>
  );
}
