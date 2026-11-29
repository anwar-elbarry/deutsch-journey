import "server-only";
import { getDb } from "./db";
import { addDays, daysBetween, today } from "./dates";
import { minutesByCategory, minutesByDay, mistakeStats, nextCheckpoint, nicosStats, num, streak } from "./queries";
import { schedule, type Grade } from "./srs";

// Database rows are copied into plain objects so they can be passed to client components.
function plain<T>(rows: unknown[]): T[] {
  return rows.map((r) => ({ ...(r as object) })) as T[];
}

// =====================================================================
// Vocabulary trainer
// =====================================================================

export interface VocabCard {
  id: number;
  german: string;
  meaning: string;
  due_date: string | null;
  interval_days: number;
  ease: number;
  reps: number;
  lapses: number;
  last_reviewed: string | null;
  created_at: string;
}

/** New cards introduced per day, so a big backlog doesn't arrive all at once. */
export const NEW_CARDS_PER_DAY = 20;
const SESSION_LIMIT = 60;

export function getVocabList(): VocabCard[] {
  return plain<VocabCard>(getDb().prepare("SELECT * FROM vocab ORDER BY id DESC").all());
}

export interface VocabStats {
  total: number;
  due: number;
  fresh: number;
  learned: number;
  reviewedToday: number;
}

export function vocabStats(): VocabStats {
  const db = getDb();
  const d0 = today();
  const one = (sql: string, ...args: (string | number)[]) => (db.prepare(sql).get(...args) as { n: number }).n;
  return {
    total: one("SELECT COUNT(*) AS n FROM vocab"),
    due: one("SELECT COUNT(*) AS n FROM vocab WHERE due_date IS NOT NULL AND due_date <= ?", d0),
    fresh: one("SELECT COUNT(*) AS n FROM vocab WHERE due_date IS NULL"),
    learned: one("SELECT COUNT(*) AS n FROM vocab WHERE interval_days >= 21"),
    reviewedToday: one("SELECT COUNT(*) AS n FROM vocab_reviews WHERE date = ?", d0),
  };
}

/** Cards for today's session: reviews that are due first, then new cards up to the daily limit. */
export function dueCards(): VocabCard[] {
  const db = getDb();
  const d0 = today();
  const due = plain<VocabCard>(
    db
      .prepare("SELECT * FROM vocab WHERE due_date IS NOT NULL AND due_date <= ? ORDER BY due_date, id LIMIT ?")
      .all(d0, SESSION_LIMIT),
  );
  const introducedToday = (
    db
      .prepare(
        "SELECT COUNT(*) AS n FROM (SELECT vocab_id FROM vocab_reviews GROUP BY vocab_id HAVING MIN(date) = ?)",
      )
      .get(d0) as { n: number }
  ).n;
  const room = Math.max(0, Math.min(NEW_CARDS_PER_DAY - introducedToday, SESSION_LIMIT - due.length));
  const fresh = plain<VocabCard>(db.prepare("SELECT * FROM vocab WHERE due_date IS NULL ORDER BY id LIMIT ?").all(room));
  return [...due, ...fresh];
}

export function addVocab(german: string, meaning: string): boolean {
  const res = getDb().prepare("INSERT OR IGNORE INTO vocab (german, meaning) VALUES (?, ?)").run(german, meaning);
  return Number(res.changes) > 0;
}

export function deleteVocab(id: number): void {
  getDb().prepare("DELETE FROM vocab WHERE id = ?").run(id);
}

export function reviewVocab(id: number, grade: Grade): void {
  const db = getDb();
  const card = db.prepare("SELECT * FROM vocab WHERE id = ?").get(id) as unknown as VocabCard | undefined;
  if (!card) return;
  const d0 = today();
  const next = schedule(
    { interval: card.interval_days, ease: card.ease, reps: card.reps, lapses: card.lapses },
    grade,
  );
  db.prepare(
    "UPDATE vocab SET interval_days = ?, ease = ?, reps = ?, lapses = ?, due_date = ?, last_reviewed = ? WHERE id = ?",
  ).run(next.interval, next.ease, next.reps, next.lapses, addDays(d0, next.interval), d0, id);
  db.prepare("INSERT INTO vocab_reviews (vocab_id, date, grade) VALUES (?, ?, ?)").run(id, d0, grade);
}

// =====================================================================
// Mistake drills
// =====================================================================

export interface DrillItem {
  sentence: string;
  hint: string;
  answer: string;
  alternatives: string[];
  explanation: string;
}

export interface Drill {
  id: number;
  created_at: string;
  category: string;
  title: string;
  rule: string;
  items: DrillItem[];
  answers: string[] | null;
  score: number | null;
  total: number;
  completed_at: string | null;
}

interface DrillRow extends Omit<Drill, "items" | "answers"> {
  items_json: string;
  answers_json: string | null;
}

