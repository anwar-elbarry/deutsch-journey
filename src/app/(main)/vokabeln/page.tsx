import { requirePage } from "@/lib/auth";
import { formatDate, today } from "@/lib/dates";
import { getT } from "@/lib/lang";
import { dueCards, getVocabList, vocabStats } from "@/lib/learning";
import VocabReview from "@/components/VocabReview";
import { AddWordForm, DeleteWordButton } from "@/components/VocabForms";

const LIST_LIMIT = 300;

export default async function VocabPage() {
  await requirePage();
  const { t, lang } = getT();
  const stats = vocabStats();
  const cards = dueCards();
  const words = getVocabList();
  const d0 = today();

  const tiles: [string, number][] = [
    [t("vocab.due"), stats.due],
    [t("vocab.new"), stats.fresh],
    [t("vocab.learned"), stats.learned],
    [t("vocab.total"), stats.total],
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
        <VocabReview cards={cards} />
        <div className="card">
          <h2>{t("vocab.addTitle")}</h2>
          <AddWordForm />
          <p className="small muted mt">
            {t("vocab.reviewedToday")}: {stats.reviewedToday}
          </p>
        </div>
      </div>

      <div className="card mt">
        <div className="row between">
          <h2>{t("vocab.list", { n: words.length })}</h2>
          <a className="btn" href="/api/vocab" download>
            {t("write.download")}
          </a>
        </div>
        {words.length === 0 ? (
          <p className="small muted">{t("vocab.empty")}</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{t("vocab.german")}</th>
                <th>{t("vocab.meaning")}</th>
                <th>{t("vocab.next")}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {words.slice(0, LIST_LIMIT).map((w) => (
                <tr key={w.id}>
                  <td lang="de">
                    <strong>{w.german}</strong>
                  </td>
                  <td>{w.meaning}</td>
                  <td className="small">
                    {w.due_date === null ? (
                      <span className="badge gold">{t("vocab.statusNew")}</span>
                    ) : w.due_date <= d0 ? (
                      <span className="badge bad">{t("vocab.due")}</span>
                    ) : (
                      <span className="muted">{formatDate(w.due_date, lang)}</span>
                    )}
                  </td>
                  <td style={{ width: 30 }}>
                    <DeleteWordButton id={w.id} word={w.german} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
