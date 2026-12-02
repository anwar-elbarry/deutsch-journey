import Link from "next/link";
import { requirePage } from "@/lib/auth";
import { addDays, daysBetween, formatDate, formatMinutes, today, weekday } from "@/lib/dates";
import { studyLabel, type Lang, type T } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { phaseName, taskTitle } from "@/lib/plan-text";
import { daysSinceLastReview } from "@/lib/learning";
import { dueCards, NEW_CARDS_PER_DAY } from "@/lib/vocab";
import {
  currentPhase,
  blocksForDate,
  blockMinutes,
  getPhases,
  getSettings,
  minutesByCategory,
  minutesByDay,
  nextCheckpoint,
  nicosStats,
  lessonsByDay,
  num,
  openTasksDueSoon,
  streak,
  totalGermanMinutes,
} from "@/lib/queries";
import { STUDY_CATEGORIES } from "@/lib/seed";
import LessonButtons from "@/components/LessonButtons";
import LessonHistory from "@/components/LessonHistory";

function Countdown({ label, date, t, lang }: { label: string; date: string; t: T; lang: Lang }) {
  const days = daysBetween(today(), date);
  const formatted = formatDate(date, lang);
  return (
    <div className="card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{days >= 0 ? days : "✓"}</div>
      <div className="stat-sub">
        {days >= 0 ? t("dash.daysUntil", { n: days, date: formatted }) : t("dash.since", { date: formatted })}
      </div>
    </div>
  );
}

