import Link from "next/link";
import { requirePage } from "@/lib/auth";
import { daysBetween, formatDate, formatMinutes, today, weekday } from "@/lib/dates";
import { sessionNote, studyLabel } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { goalTitle } from "@/lib/plan-text";
import {
  assignFreeTime,
  blockMinutes,
  blocksForDate,
  freeMinutes,
  getGoals,
  getSettings,
  lessonsByDay,
  minutesByDay,
  nicosStats,
  num,
  openTasks,
  sessionsForDate,
  streak,
} from "@/lib/queries";
import { STUDY_CATEGORIES } from "@/lib/seed";
import { dueCards, NEW_CARDS_PER_DAY } from "@/lib/vocab";
import { addBlock, addTask } from "@/app/actions";
import BlockRow from "@/components/BlockRow";
import LessonButtons from "@/components/LessonButtons";
import LessonHistory from "@/components/LessonHistory";
import ScheduleFields from "@/components/ScheduleFields";
import TaskRow from "@/components/TaskRow";

/** "Mon 23 Nov" / "Mo., 23. Nov.": short, without the year. */
function shortDay(date: string, lang: "de" | "en"): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(lang === "de" ? "de-DE" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/** The page you open every day: today's routine, the next tasks, Nicos Weg, and your goals at a glance. */
export default async function TodayPage() {
  await requirePage();
  const { t, lang } = await getT();
  const settings = await getSettings();
  const d0 = today();
  const streakMin = num(settings, "streak_min_minutes", 60);
  const goalMinutes = num(settings, "daily_goal_minutes", 300);
  const [blocks, logged, free, sessions, todayByDay, tasks, goals, nicos, lessonDays, s, cards] = await Promise.all([
    blocksForDate(d0),
    blockMinutes(d0),
    freeMinutes(d0),
    sessionsForDate(d0),
    minutesByDay(d0, d0, true),
    openTasks(5),
    getGoals(settings),
    nicosStats(settings),
    lessonsByDay(14),
    streak(streakMin),
    dueCards(num(settings, "new_cards_per_day", NEW_CARDS_PER_DAY)),
  ]);

  // Time from the timer and the vocabulary trainer counts for the block of the same category.
  const fromTimer = assignFreeTime(blocks, logged, free);
  const total = (id: number) => (logged.get(id) ?? 0) + (fromTimer.get(id) ?? 0);
  const done = blocks.filter((b) => total(b.id) > 0).length;
  const germanMin = todayByDay.get(d0) ?? 0;
  const categories = STUDY_CATEGORIES.map((c) => ({ key: c.key as string, label: studyLabel(lang, c.key, c.label) }));
  const catLabel = (k: string) => categories.find((c) => c.key === k)?.label ?? k;
  const nextGoals = goals.filter((g) => !g.done && g.date && g.date >= d0).slice(0, 3);
  // Each block links to the tool you use for it.
  const vocabDue = cards.both.length;
  const linkFor = (category: string) =>
    category === "anki"
      ? { href: "/vokabeln", label: vocabDue > 0 ? t("home.vocabLink", { n: vocabDue }) : t("nav.vocab") }
      : category === "schreiben"
        ? { href: "/schreiben", label: t("nav.writing") }
        : category === "grammatik" || category === "nicos"
          ? { href: "/grammatik", label: t("nav.grammar") }
          : undefined;

  return (
    <>
      <div className="page-head">
        <h1>{t("nav.today")}</h1>
        <p>
          {weekday(d0, lang)}, {formatDate(d0, lang)} ·{" "}
          {t("today.head", { done, total: blocks.length, minutes: formatMinutes(germanMin), goal: formatMinutes(goalMinutes) })}
        </p>
        <div className="chips mt">
          {nextGoals.map((g) => (
            <Link key={g.id} href="/aufgaben" className="goal-chip">
              {goalTitle(lang, g.title)} · <strong>{t("goals.daysLeft", { n: daysBetween(d0, g.date!) })}</strong>
            </Link>
          ))}
          <span className="goal-chip">🔥 {t("home.streak", { n: s })}</span>
        </div>
      </div>

      <div className="grid grid-plan">
        <div className="card">
          <h2>{t("today.plan")}</h2>
          {blocks.length === 0 && <p className="small muted">{t("home.noBlocks")}</p>}
          {blocks.map((b) => (
            <BlockRow
              key={b.id}
              block={b}
              logged={logged.get(b.id) ?? 0}
              fromTimer={fromTimer.get(b.id) ?? 0}
              date={d0}
              categories={categories}
              link={linkFor(b.category)}
            />
          ))}
          <details className="mt">
            <summary className="small muted" style={{ cursor: "pointer" }}>
              {t("today.addBlock")}
            </summary>
            <form action={addBlock} className="form-grid mt">
              <label>
                {t("today.activity")}
                <input name="activity" required placeholder={t("today.activityExample")} />
              </label>
              <label>
                {t("today.minutesLabel")}
                <input type="number" name="minutes" min={5} max={600} step={5} required defaultValue={30} />
              </label>
              <label>
                {t("common.category")}
                <select name="category" defaultValue="hoeren">
                  {categories.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ gridColumn: "1 / -1" }}>
                {t("today.detail")}
                <input name="detail" placeholder={t("common.optional")} />
              </label>
              <ScheduleFields />
              <div>
                <button className="primary">{t("common.save")}</button>
              </div>
            </form>
          </details>
        </div>

        <div className="stack" style={{ gap: 20 }}>
          <div className="card">
            <div className="row between">
              <h2>{t("tasks.heading")}</h2>
              <Link href="/aufgaben" className="small">
                {t("home.allTasks")}
              </Link>
            </div>
            <form action={addTask} className="row" style={{ flexWrap: "nowrap", marginBottom: 4 }}>
              <input name="title" required placeholder={t("tasks.example")} style={{ flex: 1, minWidth: 0 }} aria-label={t("tasks.title")} />
              <button className="primary">+</button>
            </form>
            {tasks.length === 0 ? (
              <p className="small muted">{t("tasks.allClear")}</p>
            ) : (
              tasks.map((task) => <TaskRow key={task.id} task={task} today={d0} />)
            )}
          </div>

          <div className="card">
            <h2>Nicos Weg</h2>
            <div className="stat-value">
              {nicos.done} <span className="muted small">/ {nicos.total} {t("dash.lessons")}</span>
            </div>
            <div className="bar gold mt">
              <span style={{ width: `${Math.min(100, (nicos.done / nicos.total) * 100)}%` }} />
            </div>
            {!nicos.targetPassed && nicos.done < nicos.total && (
              <p className="small muted mt">
                {t("home.nicosNeeded", {
                  n: nicos.neededPerDay.toLocaleString(lang === "de" ? "de-DE" : "en-GB", { maximumFractionDigits: 1 }),
                  date: formatDate(nicos.targetDate, lang),
                })}
              </p>
            )}
            <LessonButtons todayCount={nicos.todayCount} />
            <LessonHistory days={lessonDays.map((d) => ({ ...d, label: shortDay(d.date, lang) }))} />
          </div>

          <div className="card">
            <h2>{t("today.logged")}</h2>
            {sessions.length === 0 ? (
              <p className="muted small">{t("today.empty")}</p>
            ) : (
              <table>
                <tbody>
                  {sessions.map((x) => (
                    <tr key={x.id}>
                      <td>{catLabel(x.category)}</td>
                      <td className="muted small">{sessionNote(lang, x.note)}</td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>{formatMinutes(x.minutes)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p className="small muted mt">{t("today.tip", { min: streakMin })}</p>
          </div>
        </div>
      </div>
    </>
  );
}
