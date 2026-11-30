import { requirePage } from "@/lib/auth";
import { formatMinutes, today } from "@/lib/dates";
import { sessionNote, studyLabel } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { sessionsForDate } from "@/lib/queries";
import { STUDY_CATEGORIES } from "@/lib/seed";
import { logSessionForm } from "@/app/actions";
import StudyTimer from "@/components/StudyTimer";
import DeleteSessionButton from "@/components/DeleteSessionButton";

export default async function TimerPage() {
  await requirePage();
  const { t, lang } = await getT();
  const d0 = today();
  const sessions = await sessionsForDate(d0);
  const total = sessions.reduce((s, x) => s + x.minutes, 0);
  const categories = STUDY_CATEGORIES.map((c) => ({ key: c.key, label: studyLabel(lang, c.key, c.label) }));

  return (
    <>
      <div className="page-head">
        <h1>{t("nav.timer")}</h1>
        <p>{t("timer.subtitle")}</p>
      </div>
      <div className="grid grid-2">
        <StudyTimer categories={categories} />

        <div className="stack">
          <div className="card">
            <h2>{t("timer.manual")}</h2>
            <form action={logSessionForm} className="form-grid">
              <label>
                {t("common.category")}
                <select name="category" defaultValue="nicos">
                  {categories.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("timer.minutes")}
                <input type="number" name="minutes" min={1} max={600} required defaultValue={30} />
              </label>
              <label style={{ gridColumn: "1 / -1" }}>
                {t("timer.note")}
                <input name="note" placeholder={t("timer.noteExample")} />
              </label>
              <div>
                <button className="primary">{t("timer.log")}</button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="row between">
              <h2>{t("common.today")}</h2>
              <span className="muted small">{formatMinutes(total)}</span>
            </div>
            {sessions.length === 0 ? (
              <p className="muted small">{t("timer.noEntries")}</p>
            ) : (
              <table>
                <tbody>
                  {sessions.map((s) => (
                    <tr key={s.id}>
                      <td>{categories.find((c) => c.key === s.category)?.label ?? s.category}</td>
                      <td className="muted small">{sessionNote(lang, s.note)}</td>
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