function toDrill(row: DrillRow): Drill {
  const { items_json, answers_json, ...rest } = row;
  return { ...rest, items: JSON.parse(items_json), answers: answers_json ? JSON.parse(answers_json) : null };
}

export function getDrill(id: number): Drill | undefined {
  const row = getDb().prepare("SELECT * FROM drills WHERE id = ?").get(id) as unknown as DrillRow | undefined;
  return row ? toDrill({ ...row }) : undefined;
}

export function getDrills(limit = 15): Drill[] {
  return plain<DrillRow>(getDb().prepare("SELECT * FROM drills ORDER BY id DESC LIMIT ?").all(limit)).map(toDrill);
}

export function saveDrill(category: string, title: string, rule: string, items: DrillItem[]): number {
  const res = getDb()
    .prepare("INSERT INTO drills (category, title, rule, items_json, total) VALUES (?, ?, ?, ?, ?)")
    .run(category, title, rule, JSON.stringify(items), items.length);
  return Number(res.lastInsertRowid);
}

export function deleteDrill(id: number): void {
  getDb().prepare("DELETE FROM drills WHERE id = ?").run(id);
}

/** Answers are compared without punctuation and extra spaces. Capital letters count: they matter in German. */
function normalize(s: string): string {
  return s
    .normalize("NFC")
    .replace(/[.,!?;:"„“”‚‘’']/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isCorrect(item: DrillItem, answer: string): boolean {
  const given = normalize(answer);
  if (!given) return false;
  return [item.answer, ...item.alternatives].some((a) => normalize(a) === given);
}

export function completeDrill(id: number, answers: string[]): void {
  const drill = getDrill(id);
  if (!drill || drill.completed_at) return;
  const given = drill.items.map((_, i) => (answers[i] ?? "").slice(0, 300));
  const score = drill.items.filter((item, i) => isCorrect(item, given[i])).length;
  getDb()
    .prepare("UPDATE drills SET answers_json = ?, score = ?, completed_at = datetime('now') WHERE id = ?")
    .run(JSON.stringify(given), score, id);
}

/** The learner's own recent mistakes of one type, as examples for the exercise generator. */
export function recentMistakes(category: string, limit = 8): { original: string; correction: string }[] {
  return plain(
    getDb()
      .prepare("SELECT original, correction FROM mistakes WHERE category = ? ORDER BY id DESC LIMIT ?")
      .all(category, limit),
  );
}

// =====================================================================
// Weekly review
// =====================================================================

export interface WeekStats {
  from: string;
  to: string;
  germanMinutes: number;
  previousGermanMinutes: number;
  /** Weekly target: the daily goal on five days (Saturday is review, Sunday is rest). */
  targetMinutes: number;
  daysStudied: number;
  streak: number;
  byCategory: { category: string; minutes: number }[];
  lessons: number;
  nicosDone: number;
  nicosTotal: number;
  nicosPacePerDay: number;
  nicosNeededPerDay: number;
  /** Positive: days ahead of the target date. Negative: days behind. Null: no lessons logged yet. */
  nicosDaysAhead: number | null;
  blocksDone: number;
  tasksDone: string[];
  tasksOverdue: string[];
  nextCheckpoint: { title: string; due: string | null } | null;
  writings: number;
  mistakes: { category: string; n: number }[];
  vocabReviews: number;
  vocabAdded: number;
  vocabDue: number;
  drillsDone: number;
  /** Average drill score in percent, or null when no drill was finished. */
  drillAverage: number | null;
  daysToB1: number;
}

/** Numbers for the seven days ending today. */
export function weekStats(settings: Record<string, string>): WeekStats {
  const db = getDb();
  const to = today();
  const from = addDays(to, -6);
  const prevFrom = addDays(from, -7);
  const prevTo = addDays(from, -1);
  const one = (sql: string, ...args: (string | number)[]) => (db.prepare(sql).get(...args) as { n: number | null }).n ?? 0;
  const sum = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0);

  const days = minutesByDay(from, to, true);
  const streakMin = num(settings, "streak_min_minutes", 60);
  const nicos = nicosStats(settings);
  const checkpoint = nextCheckpoint();
  const drill = db
    .prepare(
      "SELECT COUNT(*) AS n, AVG(100.0 * score / total) AS avg FROM drills WHERE completed_at IS NOT NULL AND date(completed_at) BETWEEN ? AND ?",
    )
    .get(from, to) as { n: number; avg: number | null };
  const titles = (sql: string, ...args: string[]) => (db.prepare(sql).all(...args) as { title: string }[]).map((r) => r.title);

  return {
    from,
    to,
    germanMinutes: Math.round(sum(days)),
    previousGermanMinutes: Math.round(sum(minutesByDay(prevFrom, prevTo, true))),
    targetMinutes: num(settings, "daily_goal_minutes", 300) * 5,
    daysStudied: [...days.values()].filter((m) => m >= streakMin).length,
    streak: streak(streakMin),
    byCategory: minutesByCategory(from, to).map((c) => ({ category: c.category, minutes: Math.round(c.m) })),
    lessons: one("SELECT SUM(count) AS n FROM lesson_log WHERE date BETWEEN ? AND ?", from, to),
    nicosDone: nicos.done,
    nicosTotal: nicos.total,
    nicosPacePerDay: Math.round(nicos.pacePerDay * 10) / 10,
    nicosNeededPerDay: Math.round(nicos.neededPerDay * 10) / 10,
    nicosDaysAhead: nicos.daysAheadOfTarget,
    blocksDone: one("SELECT COUNT(*) AS n FROM day_checks WHERE date BETWEEN ? AND ?", from, to),
    tasksDone: titles("SELECT title FROM tasks WHERE status = 'done' AND date(done_at) BETWEEN ? AND ?", from, to),
    tasksOverdue: titles("SELECT title FROM tasks WHERE status != 'done' AND due_date < ? ORDER BY due_date LIMIT 10", to),
    nextCheckpoint: checkpoint ? { title: checkpoint.title, due: checkpoint.due_date } : null,
    writings: one("SELECT COUNT(*) AS n FROM writings WHERE date(created_at) BETWEEN ? AND ?", from, to),
    mistakes: mistakeStats(7),
    vocabReviews: one("SELECT COUNT(*) AS n FROM vocab_reviews WHERE date BETWEEN ? AND ?", from, to),
    vocabAdded: one("SELECT COUNT(*) AS n FROM vocab WHERE date(created_at) BETWEEN ? AND ?", from, to),
    vocabDue: one("SELECT COUNT(*) AS n FROM vocab WHERE due_date IS NULL OR due_date <= ?", to),
    drillsDone: drill.n,
    drillAverage: drill.avg === null ? null : Math.round(drill.avg),
    daysToB1: daysBetween(to, settings.b1_exam_date || to),
  };
}

export interface ReviewAction {
  title: string;
  category: string;
  reason: string;
  /** True once the action was turned into a task. */
  added?: boolean;
}

export interface WeeklyReview {
  id: number;
  created_at: string;
  week_start: string;
  week_end: string;
  stats: WeekStats;
  summary: string;
  wentWell: string[];
  improve: string[];
  actions: ReviewAction[];
}

interface ReviewRow {
  id: number;
  created_at: string;
  week_start: string;
  week_end: string;
  stats_json: string;
  summary: string;
  went_well_json: string;
  improve_json: string;
  actions_json: string;
}

function toReview(r: ReviewRow): WeeklyReview {
  return {
    id: r.id,
    created_at: r.created_at,
    week_start: r.week_start,
    week_end: r.week_end,
    stats: JSON.parse(r.stats_json),
    summary: r.summary,
    wentWell: JSON.parse(r.went_well_json),
    improve: JSON.parse(r.improve_json),
    actions: JSON.parse(r.actions_json),
  };
}

export function getReviews(limit = 12): WeeklyReview[] {
  return plain<ReviewRow>(getDb().prepare("SELECT * FROM weekly_reviews ORDER BY id DESC LIMIT ?").all(limit)).map(toReview);
}

export function getReview(id: number): WeeklyReview | undefined {
  const row = getDb().prepare("SELECT * FROM weekly_reviews WHERE id = ?").get(id) as unknown as ReviewRow | undefined;
  return row ? toReview({ ...row }) : undefined;
}

export function saveReview(
  stats: WeekStats,
  review: { summary: string; wentWell: string[]; improve: string[]; actions: ReviewAction[] },
): number {
  const res = getDb()
    .prepare(
      "INSERT INTO weekly_reviews (week_start, week_end, stats_json, summary, went_well_json, improve_json, actions_json) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .run(
      stats.from,
      stats.to,
      JSON.stringify(stats),
      review.summary,
      JSON.stringify(review.wentWell),
      JSON.stringify(review.improve),
      JSON.stringify(review.actions),
    );
  return Number(res.lastInsertRowid);
}

export function setReviewActions(id: number, actions: ReviewAction[]): void {
  getDb().prepare("UPDATE weekly_reviews SET actions_json = ? WHERE id = ?").run(JSON.stringify(actions), id);
}

export function deleteReview(id: number): void {
  getDb().prepare("DELETE FROM weekly_reviews WHERE id = ?").run(id);
}

/** Days since the last AI review, or null if there is none yet. */
export function daysSinceLastReview(): number | null {
  const row = getDb().prepare("SELECT MAX(week_end) AS d FROM weekly_reviews").get() as { d: string | null };
  return row.d ? daysBetween(row.d, today()) : null;
}
