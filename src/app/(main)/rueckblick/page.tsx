import Link from "next/link";
import { requirePage } from "@/lib/auth";
import { hasApiKey } from "@/lib/ai";
import { formatDate, formatMinutes } from "@/lib/dates";
import { mistakeLabel, studyLabel, taskCategoryLabel } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { getReview, getReviews, weekStats } from "@/lib/learning";
import { getSettings } from "@/lib/queries";
import { STUDY_CATEGORIES } from "@/lib/seed";
import { AddActionButton, DeleteReviewButton, GenerateReviewForm } from "@/components/ReviewForms";

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  await requirePage();
  const { t, lang } = await getT();
  const { id } = await searchParams;
  const stats = await weekStats(await getSettings());
  const hasKey = await hasApiKey();
  const reviews = await getReviews(12);
  const review = id ? await getReview(Number(id)) : reviews[0];
  const pct = stats.targetMinutes ? Math.round((stats.germanMinutes / stats.targetMinutes) * 100) : 0;
  const catLabel = (k: string) => studyLabel(lang, k, STUDY_CATEGORIES.find((c) => c.key === k)?.label ?? k);
  const catMax = Math.max(1, ...stats.byCategory.map((c) => c.minutes));
  const mistakeMax = Math.max(1, ...stats.mistakes.map((m) => m.n));
  const range = (from: string, to: string) => ({ from: formatDate(from, lang), to: formatDate(to, lang) });

  const tiles: { label: string; value: string | number; sub?: string }[] = [
    {
      label: t("review.daysStudied"),
      value: stats.daysStudied,
      sub: t("review.daysSub", { n: stats.streak }),
    },
    {
      label: t("review.lessons"),
      value: stats.lessons,
      sub: t("review.lessonsSub", { done: stats.nicosDone, total: stats.nicosTotal }),
    },
    {
      label: t("review.tasks"),
      value: stats.tasksDone.length,
      sub: stats.tasksOverdue.length ? t("review.overdue", { n: stats.tasksOverdue.length }) : undefined,
    },
    { label: t("review.writing"), value: stats.writings },
    { label: t("review.vocab"), value: stats.vocabReviews, sub: t("review.vocabSub", { n: stats.vocabDue }) },
    {
      label: t("review.drills"),
      value: stats.drillsDone,
      sub: stats.drillAverage === null ? undefined : t("review.drillAvg", { pct: stats.drillAverage }),
    },
  ];

  return (
    <>
      <div className="page-head">
        <h1>{t("nav.review")}</h1>
        <p>{t("review.subtitle")}</p>
      </div>

      <div className="card">
        <h2>{t("review.week", range(stats.from, stats.to))}</h2>
        <div className="stat-label">{t("review.german")}</div>
        <div className="stat-value">
          {formatMinutes(stats.germanMinutes)}{" "}
          <span className="muted small">
            {t("review.ofTarget", { pct, target: formatMinutes(stats.targetMinutes) })} ·{" "}
            {t("review.vsLast", { minutes: formatMinutes(stats.previousGermanMinutes) })}
          </span>
        </div>
        <div className={`bar ${pct >= 100 ? "ok" : ""} mt`}>
          <span style={{ width: `${Math.min(100, pct)}%` }} />
        </div>
      </div>

      <div className="grid grid-3 mt">
        {tiles.map((tile) => (
          <div className="card" key={tile.label}>
            <div className="stat-label">{tile.label}</div>
            <div className="stat-value">{tile.value}</div>
            {tile.sub && <div className="stat-sub">{tile.sub}</div>}
          </div>
        ))}
      </div>

      <div className="grid grid-2 mt">
        <div className="card">
          <h2>{t("review.byCategory")}</h2>
          {stats.byCategory.length === 0 ? (
            <p className="small muted">{t("review.noTime")}</p>
          ) : (
            <div className="stack">
              {stats.byCategory.map((c) => (
                <div key={c.category}>
                  <div className="row between small">
                    <span>{catLabel(c.category)}</span>
                    <span className="muted">{formatMinutes(c.minutes)}</span>
                  </div>
                  <div className="bar gold">
                    <span style={{ width: `${(c.minutes / catMax) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card">
          <h2>{t("review.topMistakes")}</h2>
          {stats.mistakes.length === 0 ? (
            <p className="small muted">{t("review.noMistakes")}</p>
          ) : (
            <div className="stack">
              {stats.mistakes.map((m) => (
                <div key={m.category}>
                  <div className="row between small">
                    <span>{mistakeLabel(lang, m.category)}</span>
                    <span className="muted">{m.n}</span>
                  </div>
                  <div className="bar">
                    <span style={{ width: `${(m.n / mistakeMax) * 100}%` }} />
                  </div>
                </div>
              ))}
              <p className="small">
                <Link href="/uebungen">{t("nav.drills")} →</Link>
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-2 mt">
        <div className="card">
          <h2>{t("review.coach")}</h2>
          <p className="small muted">{t("review.coachHint")}</p>
          {hasKey ? (
            <GenerateReviewForm />
          ) : (
            <div className="error-box small">
              {t("write.noKey")} <Link href="/einstellungen">{t("nav.settings")}</Link> {t("write.noKeyEnd")}
            </div>
          )}

          {review && (
            <div className="mt">
              <div className="row between">
                <h3>{t("review.title", range(review.week_start, review.week_end))}</h3>
                <DeleteReviewButton id={review.id} />
              </div>
              <p>{review.summary}</p>
              {review.wentWell.length > 0 && (
                <>
                  <h3 className="mt">{t("review.wentWell")}</h3>
                  <ul className="plain-list">
                    {review.wentWell.map((x, i) => (
                      <li key={i}>✓ {x}</li>
                    ))}
                  </ul>
                </>
              )}
              {review.improve.length > 0 && (
                <>
                  <h3 className="mt">{t("review.improve")}</h3>
                  <ul className="plain-list">
                    {review.improve.map((x, i) => (
                      <li key={i}>→ {x}</li>
                    ))}
                  </ul>
                </>
              )}
              <h3 className="mt">{t("review.actions")}</h3>
              {review.actions.map((a, i) => (
                <div key={i} className="mistake">
                  <div className="row between" style={{ flexWrap: "nowrap", alignItems: "flex-start" }}>
                    <strong style={{ flex: 1 }}>{a.title}</strong>
                    <AddActionButton reviewId={review.id} index={i} added={Boolean(a.added)} />
                  </div>
                  <div className="small muted">
                    <span className="badge">{taskCategoryLabel(lang, a.category)}</span> {a.reason}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2>{t("review.history")}</h2>
          {reviews.length === 0 ? (
            <p className="small muted">—</p>
          ) : (
            reviews.map((r) => (
              <Link
                key={r.id}
                href={`/rueckblick?id=${r.id}`}
                className="row between small"
                style={{ padding: "6px 0", textDecoration: "none", fontWeight: review?.id === r.id ? 700 : 400 }}
              >
                <span>{t("review.title", range(r.week_start, r.week_end))}</span>
                <span className="muted">{formatMinutes(r.stats.germanMinutes)}</span>
              </Link>
            ))
          )}
        </div>
      </div>
    </>
  );
}
