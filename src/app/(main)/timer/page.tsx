import { requirePage } from "@/lib/auth";
import { formatMinutes, today } from "@/lib/dates";
import { sessionsForDate } from "@/lib/queries";
import { STUDY_CATEGORIES } from "@/lib/seed";
import { logSessionForm } from "@/app/actions";
import StudyTimer from "@/components/StudyTimer";
import DeleteSessionButton from "@/components/DeleteSessionButton";

export default async function TimerPage() {
  await requirePage();
  const d0 = today();
  const sessions = sessionsForDate(d0);
  const total = sessions.reduce((s, x) => s + x.minutes, 0);
  const categories = STUDY_CATEGORIES.map((c) => ({ key: c.key, label: c.label }));

  return (
    <>
      <div className="page-head">
        <h1>Timer</h1>
        <p>Track your study time by category. Pomodoro: 25 min focus, 5 min break.</p>
      </div>
      <div className="grid grid-2">
        <StudyTimer categories={categories} />

        <div className="stack">
          <div className="card">
            <h2>Manuell eintragen (log manually)</h2>
            <form action={logSessionForm} className="form-grid">
              <label>
                Kategorie
                <select name="category" defaultValue="nicos">
                  {categories.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Minuten
                <input type="number" name="minutes" min={1} max={600} required defaultValue={30} />
              </label>
              <label style={{ gridColumn: "1 / -1" }}>
                Notiz
                <input name="note" placeholder="optional, z. B. Lektion 12–14" />
              </label>
              <div>
                <button className="primary">Eintragen</button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="row between">
              <h2>Heute</h2>
              <span className="muted small">{formatMinutes(total)}</span>
            </div>
            {sessions.length === 0 ? (
              <p className="muted small">Noch keine Einträge.</p>
            ) : (
              <table>
                <tbody>
                  {sessions.map((s) => (
                    <tr key={s.id}>
                      <td>{categories.find((c) => c.key === s.category)?.label ?? s.category}</td>
                      <td className="muted small">{s.note}</td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>{formatMinutes(s.minutes)}</td>
                      <td style={{ width: 30 }}>
                        <DeleteSessionButton id={s.id} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
