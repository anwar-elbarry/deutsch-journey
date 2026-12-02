import "server-only";
import type { Direction, WordData } from "./answers";
import { getDb, plain } from "./db";
import { addDays, today } from "./dates";
import { schedule, type Grade } from "./srs";

/** New cards introduced per day by default (setting new_cards_per_day), so a big batch of new words doesn't arrive all at once. */
export const NEW_CARDS_PER_DAY = 20;
export const MAX_NEW_CARDS_PER_DAY = 100;
const SESSION_LIMIT = 150;

export interface CardState {
  due_date: string | null;
  interval_days: number;
  ease: number;
  reps: number;
  lapses: number;
}

export interface Word extends WordData {
  id: number;
  source: string;
  created_at: string;
  /** Schedule of each of the word's two cards. */
  cards: Record<Direction, CardState>;
}

/** One card to review: a word plus the direction to ask it in. */
export interface StudyCard extends WordData, CardState {
  vocab_id: number;
  direction: Direction;
}

interface VocabRow {
  id: number;
  german: string;
  meaning: string;
  alternatives_json: string;
  arabic: string;
  plural: string;
  example: string;
  source: string;
  created_at: string;
}

interface CardRow extends CardState {
  vocab_id: number;
  direction: Direction;
}

const NEW_CARD: CardState = { due_date: null, interval_days: 0, ease: 2.5, reps: 0, lapses: 0 };

