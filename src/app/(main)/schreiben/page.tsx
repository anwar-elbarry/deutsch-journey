import Link from "next/link";
import { requirePage } from "@/lib/auth";
import { hasApiKey } from "@/lib/ai";
import { dayOf, daysBetween, formatDate, today } from "@/lib/dates";
import { mistakeLabel } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { getSettings, getWriting, getWritings, mistakeStats, mistakesFor, vocabCount } from "@/lib/queries";
import { wordsToPractise } from "@/lib/vocab";
import WritingForm from "@/components/WritingForm";

// Writing prompts stay in German in both interface languages: they are part of the exercise.
const TOPICS = [
  "Stell dich vor: Name, Alter, Stadt, Familie.",
  "Was machst du an einem normalen Tag?",
  "Warum lernst du Deutsch?",
  "Beschreib deine Wohnung oder dein Zimmer.",
  "Was hast du am Wochenende gemacht? (Perfekt)",
  "Dein Lieblingsessen: Wie kocht man es?",
  "Schreib eine E-Mail an einen Freund: Einladung zum Geburtstag.",
  "Was ist dein Traumberuf und warum?",
  "Warum möchtest du Elektroniker werden?",
  "Beschreib deine Stadt in Marokko.",
  "Schreib eine kurze Bewerbung für ein Praktikum.",
  "Vor- und Nachteile von Social Media.",
  "Was planst du für das nächste Jahr? (Futur)",
  "Erzähl von einer Reise, die du gemacht hast.",
];

const LANGUAGE_DE: Record<string, string> = { English: "Englisch", French: "Französisch", Arabic: "Arabisch", German: "Deutsch" };

export default async function WritingPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  await requirePage();
  const { t, lang } = await getT();
  const { id } = await searchParams;
  const settings = await getSettings();
  const writings = await getWritings(15);
  const selected = id ? await getWriting(Number(id)) : undefined;
  const mistakes = selected ? await mistakesFor(selected.id) : [];
  const stats = await mistakeStats(30);
  const hasKey = await hasApiKey();
  const wordCount = await vocabCount();
  const practise = await wordsToPractise(15);
  const statMax = Math.max(1, ...stats.map((s) => s.n));
  // A new topic every day (in the app's time zone), going through the whole list.
  const topic = TOPICS[daysBetween("2026-01-01", today()) % TOPICS.length];
  const explanationLanguage = settings.explanation_language || "English";
  const languageName = lang === "de" ? (LANGUAGE_DE[explanationLanguage] ?? explanationLanguage) : explanationLanguage;

  return (
    <>
      <div className="page-head">
        <h1>{t("nav.writing")}</h1>
        <p>{t("write.subtitle", { language: languageName })}</p>
      </div>

      {!hasKey && (
        <div className="error-box" style={{ marginBottom: 16 }}>
          {t("write.noKey")} <Link href="/einstellungen">{t("nav.settings")}</Link> {t("write.noKeyEnd")}
        </div>
      )}

      <div className="grid grid-2">
        <div className="stack">
          <div className="card">
            <h2>{t("write.newText")}</h2>
            <WritingForm suggestedTopic={topic} topics={TOPICS} words={practise} />
          </div>

          {selected && (
            <div className="card">
              <div className="row between">
                <h2>{t("write.correction")}</h2>
                <span className="badge gold">≈ {selected.cefr}</span>
              </div>
              <p>{selected.summary}</p>
              {selected.topic && (
                <p className="small muted" lang="de" style={{ whiteSpace: "pre-line" }}>
                  {t("write.topicLabel", { topic: selected.topic })}
                </p>
              )}
              <h3 className="mt">{t("write.yourText")}</h3>
              <div className="diff-box">{selected.original}</div>
              <h3 className="mt">{t("write.corrected")}</h3>
              <div className="diff-box">{selected.corrected}</div>
              {selected.better_version && selected.better_version !== selected.corrected && (
                <>
                  <h3 className="mt">{t("write.natural")}</h3>
                  <div className="diff-box">{selected.better_version}</div>
                </>
              )}
              <h3 className="mt">{t("write.mistakes", { n: mistakes.length })}</h3>
              {mistakes.length === 0 ? (
                <p className="small">{t("write.noMistakes")}</p>
              ) : (
                mistakes.map((m) => (
                  <div key={m.id} className="mistake">
                    <div className="row">
                      <span className="wrong">{m.original}</span> → <span className="right">{m.correction}</span>
                      <span className="badge">{mistakeLabel(lang, m.category)}</span>
                    </div>
                    <div className="small muted">{m.explanation}</div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="stack">
          <div className="card">
            <h2>{t("write.topMistakes")}</h2>
            {stats.length === 0 ? (
              <p className="small muted">{t("write.topMistakesEmpty")}</p>
            ) : (
              <div className="stack">
                {stats.map((s) => (
                  <div key={s.category}>
                    <div className="row between small">
                      <span>{mistakeLabel(lang, s.category)}</span>
                      <span className="muted">{s.n}</span>
                    </div>
                    <div className="bar">
                      <span style={{ width: `${(s.n / statMax) * 100}%` }} />
                    </div>
                  </div>
                ))}
                <p className="small muted">{t("write.topMistakesTip")}</p>
              </div>
            )}
          </div>

          <div className="card">
            <div className="row between">
              <h2>{t("write.vocab")}</h2>
              <span className="muted small">{t("write.words", { n: wordCount })}</span>
            </div>
            <p className="small muted">{t("write.vocabHint")}</p>
            <a className="btn" href="/api/vocab" download>
              {t("write.download")}
            </a>
          </div>

          <div className="card">
            <h2>{t("write.history")}</h2>
            {writings.length === 0 ? (
              <p className="small muted">{t("write.noTexts")}</p>
            ) : (
              writings.map((w) => (
                <Link
                  key={w.id}
                  href={`/schreiben?id=${w.id}`}
                  className="row between small"
                  style={{ padding: "6px 0", textDecoration: "none", fontWeight: selected?.id === w.id ? 700 : 400 }}
                >
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "70%" }}>
                    {w.original.slice(0, 60)}
                  </span>
                  <span className="muted">
                    {formatDate(dayOf(w.created_at), lang)} · {w.cefr}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
