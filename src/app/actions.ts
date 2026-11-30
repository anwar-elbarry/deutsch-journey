"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb, insertPlan } from "@/lib/db";
import { today } from "@/lib/dates";
import { AUTH_COOKIE, checkPassword, requireAuth, sessionToken } from "@/lib/auth";
import { correctGerman, CorrectionError, hasApiKey, openRouterKey } from "@/lib/ai";
import { checkKey, listModels, type KeyCheck } from "@/lib/openrouter";
import { getT } from "@/lib/lang";
import { deleteSetting, getSettings, setSetting } from "@/lib/queries";
import { DEFAULT_SETTINGS, PLAN_BLOCKS, STUDY_CATEGORIES } from "@/lib/seed";
import { addWord } from "@/lib/vocab";

const CATEGORY_KEYS = new Set<string>(STUDY_CATEGORIES.map((c) => c.key));
const TASK_CATEGORIES = new Set(["german", "electrical", "applications", "visa"]);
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
  if (!checkPassword(str(form, "password"))) return getT().t("login.wrong");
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
interface BlockRow {
  activity: string;
  category: string;
}

/** Sets the time spent today on one block of the daily plan. 0 removes it. */
export async function logBlockTime(blockId: number, date: string, minutes: number) {
  await requireAuth();
  if (!DATE_RE.test(date) || !Number.isFinite(minutes) || minutes < 0 || minutes > 600) return;
  const db = getDb();
  const block = db.prepare("SELECT activity, category FROM schedule_blocks WHERE id = ?").get(blockId) as unknown as
    | BlockRow
    | undefined;
  if (!block) return;
  db.prepare("DELETE FROM sessions WHERE date = ? AND block_id = ?").run(date, blockId);
  const rounded = Math.round(minutes);
  if (rounded > 0) {
    db.prepare("INSERT INTO sessions (date, category, minutes, note, block_id) VALUES (?, ?, ?, ?, ?)").run(
      date,
      block.category,
      rounded,
      `Plan: ${block.activity} #${blockId}`,
      blockId,
    );
  }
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
  const db = getDb();
  const { next } = db.prepare("SELECT COALESCE(MAX(sort), -1) + 1 AS next FROM schedule_blocks").get() as { next: number };
  db.prepare(
    "INSERT INTO schedule_blocks (start_time, end_time, activity, detail, category, sort, suggested_minutes, days, active_from, active_until) VALUES ('', '', ?, ?, ?, ?, ?, ?, ?, ?)",
  ).run(b.activity, b.detail, b.category, next, b.minutes, b.days, b.from, b.until);
  refreshAll();
}

export async function updateBlock(blockId: number, form: FormData) {
  await requireAuth();
  const b = blockFields(form);
  if (!b) return;
  getDb()
    .prepare(
      "UPDATE schedule_blocks SET activity = ?, detail = ?, category = ?, suggested_minutes = ?, days = ?, active_from = ?, active_until = ? WHERE id = ?",
    )
    .run(b.activity, b.detail, b.category, b.minutes, b.days, b.from, b.until, blockId);
  refreshAll();
}

/** Replaces the whole plan with the research-based weekly plan. Logged time stays in the study log. */
export async function loadResearchPlan() {
  await requireAuth();
  insertPlan(getDb(), PLAN_BLOCKS);
  refreshAll();
}

export async function deleteBlock(blockId: number) {
  await requireAuth();
  getDb().prepare("DELETE FROM schedule_blocks WHERE id = ?").run(blockId);
  refreshAll();
}

// ---------- Nicos Weg ----------
export async function logLessons(count: number) {
  await requireAuth();
  if (!Number.isInteger(count) || count === 0 || Math.abs(count) > 20) return;
  getDb().prepare("INSERT INTO lesson_log (date, count) VALUES (?, ?)").run(today(), count);
  refreshAll();
}

