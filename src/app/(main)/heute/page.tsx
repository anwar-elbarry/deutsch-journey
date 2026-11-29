import { requirePage } from "@/lib/auth";
import { formatDate, formatMinutes, today, weekday } from "@/lib/dates";
import { sessionNote, studyLabel } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { getBlocks, getDayChecks, getSettings, minutesByDay, num, sessionsForDate } from "@/lib/queries";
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
  const checks = getDayChecks(d0);
  const sessions = sessionsForDate(d0);
  const germanMin = minutesByDay(d0, d0, true).get(d0) ?? 0;
  const pct = blocks.length ? Math.round((checks.size / blocks.length) * 100) : 0;
  const catLabel = (k: string) => studyLabel(lang, k, STUDY_CATEGORIES.find((c) => c.key === k)?.label ?? k);

  return (
    <>
      <div className="page-head">
        <h1>{t("nav.today")}</h1>
        <p>
          {weekday(d0, lang)}, {formatDate(d0, lang)} ·{" "}
          {t("today.head", {
            done: checks.size,
            total: blocks.length,
            pct,
            minutes: formatMinutes(germanMin),
            goal: formatMinutes(goal),
          })}
        </p>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2>{t("today.plan")}</h2>
          <div className="bar ok" style={{ marginBottom: 8 }}>
            <span style={{ width: `${pct}%` }} />
          </div>
          {blocks.map((b) => (
            <BlockRow key={b.id} block={b} done={checks.has(b.id)} date={d0} />
          ))}
          <details className="mt">
            <summary className="small muted" style={{ cursor: "pointer" }}>
              {t("today.addBlock")}
            </summary>
            <form action={addBlock} className="form-grid mt">
              <label>
                {t("today.start")}
                <input type="time" name="start" required defaultValue="19:00" />
              </label>
              <label>
                {t("today.end")}
                <input type="time" name="end" required defaultValue="19:30" />
              </label>
              <label>
                {t("today.activity")}
                <input name="activity" required placeholder={t("today.activityExample")} />
              </label>
              <label>
                {t("common.category")}
                <select name="category" defaultValue="hoeren">
                  {STUDY_CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {studyLabel(lang, c.key, c.label)}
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
