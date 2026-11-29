"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { today } from "@/lib/dates";
import { AUTH_COOKIE, checkPassword, requireAuth, sessionToken } from "@/lib/auth";
import { correctGerman, CorrectionError, hasApiKey } from "@/lib/claude";
import { getSettings } from "@/lib/queries";
import { DEFAULT_SETTINGS, STUDY_CATEGORIES } from "@/lib/seed";

const CATEGORY_KEYS = new Set<string>(STUDY_CATEGORIES.map((c) => c.key));
const TASK_CATEGORIES = new Set(["german", "electrical", "applications", "visa"]);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function str(form: FormData, key: string): string {
  return String(form.get(key) ?? "").trim();
}

function refreshAll() {
  revalidatePath("/", "layout");
}

// ---------- auth ----------
export async function login(_prev: string | null, form: FormData): Promise<string | null> {
  if (!checkPassword(str(form, "password"))) return "Falsches Passwort (wrong password).";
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
export async function toggleBlock(blockId: number, date: string) {
  await requireAuth();
  if (!DATE_RE.test(date)) return;
  const db = getDb();
  const block = db.prepare("SELECT * FROM schedule_blocks WHERE id = ?").get(blockId) as
    | { start_time: string; end_time: string; activity: string; category: string }
    | undefined;
  if (!block) return;
  // Ticking a block also logs its planned duration as a study session (unticking removes it).
  const tag = `Plan: ${block.activity} #${blockId}`;
  const exists = db.prepare("SELECT 1 FROM day_checks WHERE date = ? AND block_id = ?").get(date, blockId);
  if (exists) {
    db.prepare("DELETE FROM day_checks WHERE date = ? AND block_id = ?").run(date, blockId);
    db.prepare("DELETE FROM sessions WHERE date = ? AND note = ?").run(date, tag);
  } else {
    db.prepare("INSERT INTO day_checks (date, block_id) VALUES (?, ?)").run(date, blockId);
    const [sh, sm] = block.start_time.split(":").map(Number);
    const [eh, em] = block.end_time.split(":").map(Number);
    const minutes = eh * 60 + em - (sh * 60 + sm);
    if (minutes > 0) {
      db.prepare("INSERT INTO sessions (date, category, minutes, note) VALUES (?, ?, ?, ?)").run(
        date,
        block.category,
        minutes,
        tag,
      );
    }
  }
  refreshAll();
}

export async function addBlock(form: FormData) {
  await requireAuth();
  const start = str(form, "start");
  const end = str(form, "end");
  const activity = str(form, "activity");
  const category = str(form, "category");
  if (!activity || !/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end) || !CATEGORY_KEYS.has(category)) return;
  getDb()
    .prepare("INSERT INTO schedule_blocks (start_time, end_time, activity, detail, category) VALUES (?, ?, ?, ?, ?)")
    .run(start, end, activity, str(form, "detail"), category);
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
    if (v) ins.run(key, v.slice(0, 100));
  }
  refreshAll();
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
  if (text.length < 3) return { error: "Schreib etwas! (Write something first.)" };
  if (text.length > 4000) return { error: "Text is too long (max 4,000 characters)." };
  if (!hasApiKey()) return { error: "No API key set. Add ANTHROPIC_API_KEY to your .env file and restart the app." };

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
    const insV = db.prepare("INSERT OR IGNORE INTO vocab (german, meaning, writing_id) VALUES (?, ?, ?)");
    for (const w of c.new_words.slice(0, 5)) insV.run(w.german, w.meaning, writingId);
    refreshAll();
    return { writingId };
  } catch (error) {
    if (error instanceof CorrectionError) return { error: error.message };
    console.error(error);
    return { error: "Something went wrong while correcting. Check the server logs." };
  }
}
