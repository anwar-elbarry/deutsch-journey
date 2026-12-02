import "server-only";
import { getDb, NOW, plain } from "./db";
import { addDays, daysBetween, today } from "./dates";
import {
  blocksForDate,
  getBlocks,
  minutesByCategory,
  minutesByDay,
  mistakeStats,
  nextCheckpoint,
  nicosStats,
  num,
  streak,
} from "./queries";
import { STUDY_CATEGORIES } from "./seed";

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
  /** AI explanations of the wrong answers, by item index (null until requested). */
  feedback: Record<string, DrillFeedback> | null;
}

export interface DrillFeedback {
  also_correct: boolean;
  explanation: string;
  tip: string;
  /** The learner's answer was counted as right after all. */
  accepted?: boolean;
}

interface DrillRow extends Omit<Drill, "items" | "answers" | "feedback"> {
  items_json: string;
  answers_json: string | null;
  feedback_json: string | null;
}

function toDrill(row: DrillRow): Drill {
  const { items_json, answers_json, feedback_json, ...rest } = row;
  return {
    ...rest,
    items: JSON.parse(items_json),
    answers: answers_json ? JSON.parse(answers_json) : null,
    feedback: feedback_json ? JSON.parse(feedback_json) : null,
  };
}

export async function getDrill(id: number): Promise<Drill | undefined> {
  if (!Number.isInteger(id)) return undefined;
  const sql = await getDb();
  const [row] = plain<DrillRow>(await sql`SELECT * FROM drills WHERE id = ${id}`);
  return row ? toDrill(row) : undefined;
}

export async function getDrills(limit = 15): Promise<Drill[]> {
  const sql = await getDb();
  return plain<DrillRow>(await sql`SELECT * FROM drills ORDER BY id DESC LIMIT ${limit}`).map(toDrill);
}

export async function saveDrill(category: string, title: string, rule: string, items: DrillItem[]): Promise<number> {
  const sql = await getDb();
  const [{ id }] = await sql<{ id: number }[]>`
    INSERT INTO drills (category, title, rule, items_json, total)
    VALUES (${category}, ${title}, ${rule}, ${JSON.stringify(items)}, ${items.length})
    RETURNING id`;
  return id;
}

export async function deleteDrill(id: number): Promise<void> {
  const sql = await getDb();
  await sql`DELETE FROM drills WHERE id = ${id}`;
}