function parseList(json: string): string[] {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function toWordData(r: VocabRow): WordData {
  return {
    german: r.german,
    english: r.meaning,
    alternatives: parseList(r.alternatives_json),
    arabic: r.arabic,
    plural: r.plural,
    example: r.example,
  };
}

function cardState(c: CardRow): CardState {
  return { due_date: c.due_date, interval_days: c.interval_days, ease: c.ease, reps: c.reps, lapses: c.lapses };
}

// ---------- reading ----------
export async function getWords(): Promise<Word[]> {
  const sql = await getDb();
  const [cardRows, vocabRows] = await Promise.all([
    sql<CardRow[]>`SELECT * FROM vocab_cards`,
    sql<VocabRow[]>`SELECT * FROM vocab ORDER BY id DESC`,
  ]);
  const cards = new Map<number, Partial<Record<Direction, CardState>>>();
  for (const c of cardRows) cards.set(c.vocab_id, { ...cards.get(c.vocab_id), [c.direction]: cardState(c) });
  return vocabRows.map((r) => ({
    id: r.id,
    ...toWordData(r),
    source: r.source,
    created_at: r.created_at,
    cards: { de_en: cards.get(r.id)?.de_en ?? NEW_CARD, en_de: cards.get(r.id)?.en_de ?? NEW_CARD },
  }));
}

/** One word with its English, Arabic, alternatives and example. */
export async function getWordData(id: number): Promise<WordData | undefined> {
  const sql = await getDb();
  const [row] = await sql<VocabRow[]>`SELECT * FROM vocab WHERE id = ${id}`;
  return row ? toWordData(row) : undefined;
}

/** German entries already in the list, to avoid creating the same card twice. */
export async function existingGerman(): Promise<string[]> {
  const sql = await getDb();
  const rows = await sql<{ german: string }[]>`SELECT german FROM vocab ORDER BY id DESC`;
  return rows.map((r) => r.german);
}

export interface VocabStats {
  words: number;
  /** Cards to review today. */
  due: number;
  /** Cards never reviewed. */
  fresh: number;
  /** Cards with an interval of three weeks or more. */
  learned: number;
  reviewedToday: number;
}

export async function vocabStats(): Promise<VocabStats> {
  const sql = await getDb();
  const d0 = today();
  const [s] = await sql<VocabStats[]>`
    SELECT
      (SELECT COUNT(*)::int FROM vocab) AS words,
      (SELECT COUNT(*)::int FROM vocab_cards WHERE due_date IS NOT NULL AND due_date <= ${d0}) AS due,
      (SELECT COUNT(*)::int FROM vocab_cards WHERE due_date IS NULL) AS fresh,
      -- Words, not cards: a word counts once both of its cards are at 21 days or more.
      (SELECT COUNT(*)::int FROM (
         SELECT vocab_id FROM vocab_cards GROUP BY vocab_id HAVING MIN(interval_days) >= 21) w) AS learned,
      (SELECT COUNT(*)::int FROM vocab_reviews WHERE date = ${d0}) AS "reviewedToday"`;
  return { ...s };
}

/** The three choices of the review: both directions, or one of them. */
export type ReviewMode = "both" | Direction;
export type SessionCards = Record<ReviewMode, StudyCard[]>;

/**
 * Today's cards for each choice of direction.
 * - Due reviews come first.
 * - The daily limit (new_cards_per_day, 1 word = 2 cards) counts new WORDS: words with no card reviewed yet.
 * - The second direction of a word already seen is not new: it is always offered (e.g. after learning
 *   "die Steckdose → socket", the card "socket → die Steckdose" is ready).
 * - Both directions: German → English first, so a word is recognised before it has to be produced,
 *   then English + Arabic → German later in the session.
 */
export async function dueCards(newPerDay = NEW_CARDS_PER_DAY): Promise<SessionCards> {
  const limit = Math.min(MAX_NEW_CARDS_PER_DAY, Math.max(0, Math.round(newPerDay)));
  const sql = await getDb();
  const d0 = today();
  const toCard = (r: CardRow & VocabRow): StudyCard => ({
    vocab_id: r.vocab_id,
    direction: r.direction,
    ...toWordData(r),
    ...cardState(r),
  });

  const [dueRows, [{ n: newWordsToday }], nextRows, freshRows] = await Promise.all([
    sql<(CardRow & VocabRow)[]>`
      SELECT c.*, v.german, v.meaning, v.alternatives_json, v.arabic, v.plural, v.example
      FROM vocab_cards c JOIN vocab v ON v.id = c.vocab_id
      WHERE c.due_date IS NOT NULL AND c.due_date <= ${d0}
      ORDER BY c.due_date, c.direction, c.vocab_id LIMIT ${SESSION_LIMIT}`,
    // Words seen for the very first time today (in any direction).
    sql<{ n: number }[]>`
      SELECT COUNT(*)::int AS n FROM (
        SELECT vocab_id FROM vocab_reviews GROUP BY vocab_id HAVING MIN(date) = ${d0}
      ) AS first_seen`,
    // Never-reviewed cards of words already seen in the other direction.
    sql<(CardRow & VocabRow)[]>`
      SELECT c.*, v.german, v.meaning, v.alternatives_json, v.arabic, v.plural, v.example
      FROM vocab_cards c JOIN vocab v ON v.id = c.vocab_id
      WHERE c.due_date IS NULL
        AND EXISTS (SELECT 1 FROM vocab_cards s WHERE s.vocab_id = c.vocab_id AND s.last_reviewed IS NOT NULL)
      ORDER BY c.vocab_id LIMIT ${SESSION_LIMIT}`,
    // Brand-new words, oldest first, with both their cards.
    sql<(CardRow & VocabRow)[]>`
      SELECT c.*, v.german, v.meaning, v.alternatives_json, v.arabic, v.plural, v.example
      FROM vocab_cards c JOIN vocab v ON v.id = c.vocab_id
      WHERE c.due_date IS NULL
        AND NOT EXISTS (SELECT 1 FROM vocab_cards s WHERE s.vocab_id = c.vocab_id AND s.last_reviewed IS NOT NULL)
      ORDER BY c.vocab_id, c.direction LIMIT ${2 * MAX_NEW_CARDS_PER_DAY}`,
  ]);
  const due = dueRows.map(toCard);
  const next = nextRows.map(toCard);
  const fresh = freshRows.map(toCard);

  // New words allowed today: half the card limit (each word has 2 cards), minus the words already started today.
  const wordRoom = Math.max(0, Math.ceil(limit / 2) - newWordsToday);
  const newWordIds = [...new Set(fresh.map((c) => c.vocab_id))].slice(0, wordRoom);
  const newCards = fresh.filter((c) => newWordIds.includes(c.vocab_id));
  const cap = (cards: StudyCard[]) => cards.slice(0, SESSION_LIMIT);
  const of = (cards: StudyCard[], d: Direction) => cards.filter((c) => c.direction === d);

  return {
    both: cap([...due, ...next, ...of(newCards, "de_en"), ...of(newCards, "en_de")]),
    de_en: cap([...of(due, "de_en"), ...of(next, "de_en"), ...of(newCards, "de_en")]),
    en_de: cap([...of(due, "en_de"), ...of(next, "en_de"), ...of(newCards, "en_de")]),
  };
}

/**
 * Cards for an extra practice round when nothing is due: cards already studied but not due today,
 * the hardest `limit` of each direction (answered wrongly before, low ease, interval still short). Practising them does not
 * change their schedule.
 */
export async function practiceCards(limit = 40): Promise<StudyCard[]> {
  const sql = await getDb();
  const d0 = today();
  const rows = await sql<(CardRow & VocabRow)[]>`
    SELECT c.*, v.german, v.meaning, v.alternatives_json, v.arabic, v.plural, v.example
    FROM vocab_cards c JOIN vocab v ON v.id = c.vocab_id
    WHERE (c.vocab_id, c.direction) IN (
      SELECT vocab_id, direction FROM (
        SELECT vocab_id, direction,
               ROW_NUMBER() OVER (PARTITION BY direction ORDER BY lapses > 0 DESC, ease, interval_days, last_reviewed DESC) AS n
        FROM vocab_cards WHERE last_reviewed IS NOT NULL AND due_date > ${d0}
      ) AS ranked WHERE n <= ${limit}
    )
    ORDER BY c.lapses > 0 DESC, c.ease, c.interval_days, c.last_reviewed DESC`;
  return rows.map((r) => ({ vocab_id: r.vocab_id, direction: r.direction, ...toWordData(r), ...cardState(r) }));
}

// ---------- writing ----------
export interface NewWord {
  german: string;
  english: string;
  alternatives?: string[];
  arabic?: string;
  plural?: string;
  example?: string;
}

function tidy(w: NewWord) {
  const text = (s: string | undefined, max: number) => (s ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  return {
    german: text(w.german, 200),
    english: text(w.english, 200),
    alternatives: (w.alternatives ?? []).map((a) => text(a, 100)).filter(Boolean).slice(0, 8),
    arabic: text(w.arabic, 200),
    plural: text(w.plural, 100),
    example: text(w.example, 300),
  };
}

/** Adds a word with its two cards. Returns false when the German entry is already in the list or a field is missing. */
export async function addWord(word: NewWord, source = "manual", writingId: number | null = null): Promise<boolean> {
  const w = tidy(word);
  if (!w.german || !w.english) return false;
  const sql = await getDb();
  let added = false;
  await sql.begin(async (tx) => {
    const [row] = await tx<{ id: number }[]>`
      INSERT INTO vocab (german, meaning, alternatives_json, arabic, plural, example, source, writing_id)
      VALUES (${w.german}, ${w.english}, ${JSON.stringify(w.alternatives)}, ${w.arabic}, ${w.plural}, ${w.example}, ${source}, ${writingId})
      ON CONFLICT (german) DO NOTHING
      RETURNING id`;
    if (!row) return;
    await tx`INSERT INTO vocab_cards (vocab_id, direction) VALUES (${row.id}, 'de_en'), (${row.id}, 'en_de') ON CONFLICT DO NOTHING`;
    added = true;
  });
  return added;
}

/** Returns "exists" when another word already uses the new German entry. */
export async function updateWord(id: number, word: NewWord): Promise<"ok" | "exists" | "invalid"> {
  const w = tidy(word);
  if (!w.german || !w.english) return "invalid";
  const sql = await getDb();
  const [clash] = await sql`SELECT id FROM vocab WHERE german = ${w.german} AND id <> ${id}`;
  if (clash) return "exists";
  await sql`
    UPDATE vocab SET german = ${w.german}, meaning = ${w.english}, alternatives_json = ${JSON.stringify(w.alternatives)},
      arabic = ${w.arabic}, plural = ${w.plural}, example = ${w.example}
    WHERE id = ${id}`;
  return "ok";
}

export async function deleteWord(id: number): Promise<void> {
  const sql = await getDb();
  await sql`DELETE FROM vocab WHERE id = ${id}`;
}

export async function reviewCard(vocabId: number, direction: Direction, grade: Grade): Promise<void> {
  const sql = await getDb();
  const [card] = plain<CardRow>(
    await sql`SELECT * FROM vocab_cards WHERE vocab_id = ${vocabId} AND direction = ${direction}`,
  );
  if (!card) return;
  const d0 = today();
  const next = schedule({ interval: card.interval_days, ease: card.ease, reps: card.reps, lapses: card.lapses }, grade);
  await sql.begin(async (tx) => {
    await tx`
      UPDATE vocab_cards SET interval_days = ${next.interval}, ease = ${next.ease}, reps = ${next.reps}, lapses = ${next.lapses},
        due_date = ${addDays(d0, next.interval)}, last_reviewed = ${d0}
      WHERE vocab_id = ${vocabId} AND direction = ${direction}`;
    await tx`INSERT INTO vocab_reviews (vocab_id, direction, date, grade) VALUES (${vocabId}, ${direction}, ${d0}, ${grade})`;
  });
}

// ---------- words to use in a writing exercise ----------
export interface PractiseWord {
  german: string;
  english: string;
}

/**
 * Words worth using in a text: first the ones answered wrongly before, then the ones reviewed
 * most recently (seen but not yet automatic), then the newest. Writing with them moves them
 * from "I recognise it" to "I can use it".
 */
export async function wordsToPractise(limit = 15): Promise<PractiseWord[]> {
  const sql = await getDb();
  const rows = await sql<{ german: string; meaning: string }[]>`
    SELECT v.german, v.meaning
    FROM vocab v JOIN vocab_cards c ON c.vocab_id = v.id
    GROUP BY v.id
    ORDER BY MAX(c.lapses) > 0 DESC, MAX(c.last_reviewed) DESC NULLS LAST, v.id DESC
    LIMIT ${limit}`;
  return rows.map((r) => ({ german: r.german, english: r.meaning }));
}
