import { requirePage } from "@/lib/auth";
import { formatDate, today } from "@/lib/dates";
import { currentPhase, getPhases, getTasks } from "@/lib/queries";
import { addTask } from "@/app/actions";
import TaskRow from "@/components/TaskRow";

const CATEGORY_LABELS: Record<string, string> = {
  german: "Deutsch",
  electrical: "Elektro",
  applications: "Bewerbung",
  visa: "Visum & Umzug",
};

export default async function TasksPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requirePage();
  const { show } = await searchParams;
  const hideDone = show !== "all";
  const phases = getPhases();
  const tasks = getTasks();
  const current = currentPhase(phases);
  const d0 = today();
  const done = tasks.filter((t) => t.status === "done").length;

  return (
    <>
      <div className="page-head">
        <h1>Aufgaben</h1>
        <p>
          {done}/{tasks.length} erledigt ·{" "}
          {hideDone ? <a href="?show=all">Erledigte anzeigen (show done)</a> : <a href="?">Erledigte ausblenden</a>}
        </p>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2>Neue Aufgabe (new task)</h2>
        <form action={addTask} className="form-grid">
          <label style={{ gridColumn: "1 / -1" }}>
            Titel
            <input name="title" required placeholder="z. B. Goethe B1 Modellsatz 2 machen" />
          </label>
          <label>
            Phase
            <select name="phase" defaultValue={current?.key ?? ""}>
              <option value="">—</option>
              {phases.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Kategorie
            <select name="category" defaultValue="german">
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Fällig am (due)
            <input type="date" name="due" />
          </label>
          <label style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingTop: 22 }}>
            <input type="checkbox" name="checkpoint" /> Checkpoint
          </label>
          <div>
            <button className="primary">Hinzufügen</button>
          </div>
        </form>
      </div>

      {phases.map((p) => {
        const list = tasks.filter((t) => t.phase_key === p.key && (!hideDone || t.status !== "done"));
        const isCurrent = current?.key === p.key;
        const past = p.end_date < d0;
        return (
          <details key={p.key} className="phase card" open={isCurrent || (!past && p.done < p.total && p.sort <= (current?.sort ?? 0) + 1)}>
            <summary>
              <div className="row between">
                <strong>
                  {p.name} {isCurrent && <span className="badge gold">aktuell</span>}
                </strong>
                <span className="small muted">
                  {formatDate(p.start_date)} – {formatDate(p.end_date)} · {p.done}/{p.total}
                </span>
              </div>
              <div className="bar ok" style={{ marginTop: 8 }}>
                <span style={{ width: `${p.total ? (p.done / p.total) * 100 : 0}%` }} />
              </div>
            </summary>
            <div className="mt">
              {list.length === 0 ? (
                <p className="small muted">{p.total > 0 ? "Alles erledigt! 🎉" : "Keine Aufgaben."}</p>
              ) : (
                list.map((t) => <TaskRow key={t.id} task={t} categoryLabel={CATEGORY_LABELS[t.category] ?? t.category} overdue={!!t.due_date && t.due_date < d0 && t.status !== "done"} />)
              )}
            </div>
          </details>
        );
      })}

      {(() => {
        const loose = tasks.filter((t) => !t.phase_key && (!hideDone || t.status !== "done"));
        if (loose.length === 0) return null;
        return (
          <div className="card">
            <h2>Ohne Phase</h2>
            {loose.map((t) => (
              <TaskRow key={t.id} task={t} categoryLabel={CATEGORY_LABELS[t.category] ?? t.category} overdue={!!t.due_date && t.due_date < d0 && t.status !== "done"} />
            ))}
          </div>
        );
      })()}
    </>
  );
}
