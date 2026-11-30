import { requirePage } from "@/lib/auth";
import { aiStatus } from "@/lib/ai";
import { getT } from "@/lib/lang";
import { listModels, RECOMMENDED_MODELS } from "@/lib/openrouter";
import { getSettings } from "@/lib/queries";
import { saveSettings } from "@/app/actions";
import AiSettingsForm from "@/components/AiSettingsForm";

export default async function SettingsPage() {
  await requirePage();
  const { t, lang } = await getT();
  const s = await getSettings();
  const [{ models, live }, status] = await Promise.all([listModels(), aiStatus()]);
  return (
    <>
      <div className="page-head">
        <h1>{t("nav.settings")}</h1>
        <p>{t("settings.subtitle")}</p>
      </div>

      <form action={saveSettings} className="stack">
        <div className="card">
          <h2>{t("settings.language")}</h2>
          <div className="form-grid">
            <label>
              {t("settings.languageLabel")}
              <select name="ui_language" defaultValue={lang} key={lang}>
                <option value="de">Deutsch</option>
                <option value="en">English</option>
              </select>
            </label>
          </div>
          <p className="small muted mt">{t("settings.languageHint")}</p>
        </div>

        <div className="card">
          <h2>{t("settings.dates")}</h2>
          <div className="form-grid">
            <label>
              {t("dash.b1")}
              <input type="date" name="b1_exam_date" defaultValue={s.b1_exam_date} />
            </label>
            <label>
              {t("dash.b2")}
              <input type="date" name="b2_exam_date" defaultValue={s.b2_exam_date} />
            </label>
            <label>
              {t("settings.ausbildungStart")}
              <input type="date" name="ausbildung_start" defaultValue={s.ausbildung_start} />
            </label>
          </div>
        </div>

        <div className="card">
          <h2>{t("settings.goals")}</h2>
          <div className="form-grid">
            <label>
              {t("settings.dailyGoal")}
              <input type="number" min={10} max={720} name="daily_goal_minutes" defaultValue={s.daily_goal_minutes} />
            </label>
            <label>
              {t("settings.streakMin")}
              <input type="number" min={5} max={600} name="streak_min_minutes" defaultValue={s.streak_min_minutes} />
            </label>
            <label>
              {t("settings.nicosTotal")}
              <input type="number" min={1} max={1000} name="nicos_total_lessons" defaultValue={s.nicos_total_lessons} />
            </label>
            <label>
              {t("settings.nicosBefore")}
              <input type="number" min={0} max={1000} name="nicos_done_before" defaultValue={s.nicos_done_before ?? "0"} />
            </label>
            <label>
              {t("settings.nicosTarget")}
              <input type="date" name="nicos_target_date" defaultValue={s.nicos_target_date} />
            </label>
            <label>
              {t("settings.newCards")}
              <input type="number" min={2} max={100} step={2} name="new_cards_per_day" defaultValue={s.new_cards_per_day ?? "20"} />
              <span className="small muted">{t("settings.newCardsHint")}</span>
            </label>
          </div>
        </div>

        <div className="card">
          <h2>{t("settings.writing")}</h2>
          <div className="form-grid">
            <label>
              {t("settings.level")}
              <select name="current_level" defaultValue={s.current_level}>
                {["A1", "A2", "B1", "B2", "C1"].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <label>
              {t("settings.explanations")}
              <select name="explanation_language" defaultValue={s.explanation_language}>
                {["English", "French", "Arabic", "German"].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div>
          <button className="primary">{t("common.save")}</button>
        </div>
      </form>

      <div className="card mt">
        <h2>{t("settings.ai")}</h2>
        <AiSettingsForm status={status} models={models} live={live} recommended={RECOMMENDED_MODELS} />
      </div>
    </>
  );
}
