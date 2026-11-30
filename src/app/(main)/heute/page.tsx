import { requirePage } from "@/lib/auth";
import { formatDate, formatMinutes, today, weekday } from "@/lib/dates";
import { sessionNote, studyLabel } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { blockMinutes, getBlocks, getSettings, minutesByDay, num, sessionsForDate } from "@/lib/queries";
import { STUDY_CATEGORIES } from "@/lib/seed";
import { addBlock } from "@/app/actions";
import BlockRow from "@/components/BlockRow";

export default async function TodayPage() {
  await requirePage();
  const { t, lang } = getT();
  const d0 = today();
  const settings = getSettings();
  const goal = num(settings, "daily_goal_minutes", 300);
  const blocks = getBlocks();
  const logged = blockMinutes(d0);
  const done = blocks.filter((b) => (logged.get(b.id) ?? 0) > 0).length;
  const sessions = sessionsForDate(d0);
  const germanMin = minutesByDay(d0, d0, true).get(d0) ?? 0;
  const suggestedTotal = blocks.reduce((sum, b) => sum + b.suggested_minutes, 0);
  const loggedTotal = blocks.reduce((sum, b) => sum + (logged.get(b.id) ?? 0), 0);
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

      <div className="grid grid-2">
        <div className="card">
          <h2>{t("today.plan")}</h2>
          <p className="small muted">
            {t("today.planTotal", { suggested: formatMinutes(suggestedTotal), logged: formatMinutes(loggedTotal) })}
          </p>
          <div className="bar ok" style={{ marginBottom: 8 }}>
            <span style={{ width: `${pct}%` }} />
          </div>
          {blocks.map((b) => (
            <BlockRow key={b.id} block={b} logged={logged.get(b.id) ?? 0} date={d0} categories={categories} />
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
              <div>
                <button className="primary">{t("common.save")}</button>
              </div>
            </form>
          </details>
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
      </div>
    </>
  );
}
