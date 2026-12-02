import Link from "next/link";
import { requirePage } from "@/lib/auth";
import { hasApiKey, MISTAKE_CATEGORIES } from "@/lib/ai";
import { mistakeLabel } from "@/lib/i18n";
import { dayOf, formatDate } from "@/lib/dates";
import { getT } from "@/lib/lang";
import { getDrill, getDrills, isCorrect } from "@/lib/learning";
import { mistakeStats } from "@/lib/queries";
import { submitDrill } from "@/app/learning-actions";
import { AcceptDrillAnswerButton, DeleteDrillButton, DrillExplainLoader, GenerateDrillForm } from "@/components/DrillForms";

function Sentence({ text, children }: { text: string; children: React.ReactNode }) {
  const [before, ...rest] = text.split("___");
  return (
    <span lang="de">
      {before}
      {children}
      {rest.join("___")}
    </span>
  );
}

export default async function DrillsPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  await requirePage();
  const { t, lang } = await getT();
  const { id } = await searchParams;
  const drill = id ? await getDrill(Number(id)) : undefined;
  const drills = await getDrills(15);
  const hasKey = await hasApiKey();
  const counts = new Map((await mistakeStats(30)).map((s) => [s.category, s.n]));
  const categories = MISTAKE_CATEGORIES.filter((c) => c !== "Sonstiges")
    .map((c) => ({ value: c as string, label: mistakeLabel(lang, c), count: counts.get(c) ?? 0 }))
    .sort((a, b) => b.count - a.count);

  return (
    <>
      <div className="page-head">
        <h1>{t("nav.drills")}</h1>
        <p>{t("drill.subtitle")}</p>
      </div>

      {!hasKey && (
        <div className="error-box" style={{ marginBottom: 16 }}>
          {t("write.noKey")} <Link href="/einstellungen">{t("nav.settings")}</Link> {t("drill.noKeyEnd")}
        </div>
      )}

      <div className="grid grid-2">
        <div className="stack">
          <div className="card">
            <h2>{t("drill.new")}</h2>
            <GenerateDrillForm categories={categories} defaultCategory={categories[0]?.value} />
          </div>

          {drill && (
            <div className="card">
              <div className="row between">
                <h2 lang="de">{drill.title}</h2>
                <span className="row">
                  <span className="badge">{mistakeLabel(lang, drill.category)}</span>
                  <DeleteDrillButton id={drill.id} />
                </span>
              </div>
              {drill.rule && (
                <div className="diff-box small" style={{ marginBottom: 12 }}>
                  <strong>{t("drill.rule")}:</strong> {drill.rule}
                </div>
              )}

              {drill.completed_at === null ? (
                <form action={submitDrill} className="stack">
                  <input type="hidden" name="drill_id" value={drill.id} />
                  <ol className="drill-list">
                    {drill.items.map((item, i) => (
                      <li key={i}>
                        <Sentence text={item.sentence}>
                          <input
                            className="gap"
                            name={`answer_${i}`}
                            lang="de"
                            autoComplete="off"
                            autoCapitalize="off"
                            spellCheck={false}
                            aria-label={`${i + 1}`}
                          />
                        </Sentence>
                        {item.hint && <span className="small muted"> {item.hint}</span>}
                      </li>
                    ))}
                  </ol>
                  <div className="row between">
                    <span className="small muted">{t("drill.caps")}</span>
                    <button className="primary">{t("drill.check")}</button>
                  </div>
                </form>
              ) : (
                <>
                  <div className={drill.score === drill.total ? "ok-box" : "diff-box"}>
                    <strong>{t("drill.result", { score: drill.score ?? 0, total: drill.total })}</strong>
                  </div>
                  {hasKey &&
                    drill.feedback === null &&
                    drill.items.some((item, i) => (drill.answers?.[i] ?? "").trim() && !isCorrect(item, drill.answers?.[i] ?? "", drill.category)) && (
                      <DrillExplainLoader id={drill.id} />
                    )}
                  <ol className="drill-list">
                    {drill.items.map((item, i) => {
                      const given = drill.answers?.[i] ?? "";
                      const ok = isCorrect(item, given, drill.category);
                      return (
                        <li key={i}>
                          <Sentence text={item.sentence}>
                            <span className={ok ? "right" : "wrong"}>{given || t("drill.noAnswer")}</span>
                          </Sentence>{" "}
                          {ok ? "✓" : "✗"}
                          {!ok && (
                            <div>
                              {t("drill.correctAnswer")} <span className="right">{item.answer}</span>
                            </div>
                          )}
                          <div className="small muted">{item.explanation}</div>
                          {!ok && drill.feedback?.[i] && (
                            <div className="explain-box mt">
                              <strong className="small">💡 {t("gram.whyYours", { answer: given })}</strong>
                              <p className="small">{drill.feedback[i].explanation}</p>
                              {drill.feedback[i].tip && <p className="small muted">👉 {drill.feedback[i].tip}</p>}
                              {drill.feedback[i].also_correct && (
                                <div className="row small mt">
                                  <span className="ok-text">{t("gram.alsoCorrect")}</span>
                                  <AcceptDrillAnswerButton id={drill.id} index={i} />
                                </div>
                              )}
                            </div>
                          )}
                          {ok && drill.feedback?.[i]?.accepted && <div className="small ok-text">{t("drill.accepted")}</div>}
                        </li>
                      );
                    })}
                  </ol>
                  <GenerateDrillForm fixedCategory={drill.category} />
                </>
              )}
            </div>
          )}
        </div>

        <div className="card">
          <h2>{t("drill.history")}</h2>
          {drills.length === 0 ? (
            <p className="small muted">{t("drill.none")}</p>
          ) : (
            drills.map((d) => (
              <Link
                key={d.id}
                href={`/uebungen?id=${d.id}`}
                className="row between small"
                style={{ padding: "6px 0", textDecoration: "none", fontWeight: drill?.id === d.id ? 700 : 400 }}
              >
                <span>
                  {d.title} <span className="badge">{mistakeLabel(lang, d.category)}</span>
                </span>
                <span className="muted">
                  {formatDate(dayOf(d.created_at), lang)} ·{" "}
                  {d.completed_at ? `${d.score}/${d.total}` : <span className="badge warn">{t("drill.open")}</span>}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </>
  );
}
