"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb, insertPlan, NOW } from "@/lib/db";
import { addDays, today } from "@/lib/dates";
import { AUTH_COOKIE, checkPassword, requireAuth, sessionToken } from "@/lib/auth";
import { correctGerman, CorrectionError, hasApiKey, openRouterKey } from "@/lib/ai";
import { checkKey, listModels, type KeyCheck } from "@/lib/openrouter";
import { getT } from "@/lib/lang";
import { deleteSetting, getSettings, setSetting } from "@/lib/queries";
import { DEFAULT_SETTINGS, PLAN_BLOCKS, STUDY_CATEGORIES } from "@/lib/seed";
import { findWritingTask } from "@/lib/content/writing-tasks";
import { addWord } from "@/lib/vocab";

const CATEGORY_KEYS = new Set<string>(STUDY_CATEGORIES.map((c) => c.key));
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MODEL_ID_RE = /^[A-Za-z0-9._:/-]+$/;

function str(form: FormData, key: string): string {
  return String(form.get(key) ?? "").trim();
}

function refreshAll() {
  revalidatePath("/", "layout");
}

// ---------- auth ----------
export async function login(_prev: string | null, form: FormData): Promise<string | null> {
  if (!checkPassword(str(form, "password"))) return (await getT()).t("login.wrong");
  (await cookies()).set(AUTH_COOKIE, sessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 90,
    path: "/",
  });
  redirect("/");
}

export async function logout() {
  (await cookies()).delete(AUTH_COOKIE);
  redirect("/login");
}

// ---------- daily plan ----------
/** Sets the time spent today on one block of the daily plan. 0 removes it. */
export async function logBlockTime(blockId: number, date: string, minutes: number) {
  await requireAuth();
  if (!Number.isInteger(blockId) || !DATE_RE.test(date) || !Number.isFinite(minutes) || minutes < 0 || minutes > 600) return;
  const sql = await getDb();
  const [block] = await sql<{ activity: string; category: string }[]>`
    SELECT activity, category FROM schedule_blocks WHERE id = ${blockId}`;
  if (!block) return;
  const rounded = Math.round(minutes);
  await sql.begin(async (tx) => {
    await tx`DELETE FROM sessions WHERE date = ${date} AND block_id = ${blockId}`;
    if (rounded > 0) {
      await tx`
        INSERT INTO sessions (date, category, minutes, note, block_id)
        VALUES (${date}, ${block.category}, ${rounded}, ${`Plan: ${block.activity} #${blockId}`}, ${blockId})`;
    }
  });
  refreshAll();
}

function blockFields(form: FormData) {
  const activity = str(form, "activity").slice(0, 80);
  const category = str(form, "category");
  const minutes = Math.round(Number(str(form, "minutes")));
  // Weekdays come from checkboxes named day1 … day7 (ISO: 1 = Monday).
  const days = ["1", "2", "3", "4", "5", "6", "7"].filter((d) => form.get(`day${d}`)).join("");
  const from = str(form, "active_from");
  const until = str(form, "active_until");
  if (!activity || !CATEGORY_KEYS.has(category) || !Number.isFinite(minutes) || minutes < 5 || minutes > 600 || !days) return null;
  if ((from && !DATE_RE.test(from)) || (until && !DATE_RE.test(until)) || (from && until && from > until)) return null;
  return { activity, category, minutes, detail: str(form, "detail").slice(0, 200), days, from: from || null, until: until || null };
}

export async function addBlock(form: FormData) {
  await requireAuth();
  const b = blockFields(form);
  if (!b) return;
  const sql = await getDb();
  await sql`
    INSERT INTO schedule_blocks (activity, detail, category, sort, suggested_minutes, days, active_from, active_until)
    VALUES (${b.activity}, ${b.detail}, ${b.category}, (SELECT COALESCE(MAX(sort), -1) + 1 FROM schedule_blocks),
            ${b.minutes}, ${b.days}, ${b.from}, ${b.until})`;
  refreshAll();
}

