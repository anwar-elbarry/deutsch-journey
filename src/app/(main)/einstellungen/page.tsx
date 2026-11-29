import { requirePage } from "@/lib/auth";
import { hasApiKey, providerLabel } from "@/lib/ai";
import { getSettings } from "@/lib/queries";
import { saveSettings } from "@/app/actions";

export default async function SettingsPage() {
  await requirePage();
  const s = getSettings();
  return (
    <>
      <div className="page-head">
        <h1>Einstellungen</h1>
        <p>Your dates and goals. Everything on the dashboard is calculated from these.</p>
      </div>

      <form action={saveSettings} className="stack">
        <div className="card">
          <h2>Termine (dates)</h2>
          <div className="form-grid">
            <label>
              B1-Prüfung
              <input type="date" name="b1_exam_date" defaultValue={s.b1_exam_date} />
            </label>
            <label>
              B2-Prüfung
              <input type="date" name="b2_exam_date" defaultValue={s.b2_exam_date} />
            </label>
            <label>
              Ausbildungsbeginn
              <input type="date" name="ausbildung_start" defaultValue={s.ausbildung_start} />
            </label>
          </div>
        </div>

        <div className="card">
          <h2>Ziele (goals)</h2>
          <div className="form-grid">
            <label>
              Tagesziel Deutsch (minutes)
              <input type="number" min={10} max={720} name="daily_goal_minutes" defaultValue={s.daily_goal_minutes} />
            </label>
            <label>
              Streak: minimum minutes per day
              <input type="number" min={5} max={600} name="streak_min_minutes" defaultValue={s.streak_min_minutes} />
            </label>
            <label>
              Nicos Weg: total lessons
              <input type="number" min={1} max={1000} name="nicos_total_lessons" defaultValue={s.nicos_total_lessons} />
            </label>
            <label>
              Nicos Weg: finish by
              <input type="date" name="nicos_target_date" defaultValue={s.nicos_target_date} />
            </label>
          </div>
        </div>

        <div className="card">
          <h2>Schreiben (AI correction)</h2>
          <div className="form-grid">
            <label>
              Current level
              <select name="current_level" defaultValue={s.current_level}>
                {["A1", "A2", "B1", "B2", "C1"].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <label>
              Explanations in
              <select name="explanation_language" defaultValue={s.explanation_language}>
                {["English", "French", "Arabic", "German"].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="small muted mt">
            AI provider:{" "}
            {hasApiKey() ? <span className="badge ok">{providerLabel()}</span> : <span className="badge bad">no API key</span>} — set{" "}
            <code>OPENROUTER_API_KEY</code> (and optionally <code>OPENROUTER_MODEL</code>) in <code>.env</code>.
          </p>
        </div>

        <div>
          <button className="primary">Speichern</button>
        </div>
      </form>
    </>
  );
}
