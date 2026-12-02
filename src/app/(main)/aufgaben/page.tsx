import { requirePage } from "@/lib/auth";
import { formatDate, today, weekday } from "@/lib/dates";
import { TASK_CATEGORY_KEYS, taskCategoryLabel } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { phaseName } from "@/lib/plan-text";
import { autoHint } from "@/lib/auto-hint";
import { currentPhase, getPhases, getSettings, getTasks, num, type Task } from "@/lib/queries";
import { TASKS_VERSION } from "@/lib/seed";
import { addTask } from "@/app/actions";
import TaskRow from "@/components/TaskRow";
import UpdateTasksButton from "@/components/UpdateTasksButton";

export default async function TasksPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requirePage();
  const { t, lang } = await getT();
  const { show } = await searchParams;
  const hideDone = show !== "all";
  const phases = await getPhases();
  const tasks = await getTasks();
  const settings = await getSettings();
  const outdated = settings.tasks_version !== TASKS_VERSION;
  const nicosTotal = num(settings, "nicos_total_lessons", 228);
  const current = currentPhase(phases);
  const d0 = today();
  const done = tasks.filter((task) => task.status === "done").length;
  const visible = (task: Task) => !hideDone || task.status !== "done";
  const row = (task: Task) => (
    <TaskRow
      key={task.id}
      task={task}
      categoryLabel={taskCategoryLabel(lang, task.category)}
      overdue={!!task.due_date && task.due_date < d0 && task.status !== "done"}
      showDue={task.due_date ? `${weekday(task.due_date, lang)} ${formatDate(task.due_date, lang)}` : undefined}
      autoHint={autoHint(t, task.auto, nicosTotal)}
    />
  );
  const loose = tasks.filter((task) => !task.phase_key && visible(task));

  return (
    <>
      <div className="page-head">
        <h1>{t("nav.tasks")}</h1>
        <p>
          {t("tasks.done", { done, total: tasks.length })} ·{" "}
          {hideDone ? <a href="?show=all">{t("tasks.showDone")}</a> : <a href="?">{t("tasks.hideDone")}</a>}
        </p>
      </div>

      {outdated && (
        <div className="card" style={{ marginBottom: 16 }}>
          <h2>{t("tasks.updateTitle")}</h2>
          <p className="small muted">{t("tasks.updateText")}</p>
          <UpdateTasksButton />
        </div>
      )}

      <div className="card" style={{ marginBottom: 16 }}>
        <h2>{t("tasks.new")}</h2>
        <form action={addTask} className="form-grid">
          <label style={{ gridColumn: "1 / -1" }}>
            {t("tasks.title")}
            <input name="title" required placeholder={t("tasks.titleExample")} />
          </label>
          <label>
            {t("tasks.phase")}
            <select name="phase" defaultValue={current?.key ?? ""}>
              <option value="">—</option>
              {phases.map((p) => (
                <option key={p.key} value={p.key}>
                  {phaseName(lang, p.name)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("common.category")}
            <select name="category" defaultValue="german">
              {TASK_CATEGORY_KEYS.map((k) => (
                <option key={k} value={k}>
                  {taskCategoryLabel(lang, k)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("tasks.due")}
            <input type="date" name="due" />
          </label>
          <label style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingTop: 22 }}>
            <input type="checkbox" name="checkpoint" /> Checkpoint
          </label>
          <div>
            <button className="primary">{t("common.add")}</button>
          </div>
        </form>
      </div>

      {phases.map((p) => {
        const list = tasks.filter((task) => task.phase_key === p.key && visible(task));
        const isCurrent = current?.key === p.key;
        const past = p.end_date < d0;
        return (
          <details
            key={p.key}
            className="phase card"
            // Past phases stay open while they still have overdue tasks.
            open={
              isCurrent ||
              list.some((x) => x.status !== "done" && !!x.due_date && x.due_date < d0) ||
              (!past && p.done < p.total && p.sort <= (current?.sort ?? 0) + 1)
            }
          >
            <summary>
              <div className="row between">
                <strong>
                  {phaseName(lang, p.name)} {isCurrent && <span className="badge gold">{t("tasks.current")}</span>}
                </strong>
                <span className="small muted">
                  {formatDate(p.start_date, lang)} – {formatDate(p.end_date, lang)} · {p.done}/{p.total}
                </span>
              </div>
              <div className="bar ok" style={{ marginTop: 8 }}>
                <span style={{ width: `${p.total ? (p.done / p.total) * 100 : 0}%` }} />
              </div>
            </summary>
            <div className="mt">
              {list.length === 0 ? (
                <p className="small muted">{p.total > 0 ? t("tasks.allDone") : t("tasks.none")}</p>
              ) : (
                list.map(row)
              )}
            </div>
          </details>
        );
      })}

      {loose.length > 0 && (
        <div className="card">
          <h2>{t("tasks.noPhase")}</h2>
          {loose.map(row)}
        </div>
      )}
    </>
  );
}
