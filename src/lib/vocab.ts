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
      (SELECT COUNT(*)::int FROM vocab_cards WHERE interval_days >= 21) AS learned,
      (SELECT COUNT(*)::int FROM vocab_reviews WHERE date = ${d0}) AS "reviewedToday"`;
  return { ...s };
}

/**
 * Cards for today's session in both directions: due reviews first, then new cards up to the daily limit.
 * New cards come German → English first, so a word is recognised before it has to be produced.
 */
export async function dueCards(newPerDay = NEW_CARDS_PER_DAY): Promise<StudyCard[]> {
  const limit = Math.min(MAX_NEW_CARDS_PER_DAY, Math.max(0, Math.round(newPerDay)));
  const sql = await getDb();
  const d0 = today();
  const toCard = (r: CardRow & VocabRow): StudyCard => ({
    vocab_id: r.vocab_id,
    direction: r.direction,
    ...toWordData(r),
    ...cardState(r),
  });

  const due = (
    await sql<(CardRow & VocabRow)[]>`
      SELECT c.*, v.german, v.meaning, v.alternatives_json, v.arabic, v.plural, v.example
      FROM vocab_cards c JOIN vocab v ON v.id = c.vocab_id
      WHERE c.due_date IS NOT NULL AND c.due_date <= ${d0}
      ORDER BY c.due_date, c.direction, c.vocab_id LIMIT ${SESSION_LIMIT}`
  ).map(toCard);

  const [{ n: introducedToday }] = await sql<{ n: number }[]>`
    SELECT COUNT(*)::int AS n FROM (
      SELECT vocab_id, direction FROM vocab_reviews GROUP BY vocab_id, direction HAVING MIN(date) = ${d0}
    ) AS first_seen`;
  const room = Math.max(0, Math.min(limit - introducedToday, SESSION_LIMIT - due.length));
  const fresh = (
    await sql<(CardRow & VocabRow)[]>`
      SELECT c.*, v.german, v.meaning, v.alternatives_json, v.arabic, v.plural, v.example
      FROM vocab_cards c JOIN vocab v ON v.id = c.vocab_id
      WHERE c.due_date IS NULL ORDER BY c.direction, c.vocab_id LIMIT ${room}`
  ).map(toCard);
  return [...due, ...fresh];
}

/**
 * Cards for an extra practice round when nothing is due: cards already studied but not due today,
 * hardest first (answered wrongly before, low ease, interval still short). Practising them does not
 * change their schedule.
 */
export async function practiceCards(limit = 40): Promise<StudyCard[]> {
  const sql = await getDb();
  const d0 = today();
  const rows = await sql<(CardRow & VocabRow)[]>`
    SELECT c.*, v.german, v.meaning, v.alternatives_json, v.arabic, v.plural, v.example
    FROM vocab_cards c JOIN vocab v ON v.id = c.vocab_id
    WHERE c.last_reviewed IS NOT NULL AND c.due_date > ${d0}
    ORDER BY c.lapses > 0 DESC, c.ease, c.interval_days, c.last_reviewed DESC
    LIMIT ${limit}`;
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
