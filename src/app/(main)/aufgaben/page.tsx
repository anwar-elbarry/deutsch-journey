import { requirePage } from "@/lib/auth";
import { today } from "@/lib/dates";
import { getT } from "@/lib/lang";
import { doneTasks, getGoals, getSettings, nicosStats, openTasks } from "@/lib/queries";
import { addGoal, addTask } from "@/app/actions";
import GoalRow from "@/components/GoalRow";
import TaskRow from "@/components/TaskRow";

/** Goals and one task list that you control: add, change, tick, delete. */
export default async function GoalsAndTasksPage() {
  await requirePage();
  const { t } = await getT();
  const settings = await getSettings();
  const d0 = today();
  const [goals, open, done, nicos] = await Promise.all([getGoals(settings), openTasks(), doneTasks(), nicosStats(settings)]);

  return (
    <>
      <div className="page-head">
        <h1>{t("nav.goals")}</h1>
        <p>{t("goals.subtitle")}</p>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2>{t("goals.heading")}</h2>
          {goals.length === 0 && <p className="small muted">{t("goals.empty")}</p>}
          {goals.map((g) => (
            <GoalRow
              key={g.id}
              goal={g}
              today={d0}
              progress={g.progress === "nicos" ? { done: nicos.done, total: nicos.total } : undefined}
            />
          ))}
          <details className="mt">
            <summary className="small muted" style={{ cursor: "pointer" }}>
              {t("goals.add")}
            </summary>
            <form action={addGoal} className="row mt" style={{ flexWrap: "wrap" }}>
              <input name="title" required placeholder={t("goals.example")} style={{ flex: "1 1 220px" }} aria-label={t("goals.title")} />
              <input name="date" type="date" aria-label={t("goals.date")} />
              <button className="primary">{t("common.add")}</button>
            </form>
          </details>
        </div>

        <div className="card">
          <h2>{t("tasks.heading")}</h2>
          <form action={addTask} className="row" style={{ flexWrap: "wrap", marginBottom: 8 }}>
            <input name="title" required placeholder={t("tasks.example")} style={{ flex: "1 1 220px" }} aria-label={t("tasks.title")} />
            <input name="due" type="date" aria-label={t("tasks.due")} />
            <button className="primary">{t("common.add")}</button>
          </form>
          {open.length === 0 ? (
            <p className="small muted">{t("tasks.allClear")}</p>
          ) : (
            open.map((task) => <TaskRow key={task.id} task={task} today={d0} />)
          )}
          {done.length > 0 && (
            <details className="mt">
              <summary className="small muted" style={{ cursor: "pointer" }}>
                {t("tasks.showDone", { n: done.length })}
              </summary>
              {done.map((task) => (
                <TaskRow key={task.id} task={task} today={d0} />
              ))}
            </details>
          )}
        </div>
      </div>
    </>
  );
}
