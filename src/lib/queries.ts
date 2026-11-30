import "server-only";
import { getDb } from "./db";
import { addDays, daysBetween, today } from "./dates";
import { STUDY_CATEGORIES } from "./seed";

export interface Phase {
  key: string;
  name: string;
  start_date: string;
  end_date: string;
  sort: number;
  total: number;
  done: number;
}

export interface Task {
  id: number;
  title: string;
  phase_key: string | null;
  category: string;
  due_date: string | null;
  checkpoint: number;
  status: "todo" | "doing" | "done";
  done_at: string | null;
}

export interface Block {
  id: number;
  suggested_minutes: number;
  activity: string;
  detail: string;
  category: string;
  /** ISO weekdays the block appears on, e.g. "135" = Monday, Wednesday, Friday. */
  days: string;
  active_from: string | null;
  active_until: string | null;
}

export interface Session {
  id: number;
  date: string;
  category: string;
  minutes: number;
  note: string;
  created_at: string;
}

const GERMAN_KEYS = STUDY_CATEGORIES.filter((c) => c.german).map((c) => c.key);
const germanFilter = `category IN (${GERMAN_KEYS.map((k) => `'${k}'`).join(",")})`;

// ---------- settings ----------
const SECRET_KEYS = ["openrouter_api_key"];

/** All settings except secrets (API keys), so this is safe to use anywhere in pages. */
export function getSettings(): Record<string, string> {
  const rows = getDb().prepare("SELECT key, value FROM settings").all() as { key: string; value: string }[];
  return Object.fromEntries(rows.filter((r) => !SECRET_KEYS.includes(r.key)).map((r) => [r.key, r.value]));
}