/** Answers are compared without punctuation and extra spaces. Capital letters count: they matter in German. */
function normalize(s: string): string {
  return s
    .normalize("NFC")
    .replace(/[.,!?;:"„“”‚‘’']/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * A gap at the start of the sentence takes a capital letter only because it starts the sentence, so
 * "die" counts for "Die" there (the hints are written in lower case, e.g. "(der/die/das)"). Not in
 * capitalisation drills, where that capital letter is the point of the exercise.
 */
export function isCorrect(item: DrillItem, answer: string, category = ""): boolean {
  const given = normalize(answer);
  if (!given) return false;
  const atStart = item.sentence.trimStart().startsWith("___") && category !== "Groß- / Kleinschreibung";
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return [item.answer, ...item.alternatives].some(
    (a) => normalize(a) === given || (atStart && cap(normalize(a)) === cap(given)),
  );
}

export async function completeDrill(id: number, answers: string[]): Promise<void> {
  const drill = await getDrill(id);
  if (!drill || drill.completed_at) return;
  const given = drill.items.map((_, i) => (answers[i] ?? "").slice(0, 300));
  const score = drill.items.filter((item, i) => isCorrect(item, given[i], drill.category)).length;
  const sql = await getDb();
  await sql`
    UPDATE drills SET answers_json = ${JSON.stringify(given)}, score = ${score}, completed_at = ${sql.unsafe(NOW)}
    WHERE id = ${id} AND completed_at IS NULL`;
}

export async function saveDrillFeedback(id: number, feedback: Record<string, DrillFeedback>): Promise<void> {
  const sql = await getDb();
  await sql`UPDATE drills SET feedback_json = ${JSON.stringify(feedback)} WHERE id = ${id}`;
}

/**
 * Counts an answer the AI judged correct as right: it becomes an accepted alternative of the item,
 * and the score is computed again.
 */
export async function acceptDrillAnswer(id: number, index: number): Promise<void> {
  const drill = await getDrill(id);
  const item = drill?.items[index];
  const given = drill?.answers?.[index]?.trim();
  if (!drill || !item || !given || !drill.feedback?.[index]?.also_correct) return;
  const items = drill.items.map((x, i) => (i === index ? { ...x, alternatives: [...x.alternatives, given] } : x));
  const score = items.filter((x, i) => isCorrect(x, drill.answers?.[i] ?? "", drill.category)).length;
  const feedback = { ...drill.feedback, [index]: { ...drill.feedback[index], accepted: true } };
  const sql = await getDb();
  await sql`
    UPDATE drills SET items_json = ${JSON.stringify(items)}, score = ${score}, feedback_json = ${JSON.stringify(feedback)}
    WHERE id = ${id}`;
}

/** The learner's own recent mistakes of one type, as examples for the exercise generator. */
export async function recentMistakes(category: string, limit = 8): Promise<{ original: string; correction: string }[]> {
  const sql = await getDb();
  return plain(
    await sql`SELECT original, correction FROM mistakes WHERE category = ${category} ORDER BY id DESC LIMIT ${limit}`,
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
export async function weekStats(settings: Record<string, string>): Promise<WeekStats> {
  const sql = await getDb();
  const to = today();
  const from = addDays(to, -6);
  const prevFrom = addDays(from, -7);
  const prevTo = addDays(from, -1);
  const sum = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0);
  const streakMin = num(settings, "streak_min_minutes", 60);
  const titles = (rows: { title: string }[]) => rows.map((r) => r.title);

  const [days, previous, currentStreak, categories, nicos, checkpoint, mistakes, [c], doneRows, overdueRows, blocks] =
    await Promise.all([
      minutesByDay(from, to, true),
      minutesByDay(prevFrom, prevTo, true),
      streak(streakMin),
      minutesByCategory(from, to),
      nicosStats(settings),
      nextCheckpoint(),
      mistakeStats(7),
      sql<
        {
          lessons: number;
          blocks: number;
          writings: number;
          reviews: number;
          added: number;
          due: number;
          drills: number;
          avg: number | null;
        }[]
      >`
        SELECT
          (SELECT COALESCE(SUM(count), 0)::int FROM lesson_log WHERE date BETWEEN ${from} AND ${to}) AS lessons,
          (SELECT COUNT(*)::int FROM (
             SELECT DISTINCT date, block_id FROM sessions WHERE block_id IS NOT NULL AND date BETWEEN ${from} AND ${to}
           ) AS b) AS blocks,
          (SELECT COUNT(*)::int FROM writings WHERE left(created_at, 10) BETWEEN ${from} AND ${to}) AS writings,
          (SELECT COUNT(*)::int FROM vocab_reviews WHERE date BETWEEN ${from} AND ${to}) AS reviews,
          (SELECT COUNT(*)::int FROM vocab WHERE left(created_at, 10) BETWEEN ${from} AND ${to}) AS added,
          (SELECT COUNT(*)::int FROM vocab_cards WHERE due_date IS NULL OR due_date <= ${to}) AS due,
          (SELECT COUNT(*)::int FROM drills
             WHERE completed_at IS NOT NULL AND left(completed_at, 10) BETWEEN ${from} AND ${to}) AS drills,
          (SELECT AVG(100.0 * score / total)::float8 FROM drills
             WHERE completed_at IS NOT NULL AND left(completed_at, 10) BETWEEN ${from} AND ${to}) AS avg`,
      sql<{ title: string }[]>`
        SELECT title FROM tasks WHERE status = 'done' AND left(done_at, 10) BETWEEN ${from} AND ${to}`,
      sql<{ title: string }[]>`
        SELECT title FROM tasks WHERE status <> 'done' AND due_date < ${to} ORDER BY due_date LIMIT 10`,
      getBlocks(),
    ]);

  // The target is what the weekly plan suggested for these seven days (German blocks only).
  const german = new Set<string>(STUDY_CATEGORIES.filter((x) => x.german).map((x) => x.key));
  let planned = 0;
  for (let i = 0; i < 7; i++) {
    for (const b of await blocksForDate(addDays(from, i), blocks)) if (german.has(b.category)) planned += b.suggested_minutes;
  }

  return {
    from,
    to,
    germanMinutes: Math.round(sum(days)),
    previousGermanMinutes: Math.round(sum(previous)),
    targetMinutes: planned || num(settings, "daily_goal_minutes", 300) * 6,
    daysStudied: [...days.values()].filter((m) => m >= streakMin).length,
    streak: currentStreak,
    byCategory: categories.map((x) => ({ category: x.category, minutes: Math.round(x.m) })),
    lessons: c.lessons,
    nicosDone: nicos.done,
    nicosTotal: nicos.total,
    nicosPacePerDay: Math.round(nicos.pacePerDay * 10) / 10,
    nicosNeededPerDay: Math.round(nicos.neededPerDay * 10) / 10,
    nicosDaysAhead: nicos.daysAheadOfTarget,
    blocksDone: c.blocks,
    tasksDone: titles(doneRows),
    tasksOverdue: titles(overdueRows),
    nextCheckpoint: checkpoint ? { title: checkpoint.title, due: checkpoint.due_date } : null,
    writings: c.writings,
    mistakes,
    vocabReviews: c.reviews,
    vocabAdded: c.added,
    vocabDue: c.due,
    drillsDone: c.drills,
    drillAverage: c.avg === null ? null : Math.round(c.avg),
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

export async function getReviews(limit = 12): Promise<WeeklyReview[]> {
  const sql = await getDb();
  return plain<ReviewRow>(await sql`SELECT * FROM weekly_reviews ORDER BY id DESC LIMIT ${limit}`).map(toReview);
}

export async function getReview(id: number): Promise<WeeklyReview | undefined> {
  if (!Number.isInteger(id)) return undefined;
  const sql = await getDb();
  const [row] = plain<ReviewRow>(await sql`SELECT * FROM weekly_reviews WHERE id = ${id}`);
  return row ? toReview(row) : undefined;
}

export async function saveReview(
  stats: WeekStats,
  review: { summary: string; wentWell: string[]; improve: string[]; actions: ReviewAction[] },
): Promise<number> {
  const sql = await getDb();
  const [{ id }] = await sql<{ id: number }[]>`
    INSERT INTO weekly_reviews (week_start, week_end, stats_json, summary, went_well_json, improve_json, actions_json)
    VALUES (${stats.from}, ${stats.to}, ${JSON.stringify(stats)}, ${review.summary}, ${JSON.stringify(review.wentWell)},
            ${JSON.stringify(review.improve)}, ${JSON.stringify(review.actions)})
    RETURNING id`;
  return id;
}

export async function setReviewActions(id: number, actions: ReviewAction[]): Promise<void> {
  const sql = await getDb();
  await sql`UPDATE weekly_reviews SET actions_json = ${JSON.stringify(actions)} WHERE id = ${id}`;
}

export async function deleteReview(id: number): Promise<void> {
  const sql = await getDb();
  await sql`DELETE FROM weekly_reviews WHERE id = ${id}`;
}

/** Days since the last AI review, or null if there is none yet. */
export async function daysSinceLastReview(): Promise<number | null> {
  const sql = await getDb();
  const [row] = await sql<{ d: string | null }[]>`SELECT MAX(week_end) AS d FROM weekly_reviews`;
  return row.d ? daysBetween(row.d, today()) : null;
}