export async function updateBlock(blockId: number, form: FormData) {
  await requireAuth();
  const b = blockFields(form);
  if (!b || !Number.isInteger(blockId)) return;
  const sql = await getDb();
  await sql`
    UPDATE schedule_blocks SET activity = ${b.activity}, detail = ${b.detail}, category = ${b.category},
      suggested_minutes = ${b.minutes}, days = ${b.days}, active_from = ${b.from}, active_until = ${b.until}
    WHERE id = ${blockId}`;
  refreshAll();
}

/** Replaces the whole plan with the research-based weekly plan. Logged time stays in the study log. */
export async function loadResearchPlan() {
  await requireAuth();
  const sql = await getDb();
  await sql.begin((tx) => insertPlan(tx, PLAN_BLOCKS));
  refreshAll();
}

export async function deleteBlock(blockId: number) {
  await requireAuth();
  if (!Number.isInteger(blockId)) return;
  const sql = await getDb();
  await sql`DELETE FROM schedule_blocks WHERE id = ${blockId}`;
  refreshAll();
}

// ---------- Nicos Weg ----------
export async function logLessons(count: number) {
  await requireAuth();
  if (!Number.isInteger(count) || count === 0 || Math.abs(count) > 20) return;
  const sql = await getDb();
  await sql`INSERT INTO lesson_log (date, count) VALUES (${today()}, ${count})`;
  refreshAll();
}

/** Sets how many lessons were done on each given day (for days before the app was used, or to fix a mistake). */
export async function setLessonsForDays(entries: { date: string; count: number }[]) {
  await requireAuth();
  if (!Array.isArray(entries)) return;
  const d0 = today();
  const oldest = addDays(d0, -60);
  const valid = entries
    .slice(0, 60)
    .filter((e) => e && DATE_RE.test(e.date) && e.date >= oldest && e.date <= d0)
    .filter((e) => Number.isInteger(e.count) && e.count >= 0 && e.count <= 40);
  if (!valid.length) return;
  const sql = await getDb();
  await sql.begin(async (tx) => {
    for (const e of valid) {
      await tx`DELETE FROM lesson_log WHERE date = ${e.date}`;
      if (e.count > 0) await tx`INSERT INTO lesson_log (date, count) VALUES (${e.date}, ${e.count})`;
    }
  });
  refreshAll();
}

// ---------- study sessions ----------
export async function logSession(category: string, minutes: number, note = "") {
  await requireAuth();
  if (!CATEGORY_KEYS.has(category) || !Number.isFinite(minutes) || minutes <= 0 || minutes > 600) return;
  const sql = await getDb();
  await sql`
    INSERT INTO sessions (date, category, minutes, note)
    VALUES (${today()}, ${category}, ${Math.round(minutes * 10) / 10}, ${note.slice(0, 200)})`;
  refreshAll();
}

export async function logSessionForm(form: FormData) {
  await logSession(str(form, "category"), Number(str(form, "minutes")), str(form, "note"));
}

export async function deleteSession(id: number) {
  await requireAuth();
  if (!Number.isInteger(id)) return;
  const sql = await getDb();
  await sql`DELETE FROM sessions WHERE id = ${id}`;
  refreshAll();
}

// ---------- tasks ----------
/** Replaces the open milestones with the list that matches the current plan. Done tasks and your own tasks stay. */
export async function addTask(form: FormData) {
  await requireAuth();
  const title = str(form, "title").slice(0, 300);
  const due = str(form, "due");
  if (!title) return;
  const sql = await getDb();
  // sort 99: your own task (kept when the starting list changes).
  await sql`
    INSERT INTO tasks (title, category, due_date, sort)
    VALUES (${title}, 'german', ${DATE_RE.test(due) ? due : null}, 99)`;
  refreshAll();
}

