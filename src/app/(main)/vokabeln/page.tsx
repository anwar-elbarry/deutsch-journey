import { requirePage } from "@/lib/auth";
import { hasApiKey } from "@/lib/ai";
import { today } from "@/lib/dates";
import { getT } from "@/lib/lang";
import { getSettings, num } from "@/lib/queries";
import { dueCards, getWords, NEW_CARDS_PER_DAY, practiceCards, vocabStats } from "@/lib/vocab";
import VocabCreate from "@/components/VocabCreate";
import VocabReview from "@/components/VocabReview";
import WordList from "@/components/WordList";

export default async function VocabPage() {
  await requirePage();
  const { t } = await getT();
  const settings = await getSettings();
  const [stats, cards, words, practice, hasKey] = await Promise.all([
    vocabStats(),
    dueCards(num(settings, "new_cards_per_day", NEW_CARDS_PER_DAY)),
    getWords(),
    practiceCards(),
    hasApiKey(),
  ]);

  const tiles: [string, number][] = [
    [t("vocab.due"), stats.due],
    [t("vocab.new"), stats.fresh],
    [t("vocab.learned"), stats.learned],
    [t("vocab.words"), stats.words],
  ];

  return (
    <>
      <div className="page-head">
        <h1>{t("nav.vocab")}</h1>
        <p>{t("vocab.subtitle")}</p>
      </div>

      <div className="grid grid-4">
        {tiles.map(([label, value]) => (
          <div className="card" key={label}>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-2 mt">
        <VocabReview cards={cards} practice={practice} canExplain={hasKey} />
        <VocabCreate hasKey={hasKey} />
      </div>

      <div className="card mt">
        <div className="row between" style={{ marginBottom: 8 }}>
          <h2>{t("vocab.list", { n: words.length })}</h2>
          <span className="row small muted">
            {t("vocab.reviewedToday")}: {stats.reviewedToday}
            <a className="btn" href="/api/vocab" download>
              {t("write.download")}
            </a>
          </span>
        </div>
        <WordList words={words} today={today()} />
      </div>
    </>
  );
}
