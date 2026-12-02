import Link from "next/link";
import { requirePage } from "@/lib/auth";
import type { MessageKey } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { getSettings, num } from "@/lib/queries";
import { dueCards, NEW_CARDS_PER_DAY } from "@/lib/vocab";
import { LEARN_LINKS } from "@/lib/learn-links";

const HINTS: Record<string, MessageKey> = {
  "/vokabeln": "learn.vocabHint",
  "/grammatik": "learn.grammarHint",
  "/schreiben": "learn.writingHint",
  "/uebungen": "learn.drillsHint",
  "/basics": "learn.basicsHint",
  "/gegenteile": "learn.oppositesHint",
};

/** All learning tools in one place. */
export default async function LearnPage() {
  await requirePage();
  const { t } = await getT();
  const cards = await dueCards(num(await getSettings(), "new_cards_per_day", NEW_CARDS_PER_DAY));
  const vocabDue = cards.both.length;

  return (
    <>
      <div className="page-head">
        <h1>{t("nav.learn")}</h1>
        <p>{t("learn.subtitle")}</p>
      </div>
      <div className="grid grid-3">
        {LEARN_LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="card learn-card">
            <div className="learn-icon" aria-hidden>
              {l.icon}
            </div>
            <h2>{t(l.key)}</h2>
            <p className="small muted">{t(HINTS[l.href])}</p>
            {l.href === "/vokabeln" && vocabDue > 0 && <span className="badge gold">{t("home.vocabLink", { n: vocabDue })}</span>}
          </Link>
        ))}
      </div>
    </>
  );
}