export async function updateTask(id: number, title: string, due: string) {
  await requireAuth();
  const clean = title.trim().slice(0, 300);
  if (!Number.isInteger(id) || !clean) return;
  const sql = await getDb();
  await sql`UPDATE tasks SET title = ${clean}, due_date = ${DATE_RE.test(due) ? due : null} WHERE id = ${id}`;
  refreshAll();
}

export async function setTaskDone(id: number, done: boolean) {
  await requireAuth();
  if (!Number.isInteger(id)) return;
  const sql = await getDb();
  await sql`
    UPDATE tasks SET status = ${done ? "done" : "todo"}, done_at = ${done ? sql.unsafe(NOW) : null}
    WHERE id = ${id}`;
  refreshAll();
}

export async function deleteTask(id: number) {
  await requireAuth();
  if (!Number.isInteger(id)) return;
  const sql = await getDb();
  await sql`DELETE FROM tasks WHERE id = ${id}`;
  refreshAll();
}

// ---------- goals ----------
export async function addGoal(form: FormData) {
  await requireAuth();
  const title = str(form, "title").slice(0, 200);
  const date = str(form, "date");
  if (!title) return;
  const sql = await getDb();
  await sql`
    INSERT INTO goals (title, target_date, sort)
    VALUES (${title}, ${DATE_RE.test(date) ? date : null}, (SELECT COALESCE(MAX(sort), 0) + 1 FROM goals))`;
  refreshAll();
}

export async function updateGoal(id: number, title: string, date: string) {
  await requireAuth();
  const clean = title.trim().slice(0, 200);
  if (!Number.isInteger(id) || !clean) return;
  const sql = await getDb();
  const [goal] = await sql<{ setting_key: string | null }[]>`SELECT setting_key FROM goals WHERE id = ${id}`;
  if (!goal) return;
  await sql`UPDATE goals SET title = ${clean} WHERE id = ${id}`;
  if (!DATE_RE.test(date) && date !== "") return;
  // A goal linked to a setting keeps its date there, where the rest of the app reads it.
  if (goal.setting_key && DATE_RE.test(date)) await setSetting(goal.setting_key, date);
  else await sql`UPDATE goals SET target_date = ${DATE_RE.test(date) ? date : null} WHERE id = ${id}`;
  refreshAll();
}

export async function setGoalDone(id: number, done: boolean) {
  await requireAuth();
  if (!Number.isInteger(id)) return;
  const sql = await getDb();
  await sql`UPDATE goals SET done = ${done ? 1 : 0} WHERE id = ${id}`;
  refreshAll();
}

export async function deleteGoal(id: number) {
  await requireAuth();
  if (!Number.isInteger(id)) return;
  const sql = await getDb();
  await sql`DELETE FROM goals WHERE id = ${id}`;
  refreshAll();
}

// ---------- settings ----------
/** The DE | EN switch in the menu. */
export async function setLanguage(lang: string) {
  await requireAuth();
  if (lang !== "de" && lang !== "en") return;
  await setSetting("ui_language", lang);
  refreshAll();
}

export async function saveSettings(form: FormData) {
  await requireAuth();
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const v = str(form, key);
    if (key === "ui_language" && v !== "de" && v !== "en") continue;
    if (v) await setSetting(key, v.slice(0, 100));
  }
  refreshAll();
}

// ---------- AI settings (OpenRouter key and model) ----------
export interface AiSettingsState {
  ok?: boolean;
  message?: string;
}

function describeKeyCheck(check: KeyCheck): string {
  if (check.status === "valid") {
    const parts = ["Key works ✓"];
    if (typeof check.usage === "number") parts.push(`used so far: $${check.usage.toFixed(2)}`);
    if (typeof check.limitRemaining === "number") parts.push(`remaining on this key: $${check.limitRemaining.toFixed(2)}`);
    return parts.join(" · ");
  }
  if (check.status === "invalid") return "OpenRouter rejected this key.";
  return `Could not verify the key (${check.reason}).`;
}

