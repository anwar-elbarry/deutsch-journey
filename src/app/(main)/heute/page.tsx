import Link from "next/link";
import { requirePage } from "@/lib/auth";
import { formatDate, formatMinutes, today, weekday } from "@/lib/dates";
import { sessionNote, studyLabel, taskCategoryLabel } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { autoHint } from "@/lib/auto-hint";
import {
  assignFreeTime,
  blockMinutes,
  freeMinutes,
  blocksForDate,
  getSettings,
  minutesByDay,
  num,
  openTasksDueSoon,
  sessionsForDate,
  weekPlan,
} from "@/lib/queries";
import { PLAN_VERSION, STUDY_CATEGORIES } from "@/lib/seed";
import { addBlock } from "@/app/actions";
import BlockRow from "@/components/BlockRow";
import LoadPlanButton from "@/components/LoadPlanButton";
import TaskRow from "@/components/TaskRow";
import ScheduleFields from "@/components/ScheduleFields";
import { activityLabel } from "@/lib/i18n";

export default async function TodayPage() {
  await requirePage();
  const { t, lang } = await getT();
  const d0 = today();
  const settings = await getSettings();
  const goal = num(settings, "daily_goal_minutes", 300);
  const [blocks, week, logged, free, sessions, todayByDay, weekTasks] = await Promise.all([
    blocksForDate(d0),
    weekPlan(d0),
    blockMinutes(d0),
    freeMinutes(d0),
    sessionsForDate(d0),
    minutesByDay(d0, d0, true),
    // Open tasks due in the next 7 days, overdue ones included.
    openTasksDueSoon(6),
  ]);
  const nicosTotal = num(settings, "nicos_total_lessons", 228);
  const weekSuggested = week.rows.reduce((s, r) => s + r.suggested, 0);
  const weekLogged = week.rows.reduce((s, r) => s + r.logged, 0);
  const newPlanAvailable = settings.plan_version !== PLAN_VERSION;
  // Time from the timer and the vocabulary trainer counts for the block of the same category.
  const fromTimer = assignFreeTime(blocks, logged, free);
  const total = (id: number) => (logged.get(id) ?? 0) + (fromTimer.get(id) ?? 0);
  const done = blocks.filter((b) => total(b.id) > 0).length;
  const germanMin = todayByDay.get(d0) ?? 0;
  const suggestedTotal = blocks.reduce((sum, b) => sum + b.suggested_minutes, 0);
  const loggedTotal = blocks.reduce((sum, b) => sum + total(b.id), 0);
  const pct = suggestedTotal ? Math.min(100, Math.round((loggedTotal / suggestedTotal) * 100)) : 0;
  const categories = STUDY_CATEGORIES.map((c) => ({ key: c.key as string, label: studyLabel(lang, c.key, c.label) }));
  const catLabel = (k: string) => categories.find((c) => c.key === k)?.label ?? k;

  return (
    <>
      <div className="page-head">
        <h1>{t("nav.today")}</h1>
        <p>
          {weekday(d0, lang)}, {formatDate(d0, lang)} ·{" "}
          {t("today.head", {
            done,
            total: blocks.length,
            minutes: formatMinutes(germanMin),
            goal: formatMinutes(goal),
          })}
        </p>
      </div>

      {newPlanAvailable && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h2>{t("today.newPlanTitle")}</h2>
          <p className="small muted">{t("today.newPlanText")}</p>
          <LoadPlanButton primary />
        </div>
      )}

      <div className="grid grid-plan">
        <div className="card">
          <h2>{t("today.plan")}</h2>
          <p className="small muted">
            {t("today.planTotal", { suggested: formatMinutes(suggestedTotal), logged: formatMinutes(loggedTotal) })}
          </p>
          <div className="bar ok" style={{ marginBottom: 8 }}>
            <span style={{ width: `${pct}%` }} />
          </div>
          {blocks.map((b) => (
            <BlockRow
              key={b.id}
              block={b}
              logged={logged.get(b.id) ?? 0}
              fromTimer={fromTimer.get(b.id) ?? 0}
              date={d0}
              categories={categories}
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
            <h2>{t("today.tasksWeek")}</h2>
            <Link href="/aufgaben" className="small">
              {t("today.allTasks")}
            </Link>
          </div>
          {weekTasks.length === 0 ? (
            <p className="muted small">{t("today.tasksWeekEmpty")}</p>
          ) : (
            weekTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                categoryLabel={taskCategoryLabel(lang, task.category)}
                overdue={!!task.due_date && task.due_date < d0}
                showDue={task.due_date ? `${weekday(task.due_date, lang)} ${formatDate(task.due_date, lang)}` : undefined}
                autoHint={autoHint(t, task.auto, nicosTotal)}
              />
            ))
          )}
        </div>

        <div className="card">
          <h2>{t("today.logged")}</h2>
          {sessions.length === 0 ? (
            <p className="muted small">{t("today.empty")}</p>
          ) : (
            <table>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.id}>
                    <td>{catLabel(s.category)}</td>
                    <td className="muted small">{sessionNote(lang, s.note)}</td>
                    <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>{formatMinutes(s.minutes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="small muted mt">{t("today.tip", { min: num(settings, "streak_min_minutes", 60) })}</p>
        </div>

        <div className="card">
          <h2>{t("today.week")}</h2>
          <p className="small muted">
            {t("today.weekTotal", { suggested: formatMinutes(weekSuggested), logged: formatMinutes(weekLogged) })}
          </p>
          <table>
            <thead>
              <tr>
                <th>{t("today.activity")}</th>
                <th style={{ textAlign: "right" }}>{t("today.weekSuggested")}</th>
                <th style={{ textAlign: "right" }}>{t("today.weekLogged")}</th>
              </tr>
            </thead>
            <tbody>
              {week.rows.map((r) => (
                <tr key={r.activity}>
                  <td>{activityLabel(lang, r.activity)}</td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }} className="muted">
                    {formatMinutes(r.suggested)}
                  </td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }} className={r.logged >= r.suggested && r.suggested > 0 ? "logged-ok" : ""}>
                    {r.logged > 0 ? formatMinutes(r.logged) : "–"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!newPlanAvailable && (
            <details className="mt">
              <summary className="small">{t("today.resetPlan")}</summary>
              <p className="small muted mt">{t("today.resetPlanText")}</p>
              <LoadPlanButton />
            </details>
          )}
        </div>
        </div>
      </div>
    </>
  );
}
