import "server-only";
import { cache } from "react";
import { getDb, plain } from "./db";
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

export interface Goal {
  id: number;
  title: string;
  /** The goal's date: from its setting when it has one (e.g. b1_exam_date), else its own. */
  date: string | null;
  setting_key: string | null;
  progress: string | null;
  done: number;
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

const GERMAN_KEYS: string[] = STUDY_CATEGORIES.filter((c) => c.german).map((c) => c.key);

// ---------- settings ----------
const SECRET_KEYS = ["openrouter_api_key"];

/**
 * Every setting row, read once per request: the layouts and the page all need the settings,
 * and each read would otherwise be another round trip to the database.
 */
const allSettings = cache(async (): Promise<Map<string, string>> => {
  const sql = await getDb();
  const rows = await sql<{ key: string; value: string }[]>`SELECT key, value FROM settings`;
  return new Map(rows.map((r) => [r.key, r.value]));
});

/** All settings except secrets (API keys), so this is safe to use anywhere in pages. */
export async function getSettings(): Promise<Record<string, string>> {
  return Object.fromEntries([...(await allSettings())].filter(([key]) => !SECRET_KEYS.includes(key)));
}

/** Server-side only: never send the returned value to the browser. */
export async function getSecret(key: string): Promise<string | null> {
  return (await allSettings()).get(key) || null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const sql = await getDb();
  await sql`INSERT INTO settings (key, value) VALUES (${key}, ${value}) ON CONFLICT (key) DO UPDATE SET value = excluded.value`;
}

export async function deleteSetting(key: string): Promise<void> {
  const sql = await getDb();
  await sql`DELETE FROM settings WHERE key = ${key}`;
}

export function num(settings: Record<string, string>, key: string, fallback: number): number {
  const v = Number(settings[key]);
  return Number.isFinite(v) && v > 0 ? v : fallback;
}

// ---------- phases & tasks ----------
export async function getPhases(): Promise<Phase[]> {
  const sql = await getDb();
  return plain<Phase>(
    await sql`
      SELECT p.*, COUNT(t.id)::int AS total, COUNT(t.id) FILTER (WHERE t.status = 'done')::int AS done
      FROM phases p LEFT JOIN tasks t ON t.phase_key = p.key
      GROUP BY p.key ORDER BY p.sort`,
  );
}

export async function getTasks(): Promise<Task[]> {
  const sql = await getDb();
  return plain<Task>(await sql`SELECT * FROM tasks ORDER BY due_date IS NULL, due_date, sort, id`);
}

export function currentPhase(phases: Phase[], d = today()): Phase | undefined {
  return (
    phases.find((p) => p.start_date <= d && d <= p.end_date) ??
    (phases.length && d < phases[0].start_date ? phases[0] : undefined)
  );
}

export async function nextCheckpoint(): Promise<Task | undefined> {
  const sql = await getDb();
  const [row] = plain<Task>(
    await sql`SELECT * FROM tasks WHERE checkpoint = 1 AND status <> 'done' ORDER BY due_date, sort LIMIT 1`,
  );
  return row;
}

/** Open tasks, soonest first; tasks without a date come last. */
export async function openTasks(limit = 1000): Promise<Task[]> {
  const sql = await getDb();
  return plain<Task>(
    await sql`
      SELECT * FROM tasks WHERE status <> 'done'
      ORDER BY due_date IS NULL, due_date, sort, id LIMIT ${limit}`,
  );
}

/** Done tasks, most recent first. */
export async function doneTasks(): Promise<Task[]> {
  const sql = await getDb();
  return plain<Task>(await sql`SELECT * FROM tasks WHERE status = 'done' ORDER BY done_at DESC NULLS LAST, id DESC`);
}

/** Goals with their dates, open ones first and then by date. */
export async function getGoals(settings: Record<string, string>): Promise<Goal[]> {
  const sql = await getDb();
  const rows = await sql<(Omit<Goal, "date"> & { target_date: string | null })[]>`
    SELECT id, title, target_date, setting_key, progress, done FROM goals ORDER BY sort, id`;
  return rows
    .map(({ target_date, ...g }) => ({ ...g, date: (g.setting_key ? settings[g.setting_key] : target_date) || null }))
    .sort((a, b) => a.done - b.done || (a.date ?? "9999").localeCompare(b.date ?? "9999"));
}

// ---------- daily plan ----------
export async function getBlocks(): Promise<Block[]> {
  const sql = await getDb();
  return plain<Block>(
    await sql`
      SELECT id, activity, detail, category, suggested_minutes, days, active_from, active_until
      FROM schedule_blocks ORDER BY sort, id`,
  );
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
export async function blocksForDate(date: string, all?: Block[]): Promise<Block[]> {
  return (all ?? (await getBlocks())).filter((b) => isActiveOn(b, date));
}

export interface WeekRow {
  activity: string;
  category: string;
  suggested: number;
  logged: number;
}

/** The current week (Monday to Sunday): suggested and logged minutes per activity of the plan. */
/** Timer categories without a block of their own count for the closest block. */
const BLOCK_ALIAS: Record<string, string> = { lesen: "hoeren", grammatik: "nicos" };

/**
 * Time logged without a block (timer, vocabulary trainer) counts for the day's blocks of the same
 * category: it fills each block up to its suggestion in plan order, and the rest goes to the last one.
 */
export function assignFreeTime(
  blocks: Block[],
  direct: Map<number, number>,
  free: Map<string, number>,
): Map<number, number> {
  const out = new Map<number, number>();
  for (const [category, minutes] of free) {
    let left = minutes;
    let candidates = blocks.filter((b) => b.category === category);
    if (candidates.length === 0 && BLOCK_ALIAS[category]) candidates = blocks.filter((b) => b.category === BLOCK_ALIAS[category]);
    candidates.forEach((b, i) => {
      if (left <= 0) return;
      const room = Math.max(0, b.suggested_minutes - (direct.get(b.id) ?? 0) - (out.get(b.id) ?? 0));
      const give = i === candidates.length - 1 ? left : Math.min(room, left);
      if (give > 0) out.set(b.id, (out.get(b.id) ?? 0) + give);
      left -= give;
    });
  }
  return out;
}

/** Minutes logged without a block on one day, by category. */
export async function freeMinutes(date: string): Promise<Map<string, number>> {
  const sql = await getDb();
  const rows = await sql<{ category: string; m: number }[]>`
    SELECT category, SUM(minutes) AS m FROM sessions WHERE date = ${date} AND block_id IS NULL GROUP BY category`;
  return new Map(rows.map((r) => [r.category, r.m]));
}

export async function weekPlan(date: string): Promise<{ from: string; to: string; rows: WeekRow[] }> {
  const sql = await getDb();
  const from = addDays(date, 1 - isoWeekday(date));
  const to = addDays(from, 6);
  const [all, sessions] = await Promise.all([
    getBlocks(),
    sql<{ date: string; block_id: number | null; category: string; note: string; m: number }[]>`
      SELECT date, block_id, category, note, SUM(minutes) AS m FROM sessions
      WHERE date BETWEEN ${from} AND ${to} GROUP BY date, block_id, category, note`,
  ]);
  const byId = new Map(all.map((b) => [b.id, b]));
  const rows = new Map<string, WeekRow>();
  const row = (b: Pick<Block, "activity" | "category">) => {
    const r = rows.get(b.activity) ?? { activity: b.activity, category: b.category, suggested: 0, logged: 0 };
    rows.set(b.activity, r);
    return r;
  };
  for (let i = 0; i < 7; i++) {
    const day = addDays(from, i);
    const dayBlocks = await blocksForDate(day, all);
    for (const b of dayBlocks) row(b).suggested += b.suggested_minutes;
    const direct = new Map<number, number>();
    const free = new Map<string, number>();
    for (const l of sessions) {
      if (l.date !== day) continue;
      const block = l.block_id !== null ? byId.get(l.block_id) : undefined;
      // A block that was deleted or replaced: its time still counts under the activity's name.
      const gone = l.block_id !== null && !block ? /^Plan: (.+) #\d+$/.exec(l.note) : null;
      if (block) {
        direct.set(block.id, (direct.get(block.id) ?? 0) + l.m);
        row(block).logged += l.m;
      } else if (gone) {
        row({ activity: gone[1], category: l.category }).logged += l.m;
      } else {
        free.set(l.category, (free.get(l.category) ?? 0) + l.m);
      }
    }
    for (const [id, m] of assignFreeTime(dayBlocks, direct, free)) row(byId.get(id)!).logged += m;
  }
  return { from, to, rows: [...rows.values()] };
}

/** Minutes logged today for each block of the daily plan. A block counts as done once time is logged. */
export async function blockMinutes(date: string): Promise<Map<number, number>> {
  const sql = await getDb();
  const rows = await sql<{ block_id: number; m: number }[]>`
    SELECT block_id, SUM(minutes) AS m FROM sessions WHERE date = ${date} AND block_id IS NOT NULL GROUP BY block_id`;
  return new Map(rows.map((r) => [r.block_id, r.m]));
}

// ---------- study sessions ----------
export async function sessionsForDate(date: string): Promise<Session[]> {
  const sql = await getDb();
  return plain<Session>(await sql`SELECT * FROM sessions WHERE date = ${date} ORDER BY created_at DESC, id DESC`);
}

export async function minutesByDay(from: string, to: string, germanOnly = false): Promise<Map<string, number>> {
  const sql = await getDb();
  const rows = await sql<{ date: string; m: number }[]>`
    SELECT date, SUM(minutes) AS m FROM sessions
    WHERE date BETWEEN ${from} AND ${to} ${germanOnly ? sql`AND category IN ${sql(GERMAN_KEYS)}` : sql``}
    GROUP BY date`;
  return new Map(rows.map((r) => [r.date, r.m]));
}

export async function minutesByCategory(
  from: string,
  to: string,
  germanOnly = false,
): Promise<{ category: string; m: number }[]> {
  const sql = await getDb();
  return plain(
    await sql`
      SELECT category, SUM(minutes) AS m FROM sessions
      WHERE date BETWEEN ${from} AND ${to} ${germanOnly ? sql`AND category IN ${sql(GERMAN_KEYS)}` : sql``}
      GROUP BY category ORDER BY m DESC`,
  );
}

export async function totalGermanMinutes(): Promise<number> {
  const sql = await getDb();
  const [r] = await sql<{ m: number }[]>`
    SELECT COALESCE(SUM(minutes), 0)::float8 AS m FROM sessions WHERE category IN ${sql(GERMAN_KEYS)}`;
  return r.m;
}

/** Consecutive days with at least `minMinutes` of German, ending today (or yesterday if today isn't done yet). */
export async function streak(minMinutes: number): Promise<number> {
  const d0 = today();
  const byDay = await minutesByDay(addDays(d0, -400), d0, true);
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
  /** At least one lesson was logged in the app. */
  started: boolean;
  /** The target date is in the past. */
  targetPassed: boolean;
}

export async function nicosStats(settings: Record<string, string>): Promise<NicosStats> {
  const sql = await getDb();
  const total = num(settings, "nicos_total_lessons", 228);
  const targetDate = settings.nicos_target_date || "2027-03-20";
  const d0 = today();
  // Lessons finished before the app was used count towards the total, but not towards the pace.
  const before = Math.max(0, Math.round(Number(settings.nicos_done_before) || 0));
  const [stats] = await sql<{ logged: number; today: number; first: string | null }[]>`
    SELECT COALESCE(SUM(count), 0)::int AS logged,
           COALESCE(SUM(count) FILTER (WHERE date = ${d0}), 0)::int AS today,
           -- The first day that really has lessons (a +1 undone with −1 nets to 0).
           (SELECT MIN(date) FROM (SELECT date FROM lesson_log GROUP BY date HAVING SUM(count) > 0) d) AS first
    FROM lesson_log`;
  const done = before + stats.logged;

  // Pace over the last 14 days (or since the first logged lesson if that's more recent). Today only
  // counts once it has lessons, so the pace doesn't drop every morning and climb during the day.
  let pacePerDay = 0;
  if (stats.first) {
    const end = stats.today > 0 ? d0 : addDays(d0, -1);
    const windowStart = addDays(end, -13);
    const from = stats.first > windowStart ? stats.first : windowStart;
    const span = Math.max(1, daysBetween(from, end) + 1);
    const [{ n: recent }] = await sql<{ n: number }[]>`
      SELECT COALESCE(SUM(count), 0)::int AS n FROM lesson_log WHERE date >= ${from} AND date <= ${end}`;
    pacePerDay = Math.max(0, recent) / span;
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
    todayCount: stats.today,
    started: stats.first !== null,
    targetPassed: daysBetween(d0, targetDate) < 0,
  };
}

/** Lessons logged on each of the last `days` days, newest first (days without lessons count 0). */
export async function lessonsByDay(days = 14): Promise<{ date: string; count: number }[]> {
  const sql = await getDb();
  const d0 = today();
  const from = addDays(d0, 1 - days);
  const rows = await sql<{ date: string; n: number }[]>`
    SELECT date, SUM(count)::int AS n FROM lesson_log WHERE date BETWEEN ${from} AND ${d0} GROUP BY date`;
  const byDate = new Map(rows.map((r) => [r.date, r.n]));
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(d0, -i);
    return { date, count: byDate.get(date) ?? 0 };
  });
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

export async function getWritings(limit = 20): Promise<Writing[]> {
  const sql = await getDb();
  return plain<Writing>(await sql`SELECT * FROM writings ORDER BY id DESC LIMIT ${limit}`);
}

export async function getWriting(id: number): Promise<Writing | undefined> {
  if (!Number.isInteger(id)) return undefined;
  const sql = await getDb();
  const [row] = plain<Writing>(await sql`SELECT * FROM writings WHERE id = ${id}`);
  return row;
}

export async function mistakesFor(writingId: number): Promise<Mistake[]> {
  const sql = await getDb();
  return plain<Mistake>(await sql`SELECT * FROM mistakes WHERE writing_id = ${writingId} ORDER BY id`);
}

export async function mistakeStats(sinceDays = 30): Promise<{ category: string; n: number }[]> {
  const sql = await getDb();
  return plain(
    await sql`
      SELECT category, COUNT(*)::int AS n FROM mistakes
      WHERE created_at >= to_char(now() at time zone 'UTC' - make_interval(days => ${sinceDays}), 'YYYY-MM-DD HH24:MI:SS')
      GROUP BY category ORDER BY n DESC`,
  );
}

export async function vocabCount(): Promise<number> {
  const sql = await getDb();
  const [{ n }] = await sql<{ n: number }[]>`SELECT COUNT(*)::int AS n FROM vocab`;
  return n;
}