export async function updateAiSettings(_prev: AiSettingsState, form: FormData): Promise<AiSettingsState> {
  await requireAuth();
  const intent = str(form, "intent");

  if (intent === "remove") {
    await deleteSetting("openrouter_api_key");
    refreshAll();
    return { ok: true, message: "Key removed from the app." };
  }

  if (intent === "test") {
    const current = await openRouterKey();
    if (!current) return { ok: false, message: "No key saved yet." };
    const check = await checkKey(current.key);
    return { ok: check.status === "valid", message: describeKeyCheck(check) };
  }

  // Save: validate everything first, then store.
  const key = str(form, "api_key");
  const model = str(form, "model");

  if (model) {
    if (model.length > 150 || !MODEL_ID_RE.test(model)) return { ok: false, message: "That model name is not valid." };
    const { models, live } = await listModels();
    if (live && !models.some((m) => m.id === model)) {
      return {
        ok: false,
        message: "This model is not available on OpenRouter with structured outputs. Pick one from the list.",
      };
    }
  }

  let keyMessage = "";
  if (key) {
    if (key.includes(" ") || key.length < 20 || key.length > 300) {
      return { ok: false, message: "That doesn't look like an OpenRouter key (it should start with sk-or-)." };
    }
    const check = await checkKey(key);
    if (check.status === "invalid") {
      return {
        ok: false,
        message: "OpenRouter rejected this key, so it was not saved. Check that you copied it completely.",
      };
    }
    await setSetting("openrouter_api_key", key);
    keyMessage = ` ${describeKeyCheck(check)}`;
  }
  if (model) await setSetting("ai_model", model);

  refreshAll();
  return { ok: true, message: `${(await getT()).t("common.saved")}${keyMessage}` };
}

// ---------- writing journal ----------
export interface CorrectState {
  error?: string;
  writingId?: number;
}

export async function submitWriting(_prev: CorrectState, form: FormData): Promise<CorrectState> {
  await requireAuth();
  const text = str(form, "text");
  const topic = str(form, "topic");
  if (text.length < 3) return { error: (await getT()).t("write.empty") };
  if (text.length > 4000) return { error: (await getT()).t("write.tooLong") };
  if (!(await hasApiKey())) return { error: (await getT()).t("write.needKey") };
  const examTask = findWritingTask(str(form, "task_id"));

  let targetWords: string[] = [];
  try {
    const parsed: unknown = JSON.parse(str(form, "target_words") || "[]");
    if (Array.isArray(parsed)) targetWords = parsed.filter((w): w is string => typeof w === "string").map((w) => w.slice(0, 100)).slice(0, 8);
  } catch {
    // ignore a malformed list
  }

  const settings = await getSettings();
  try {
    const c = await correctGerman({
      text,
      topic,
      targetWords,
      examTask,
      level: settings.current_level || "A1",
      explanationLanguage: settings.explanation_language || "English",
    });
    const sql = await getDb();
    const writingId = await sql.begin(async (tx) => {
      const [{ id }] = await tx<{ id: number }[]>`
        INSERT INTO writings (topic, original, corrected, better_version, summary, cefr)
        VALUES (${topic}, ${text}, ${c.corrected_text}, ${c.better_version}, ${c.summary}, ${c.cefr_estimate})
        RETURNING id`;
      for (const e of c.errors) {
        await tx`
          INSERT INTO mistakes (writing_id, category, original, correction, explanation)
          VALUES (${id}, ${e.category}, ${e.original}, ${e.correction}, ${e.explanation})`;
      }
      return id;
    });
    // The correction is saved: a failed word must not show an error, or the text would be sent again
    // and its mistakes counted twice.
    try {
      for (const w of c.new_words.slice(0, 5)) await addWord(w, "correction", writingId);
    } catch (error) {
      console.error(error);
    }
    refreshAll();
    return { writingId };
  } catch (error) {
    if (error instanceof CorrectionError) return { error: error.message };
    console.error(error);
    return { error: (await getT()).t("write.failed") };
  }
}