/** "Mon 23 Nov" / "Mo., 23. Nov.": short, without the year. */
function shortDay(date: string, lang: "de" | "en"): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(lang === "de" ? "de-DE" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export default async function Dashboard() {
  await requirePage();
  const { t, lang } = await getT();
  const settings = await getSettings();
  const d0 = today();
  const goal = num(settings, "daily_goal_minutes", 300);
  const streakMin = num(settings, "streak_min_minutes", 60);

  const weekStart = addDays(d0, -6);
  // Independent queries run at the same time: each one is a round trip to the database.
  const [week, weekCats, nicos, phases, checkpoint, dueSoon, blocks, logged, s, totalMinutes, cards, sinceReview, lessonDays] =
    await Promise.all([
      minutesByDay(weekStart, d0, true),
      minutesByCategory(weekStart, d0, true),
      nicosStats(settings),
      getPhases(),
      nextCheckpoint(),
      openTasksDueSoon(14),
      blocksForDate(d0),
      blockMinutes(d0),
      streak(streakMin),
      totalGermanMinutes(),
      dueCards(num(settings, "new_cards_per_day", NEW_CARDS_PER_DAY)),
      daysSinceLastReview(),
      lessonsByDay(14),
    ]);
  const todayMin = week.get(d0) ?? 0;
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekMax = Math.max(goal, ...weekDays.map((d) => week.get(d) ?? 0));
  const weekTotal = weekDays.reduce((sum, d) => sum + (week.get(d) ?? 0), 0);
  const phase = currentPhase(phases);
  const checks = blocks.filter((b) => (logged.get(b.id) ?? 0) > 0);
  const totalHours = totalMinutes / 60;
  // What today's vocabulary session really offers (due reviews + today's new words), as on /vokabeln.
  const vocabDue = cards.both.length;
  // Suggest the weekly review once there is something to review and the last one is a week old.
  const reviewDue = sinceReview === null ? totalMinutes >= 300 : sinceReview >= 7;
  const catLabel = (k: string) => studyLabel(lang, k, STUDY_CATEGORIES.find((c) => c.key === k)?.label ?? k);

  const decimal = (x: number) =>
    x.toLocaleString(lang === "de" ? "de-DE" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const paceBadge =
    nicos.daysAheadOfTarget === null && nicos.started && nicos.done < nicos.total ? (
      <span className="badge bad">{t("dash.noProgress")}</span>
    ) : nicos.daysAheadOfTarget === null ? (
      <span className="badge">{t("dash.noData")}</span>
    ) : nicos.daysAheadOfTarget >= 0 ? (
      <span className="badge ok">{t("dash.ahead", { n: nicos.daysAheadOfTarget })}</span>
    ) : (
      <span className="badge bad">{t("dash.behind", { n: -nicos.daysAheadOfTarget })}</span>
    );

  return (
    <>
      <div className="page-head">
        <h1>{t("dash.hello")}</h1>
        <p>
          {weekday(d0, lang)}, {formatDate(d0, lang)} · {phase ? phaseName(lang, phase.name) : t("dash.plan")}
        </p>
      </div>

      <div className="grid grid-4">
        <Countdown label={t("dash.b1")} date={settings.b1_exam_date} t={t} lang={lang} />
        <Countdown label={t("dash.b2")} date={settings.b2_exam_date} t={t} lang={lang} />
        <Countdown label={t("dash.ausbildung")} date={settings.ausbildung_start} t={t} lang={lang} />
        <div className="card">
          <div className="stat-label">{t("dash.streak")}</div>
          <div className="stat-value">{s}</div>
          <div className="stat-sub">{t("dash.streakSub", { n: s, min: streakMin, hours: totalHours.toFixed(0) })}</div>
        </div>
      </div>

      <div className="grid grid-2 mt">
        <div className="card">
          <div className="row between">
            <h2>{t("dash.today")}</h2>
            <Link href="/timer" className="btn">
              ⏱ {t("nav.timer")}
            </Link>
          </div>
          <div className="stat-value">
            {formatMinutes(todayMin)} <span className="muted small">/ {formatMinutes(goal)}</span>
          </div>
          <div className={`bar ${todayMin >= goal ? "ok" : ""} mt`}>
            <span style={{ width: `${Math.min(100, (todayMin / goal) * 100)}%` }} />
          </div>
          <p className="small muted mt">
            {t("dash.planProgress", { done: checks.length, total: blocks.length })} ·{" "}
            <Link href="/heute">{t("dash.open")}</Link>
          </p>
          {vocabDue > 0 && (
            <p className="small muted">
              {t("nav.vocab")}: {t("review.vocabSub", { n: vocabDue })} · <Link href="/vokabeln">{t("dash.open")}</Link>
            </p>
          )}
          {reviewDue && (
            <p className="small">
              <Link href="/rueckblick">{t("dash.reviewDue")}</Link>
            </p>
          )}
        </div>

        <div className="card">
          <div className="row between">
            <h2>Nicos Weg</h2>
            {paceBadge}
          </div>
          <div className="stat-value">
            {nicos.done}{" "}
            <span className="muted small">
              / {nicos.total} {t("dash.lessons")}
            </span>
          </div>
          <div className="bar gold mt">
            <span style={{ width: `${Math.min(100, (nicos.done / nicos.total) * 100)}%` }} />
          </div>
          <p className="small muted mt">
            {nicos.targetPassed
              ? t("dash.paceOnly", { pace: decimal(nicos.pacePerDay) })
              : t("dash.pace", {
                  pace: decimal(nicos.pacePerDay),
                  needed: decimal(nicos.neededPerDay),
                  date: formatDate(nicos.targetDate, lang),
                })}
            {nicos.projectedFinish && <> · {t("dash.forecast", { date: formatDate(nicos.projectedFinish, lang) })}</>}
          </p>
          <LessonButtons todayCount={nicos.todayCount} />
          <LessonHistory
            days={lessonDays.map((d) => ({ ...d, label: shortDay(d.date, lang) }))}
          />
        </div>
      </div>

      <div className="grid grid-2 mt">
        <div className="card">
          <div className="row between">
            <h2>{t("dash.last7")}</h2>
            <span className="muted small">{formatMinutes(weekTotal)}</span>
          </div>
          <div className="week">
            {weekDays.map((d) => {
              const m = week.get(d) ?? 0;
              return (
                <div className="col" key={d}>
                  <span className="val">{m ? Math.round(m) : ""}</span>
                  <div
                    className={`colbar ${m >= goal ? "goal" : ""}`}
                    style={{ height: `${(m / weekMax) * 100}%` }}
                    title={`${d}: ${formatMinutes(m)}`}
                  />
                  <span className="lbl">{weekday(d, lang)}</span>
                </div>
              );
            })}
          </div>
          {weekCats.length > 0 && (
            <div className="stack mt">
              {weekCats.map((c) => (
                <div key={c.category} className="row between small">
                  <span>{catLabel(c.category)}</span>
                  <span className="muted">{formatMinutes(c.m)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2>{t("dash.nextSteps")}</h2>
          {checkpoint && (
            <div className="stack" style={{ marginBottom: 12 }}>
              <div className="small muted">{t("dash.nextCheckpoint")}</div>
              <div className="row between">
                <strong>✅ {taskTitle(lang, checkpoint.title)}</strong>
                {checkpoint.due_date && <span className="badge gold">{formatDate(checkpoint.due_date, lang)}</span>}
              </div>
            </div>
          )}
          {phase && (
            <div style={{ marginBottom: 12 }}>
              <div className="row between small">
                <span>{phaseName(lang, phase.name)}</span>
                <span className="muted">
                  {phase.done}/{phase.total}
                </span>
              </div>
              <div className="bar ok">
                <span style={{ width: `${phase.total ? (phase.done / phase.total) * 100 : 0}%` }} />
              </div>
            </div>
          )}
          <div className="small muted">{t("dash.dueSoon")}</div>
          {dueSoon.length === 0 ? (
            <p className="small muted">{t("dash.nothingDue")}</p>
          ) : (
            dueSoon.map((task) => (
              <div key={task.id} className="row between small" style={{ padding: "4px 0" }}>
                <span>{taskTitle(lang, task.title)}</span>
                {task.due_date && (
                  <span className={`badge ${task.due_date < d0 ? "bad" : ""}`}>{formatDate(task.due_date, lang)}</span>
                )}
              </div>
            ))
          )}
          <p className="small mt">
            <Link href="/aufgaben">{t("dash.allTasks")}</Link>
          </p>
        </div>
      </div>
    </>
  );
}