/** Server-side only: never send the returned value to the browser. */
export function getSecret(key: string): string | null {
  const row = getDb().prepare("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | undefined;
  return row?.value || null;
}

export function setSetting(key: string, value: string): void {
  getDb()
    .prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .run(key, value);
}

export function deleteSetting(key: string): void {
  getDb().prepare("DELETE FROM settings WHERE key = ?").run(key);
}

export function num(settings: Record<string, string>, key: string, fallback: number): number {
  const v = Number(settings[key]);
  return Number.isFinite(v) && v > 0 ? v : fallback;
}

// ---------- phases & tasks ----------
export function getPhases(): Phase[] {
  return getDb()
    .prepare(
      `SELECT p.*, COUNT(t.id) AS total, COALESCE(SUM(t.status = 'done'), 0) AS done
       FROM phases p LEFT JOIN tasks t ON t.phase_key = p.key
       GROUP BY p.key ORDER BY p.sort`,
    )
    .all() as unknown as Phase[];
}

export function getTasks(): Task[] {
  return getDb()
    .prepare("SELECT * FROM tasks ORDER BY due_date IS NULL, due_date, sort, id")
    .all()
    .map((r) => ({ ...r })) as unknown as Task[]; // plain objects: rows are passed to client components
}

export function currentPhase(phases: Phase[], d = today()): Phase | undefined {
  return (
    phases.find((p) => p.start_date <= d && d <= p.end_date) ??
    (phases.length && d < phases[0].start_date ? phases[0] : undefined)
  );
}

export function nextCheckpoint(): Task | undefined {
  return getDb()
    .prepare("SELECT * FROM tasks WHERE checkpoint = 1 AND status != 'done' ORDER BY due_date, sort LIMIT 1")
    .get() as unknown as Task | undefined;
}

export function openTasksDueSoon(days = 14): Task[] {
  const limit = addDays(today(), days);
  return getDb()
    .prepare("SELECT * FROM tasks WHERE status != 'done' AND due_date <= ? ORDER BY due_date, sort LIMIT 8")
    .all(limit) as unknown as Task[];
}

// ---------- daily plan ----------
export function getBlocks(): Block[] {
  return getDb()
    .prepare(
      "SELECT id, activity, detail, category, suggested_minutes, days, active_from, active_until FROM schedule_blocks ORDER BY sort, id",
    )
    .all()
    .map((r) => ({ ...r })) as unknown as Block[]; // plain objects: rows are passed to client components
}

/** ISO weekday of a YYYY-MM-DD date: 1 = Monday … 7 = Sunday. */
export function isoWeekday(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return day === 0 ? 7 : day;
}

export function isActiveOn(block: Block, date: string): boolean {
  return (
    block.days.includes(String(isoWeekday(date))) &&
    (!block.active_from || block.active_from <= date) &&
    (!block.active_until || date <= block.active_until)
  );
}

/** The blocks of the plan for one day: right weekday and inside the block's period. */
export function blocksForDate(date: string, all: Block[] = getBlocks()): Block[] {
  return all.filter((b) => isActiveOn(b, date));
}

export interface WeekRow {
  activity: string;
  category: string;
  suggested: number;
  logged: number;
}

/** The current week (Monday to Sunday): suggested and logged minutes per activity of the plan. */
export function weekPlan(date: string): { from: string; to: string; rows: WeekRow[] } {
  const from = addDays(date, 1 - isoWeekday(date));
  const to = addDays(from, 6);
  const all = getBlocks();
  const byId = new Map(all.map((b) => [b.id, b]));
  const rows = new Map<string, WeekRow>();
  const row = (b: Pick<Block, "activity" | "category">) => {
    const r = rows.get(b.activity) ?? { activity: b.activity, category: b.category, suggested: 0, logged: 0 };
    rows.set(b.activity, r);
    return r;
  };
  for (let i = 0; i < 7; i++) for (const b of blocksForDate(addDays(from, i), all)) row(b).suggested += b.suggested_minutes;
  const logged = getDb()
    .prepare("SELECT block_id, SUM(minutes) AS m FROM sessions WHERE block_id IS NOT NULL AND date BETWEEN ? AND ? GROUP BY block_id")
    .all(from, to) as { block_id: number; m: number }[];
  for (const l of logged) {
    const b = byId.get(l.block_id);
    if (b) row(b).logged += l.m;
  }
  return { from, to, rows: [...rows.values()] };
}

/** Minutes logged today for each block of the daily plan. A block counts as done once time is logged. */
export function blockMinutes(date: string): Map<number, number> {
  const rows = getDb()
    .prepare("SELECT block_id, SUM(minutes) AS m FROM sessions WHERE date = ? AND block_id IS NOT NULL GROUP BY block_id")
    .all(date) as { block_id: number; m: number }[];
  return new Map(rows.map((r) => [r.block_id, r.m]));
}

// ---------- study sessions ----------
export function sessionsForDate(date: string): Session[] {
  return getDb()
    .prepare("SELECT * FROM sessions WHERE date = ? ORDER BY created_at DESC")
    .all(date) as unknown as Session[];
}

export function minutesByDay(from: string, to: string, germanOnly = false): Map<string, number> {
  const rows = getDb()
    .prepare(
      `SELECT date, SUM(minutes) AS m FROM sessions WHERE date BETWEEN ? AND ? ${germanOnly ? `AND ${germanFilter}` : ""} GROUP BY date`,
    )
    .all(from, to) as { date: string; m: number }[];
  return new Map(rows.map((r) => [r.date, r.m]));
}

export function minutesByCategory(from: string, to: string): { category: string; m: number }[] {
  return getDb()
    .prepare("SELECT category, SUM(minutes) AS m FROM sessions WHERE date BETWEEN ? AND ? GROUP BY category ORDER BY m DESC")
    .all(from, to) as { category: string; m: number }[];
}

export function totalGermanMinutes(): number {
  const r = getDb().prepare(`SELECT COALESCE(SUM(minutes), 0) AS m FROM sessions WHERE ${germanFilter}`).get() as { m: number };
  return r.m;
}

/** Consecutive days with at least `minMinutes` of German, ending today (or yesterday if today isn't done yet). */
export function streak(minMinutes: number): number {
  const d0 = today();
  const byDay = minutesByDay(addDays(d0, -400), d0, true);
  let d = (byDay.get(d0) ?? 0) >= minMinutes ? d0 : addDays(d0, -1);
  let n = 0;
  while ((byDay.get(d) ?? 0) >= minMinutes) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

// ---------- Nicos Weg progress ----------
export interface NicosStats {
  done: number;
  total: number;
  pacePerDay: number;
  projectedFinish: string | null;
  targetDate: string;
  daysAheadOfTarget: number | null;
  neededPerDay: number;
  todayCount: number;
}

export function nicosStats(settings: Record<string, string>): NicosStats {
  const db = getDb();
  const total = num(settings, "nicos_total_lessons", 228);
  const targetDate = settings.nicos_target_date || "2027-03-15";
  const d0 = today();
  // Lessons finished before the app was used count towards the total, but not towards the pace.
  const before = Math.max(0, Math.round(Number(settings.nicos_done_before) || 0));
  const logged = (db.prepare("SELECT COALESCE(SUM(count), 0) AS n FROM lesson_log").get() as { n: number }).n;
  const done = before + logged;
  const todayCount = (db.prepare("SELECT COALESCE(SUM(count), 0) AS n FROM lesson_log WHERE date = ?").get(d0) as { n: number }).n;
  const first = (db.prepare("SELECT MIN(date) AS d FROM lesson_log").get() as { d: string | null }).d;

  // Pace over the last 14 days (or since the first logged lesson if that's more recent).
  let pacePerDay = 0;
  if (first) {
    const windowStart = addDays(d0, -13);
    const from = first > windowStart ? first : windowStart;
    const span = daysBetween(from, d0) + 1;
    const recent = (db.prepare("SELECT COALESCE(SUM(count), 0) AS n FROM lesson_log WHERE date >= ?").get(from) as { n: number }).n;
    pacePerDay = recent / span;
  }
  const remaining = Math.max(0, total - done);
  const projectedFinish = remaining === 0 ? d0 : pacePerDay > 0 ? addDays(d0, Math.ceil(remaining / pacePerDay)) : null;
  const daysAheadOfTarget = projectedFinish ? daysBetween(projectedFinish, targetDate) : null;
  const daysLeft = Math.max(1, daysBetween(d0, targetDate));
  return {
    done,
    total,
    pacePerDay,
    projectedFinish,
    targetDate,
    daysAheadOfTarget,
    neededPerDay: remaining / daysLeft,
    todayCount,
  };
}

// ---------- writing journal ----------
export interface Writing {
  id: number;
  created_at: string;
  topic: string;
  original: string;
  corrected: string;
  better_version: string;
  summary: string;
  cefr: string;
}

export interface Mistake {
  id: number;
  writing_id: number;
  category: string;
  original: string;
  correction: string;
  explanation: string;
}

export function getWritings(limit = 20): Writing[] {
  return getDb().prepare("SELECT * FROM writings ORDER BY id DESC LIMIT ?").all(limit) as unknown as Writing[];
}

export function getWriting(id: number): Writing | undefined {
  return getDb().prepare("SELECT * FROM writings WHERE id = ?").get(id) as unknown as Writing | undefined;
}

export function mistakesFor(writingId: number): Mistake[] {
  return getDb().prepare("SELECT * FROM mistakes WHERE writing_id = ? ORDER BY id").all(writingId) as unknown as Mistake[];
}

export function mistakeStats(sinceDays = 30): { category: string; n: number }[] {
  return getDb()
    .prepare("SELECT category, COUNT(*) AS n FROM mistakes WHERE created_at >= datetime('now', ?) GROUP BY category ORDER BY n DESC")
    .all(`-${sinceDays} days`) as { category: string; n: number }[];
}

export function vocabCount(): number {
  return (getDb().prepare("SELECT COUNT(*) AS n FROM vocab").get() as { n: number }).n;
}

export function getVocab(): { german: string; meaning: string; created_at: string }[] {
  return getDb().prepare("SELECT german, meaning, created_at FROM vocab ORDER BY id").all() as {
    german: string;
    meaning: string;
    created_at: string;
  }[];
}
