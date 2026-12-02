import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePage } from "@/lib/auth";
import { GRAMMAR_BY_ID } from "@/lib/content/grammar";
import { grammarAttempts, grammarMistakes, grammarProgress } from "@/lib/grammar";
import { getT } from "@/lib/lang";
import { hasApiKey } from "@/lib/ai";
import RuleTabs from "@/components/RuleTabs";

export default async function GrammarRulePage({ params }: { params: Promise<{ rule: string }> }) {
  await requirePage();
  const { t } = await getT();
  const { rule: id } = await params;
  const rule = GRAMMAR_BY_ID.get(id);
  if (!rule) notFound();
  const [progress, attempts, mistakes, canExplain] = await Promise.all([
    grammarProgress(),
    grammarAttempts(rule.id),
    grammarMistakes(rule.id),
    hasApiKey(),
  ]);

  return (
    <>
      <div className="page-head">
        <p className="small">
          <Link href="/grammatik">{t("gram.back")}</Link>
        </p>
        <h1 lang="de">{rule.title}</h1>
        <p>
          <span className="badge gold">{rule.level}</span> {rule.titleEn}
        </p>
      </div>
      <RuleTabs rule={rule} best={progress[rule.id]?.best} attempts={attempts} mistakes={mistakes} canExplain={canExplain} />
    </>
  );
}
