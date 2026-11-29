import { requirePage } from "@/lib/auth";
import { formatDate, formatMinutes, today, weekday } from "@/lib/dates";
import { getBlocks, getDayChecks, getSettings, minutesByDay, num, sessionsForDate } from "@/lib/queries";
import { STUDY_CATEGORIES } from "@/lib/seed";
import { addBlock } from "@/app/actions";
import BlockRow from "@/components/BlockRow";

export default async function TodayPage() {
  await requirePage();
  const d0 = today();
  const settings = getSettings();
  const goal = num(settings, "daily_goal_minutes", 300);
  const blocks = getBlocks();
  const checks = getDayChecks(d0);
  const sessions = sessionsForDate(d0);
  const germanMin = minutesByDay(d0, d0, true).get(d0) ?? 0;
  const pct = blocks.length ? Math.round((checks.size / blocks.length) * 100) : 0;

  return (
    <>
      <div className="page-head">
        <h1>Heute</h1>
        <p>
          {weekday(d0)}, {formatDate(d0)} · {checks.size}/{blocks.length} Blöcke ({pct}%) · {formatMinutes(germanMin)} /{" "}
          {formatMinutes(goal)} Deutsch
        </p>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2>Tagesplan (daily plan)</h2>
          <div className="bar ok" style={{ marginBottom: 8 }}>
            <span style={{ width: `${pct}%` }} />
          </div>
          {blocks.map((b) => (
            <BlockRow key={b.id} block={b} done={checks.has(b.id)} date={d0} />
          ))}
          <details className="mt">
            <summary className="small muted" style={{ cursor: "pointer" }}>
              + Block hinzufügen (add a block)
            </summary>
            <form action={addBlock} className="form-grid mt">
              <label>
                Start
                <input type="time" name="start" required defaultValue="19:00" />
              </label>
              <label>
                Ende
                <input type="time" name="end" required defaultValue="19:30" />
              </label>
              <label>
                Aktivität
                <input name="activity" required placeholder="z. B. Podcast" />
              </label>
              <label>
                Kategorie
                <select name="category" defaultValue="hoeren">
                  {STUDY_CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ gridColumn: "1 / -1" }}>
                Detail
                <input name="detail" placeholder="optional" />
              </label>
              <div>
                <button className="primary">Speichern</button>
              </div>
            </form>
          </details>
        </div>

        <div className="card">
          <h2>Heute gelernt (logged today)</h2>
          {sessions.length === 0 ? (
            <p className="muted small">
              Noch nichts. Start the timer, or tick a block on the left to log its time automatically.
            </p>
          ) : (
            <table>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.id}>
                    <td>{STUDY_CATEGORIES.find((c) => c.key === s.category)?.label ?? s.category}</td>
                    <td className="muted small">{s.note}</td>
                    <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>{formatMinutes(s.minutes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="small muted mt">
            Tip: Saturday = review the week, Sunday = rest. A day counts for your streak with ≥{" "}
            {num(settings, "streak_min_minutes", 60)} min of German.
          </p>
        </div>
      </div>
    </>
  );
}