// ---------- study sessions ----------
export async function logSession(category: string, minutes: number, note = "") {
  await requireAuth();
  if (!CATEGORY_KEYS.has(category) || !Number.isFinite(minutes) || minutes <= 0 || minutes > 600) return;
  getDb()
    .prepare("INSERT INTO sessions (date, category, minutes, note) VALUES (?, ?, ?, ?)")
    .run(today(), category, Math.round(minutes * 10) / 10, note.slice(0, 200));
  refreshAll();
}

export async function logSessionForm(form: FormData) {
  await logSession(str(form, "category"), Number(str(form, "minutes")), str(form, "note"));
}

export async function deleteSession(id: number) {
  await requireAuth();
  getDb().prepare("DELETE FROM sessions WHERE id = ?").run(id);
  refreshAll();
}

// ---------- tasks ----------
export async function addTask(form: FormData) {
  await requireAuth();
  const title = str(form, "title");
  const phase = str(form, "phase") || null;
  const category = str(form, "category");
  const due = str(form, "due");
  if (!title || !TASK_CATEGORIES.has(category)) return;
  getDb()
    .prepare("INSERT INTO tasks (title, phase_key, category, due_date, checkpoint, sort) VALUES (?, ?, ?, ?, ?, 99)")
    .run(title.slice(0, 300), phase, category, DATE_RE.test(due) ? due : null, form.get("checkpoint") ? 1 : 0);
  refreshAll();
}

export async function setTaskStatus(id: number, status: "todo" | "doing" | "done") {
  await requireAuth();
  if (!["todo", "doing", "done"].includes(status)) return;
  getDb()
    .prepare("UPDATE tasks SET status = ?, done_at = CASE WHEN ? = 'done' THEN datetime('now') ELSE NULL END WHERE id = ?")
    .run(status, status, id);
  refreshAll();
}

export async function deleteTask(id: number) {
  await requireAuth();
  getDb().prepare("DELETE FROM tasks WHERE id = ?").run(id);
  refreshAll();
}

// ---------- settings ----------
export async function saveSettings(form: FormData) {
  await requireAuth();
  const ins = getDb().prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const v = str(form, key);
    if (key === "ui_language" && v !== "de" && v !== "en") continue;
    if (v) ins.run(key, v.slice(0, 100));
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
    deleteSetting("openrouter_api_key");
    refreshAll();
    return { ok: true, message: "Key removed from the app." };
  }

  if (intent === "test") {
    const current = openRouterKey();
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
    setSetting("openrouter_api_key", key);
    keyMessage = ` ${describeKeyCheck(check)}`;
  }
  if (model) setSetting("ai_model", model);

  refreshAll();
  return { ok: true, message: `${getT().t("common.saved")}${keyMessage}` };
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
  if (text.length < 3) return { error: getT().t("write.empty") };
  if (text.length > 4000) return { error: "Text is too long (max 4,000 characters)." };
  if (!hasApiKey()) return { error: "No API key set. Add your OpenRouter key in the settings." };

  const settings = getSettings();
  try {
    const c = await correctGerman({
      text,
      topic,
      level: settings.current_level || "A1",
      explanationLanguage: settings.explanation_language || "English",
    });
    const db = getDb();
    const res = db
      .prepare(
        "INSERT INTO writings (topic, original, corrected, better_version, summary, cefr) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .run(topic, text, c.corrected_text, c.better_version, c.summary, c.cefr_estimate);
    const writingId = Number(res.lastInsertRowid);
    const insM = db.prepare(
      "INSERT INTO mistakes (writing_id, category, original, correction, explanation) VALUES (?, ?, ?, ?, ?)",
    );
    for (const e of c.errors) insM.run(writingId, e.category, e.original, e.correction, e.explanation);
    for (const w of c.new_words.slice(0, 5)) addWord(w, "correction", writingId);
    refreshAll();
    return { writingId };
  } catch (error) {
    if (error instanceof CorrectionError) return { error: error.message };
    console.error(error);
    return { error: "Something went wrong while correcting. Check the server logs." };
  }
}
