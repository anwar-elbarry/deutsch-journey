import Link from "next/link";
import { requirePage } from "@/lib/auth";
import { GRAMMAR } from "@/lib/content/grammar";
import { grammarMistakes, grammarProgress, MASTERY_PERCENT } from "@/lib/grammar";
import { getT } from "@/lib/lang";
import GrammarIndex, { type RuleCard } from "@/components/GrammarIndex";

export default async function GrammarPage() {
  await requirePage();
  const { t } = await getT();
  const [progress, mistakes] = await Promise.all([grammarProgress(), grammarMistakes()]);
  const cards: RuleCard[] = GRAMMAR.map((r) => ({
    id: r.id,
    title: r.title,
    titleEn: r.titleEn,
    level: r.level,
    topic: r.topic,
    best: progress[r.id]?.best,
    mistakes: mistakes.filter((m) => m.rule_id === r.id).length,
  }));
  const mastered = cards.filter((c) => (c.best ?? 0) >= MASTERY_PERCENT).length;

  return (
    <>
      <div className="page-head">
        <h1>{t("nav.grammar")}</h1>
        <p>{t("gram.subtitle")}</p>
        <p className="small muted">{t("gram.rules", { done: mastered, total: cards.length })}</p>
      </div>

      <div className="card" style={{ marginBottom: 28 }}>
        <div className="row between">
          <h2>{t("gram.mistakesTitle")}</h2>
          {mistakes.length > 0 && (
            <Link href="/grammatik/fehler" className="btn primary">
              {t("gram.redo", { n: mistakes.length })}
            </Link>
          )}
        </div>
        <p className="small muted">{mistakes.length > 0 ? t("gram.mistakesText") : t("gram.mistakesEmpty")}</p>
      </div>

      <GrammarIndex rules={cards} />
    </>
  );
}
