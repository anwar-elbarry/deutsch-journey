import "server-only";
import type { Direction, WordData } from "./answers";
import { getDb } from "./db";
import { addDays, today } from "./dates";
import { schedule, type Grade } from "./srs";

/** New cards introduced per day, so a big batch of new words doesn't arrive all at once. */
export const NEW_CARDS_PER_DAY = 20;
const SESSION_LIMIT = 80;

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
export function getWords(): Word[] {
  const db = getDb();
  const cards = new Map<number, Partial<Record<Direction, CardState>>>();
  for (const c of db.prepare("SELECT * FROM vocab_cards").all() as unknown as CardRow[]) {
    cards.set(c.vocab_id, { ...cards.get(c.vocab_id), [c.direction]: cardState(c) });
  }
  return (db.prepare("SELECT * FROM vocab ORDER BY id DESC").all() as unknown as VocabRow[]).map((r) => ({
    id: r.id,
    ...toWordData(r),
    source: r.source,
    created_at: r.created_at,
    cards: { de_en: cards.get(r.id)?.de_en ?? NEW_CARD, en_de: cards.get(r.id)?.en_de ?? NEW_CARD },
  }));
}

/** German entries already in the list, to avoid creating the same card twice. */
export function existingGerman(): string[] {
  return (getDb().prepare("SELECT german FROM vocab ORDER BY id DESC").all() as { german: string }[]).map((r) => r.german);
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

export function vocabStats(): VocabStats {
  const db = getDb();
  const d0 = today();
  const one = (sql: string, ...args: (string | number)[]) => (db.prepare(sql).get(...args) as { n: number }).n;
  return {
    words: one("SELECT COUNT(*) AS n FROM vocab"),
    due: one("SELECT COUNT(*) AS n FROM vocab_cards WHERE due_date IS NOT NULL AND due_date <= ?", d0),
    fresh: one("SELECT COUNT(*) AS n FROM vocab_cards WHERE due_date IS NULL"),
    learned: one("SELECT COUNT(*) AS n FROM vocab_cards WHERE interval_days >= 21"),
    reviewedToday: one("SELECT COUNT(*) AS n FROM vocab_reviews WHERE date = ?", d0),
  };
}

/**
 * Cards for today's session in both directions: due reviews first, then new cards up to the daily limit.
 * New cards come German → English first, so a word is recognised before it has to be produced.
 */
export function dueCards(): StudyCard[] {
  const db = getDb();
  const d0 = today();
  const select = "SELECT c.*, v.german, v.meaning, v.alternatives_json, v.arabic, v.plural, v.example FROM vocab_cards c JOIN vocab v ON v.id = c.vocab_id";
  const toCard = (r: CardRow & VocabRow): StudyCard => ({
    vocab_id: r.vocab_id,
    direction: r.direction,
    ...toWordData(r),
    ...cardState(r),
  });

  const due = (
    db
      .prepare(`${select} WHERE c.due_date IS NOT NULL AND c.due_date <= ? ORDER BY c.due_date, c.direction, c.vocab_id LIMIT ?`)
      .all(d0, SESSION_LIMIT) as unknown as (CardRow & VocabRow)[]
  ).map(toCard);

  const introducedToday = (
    db
      .prepare(
        "SELECT COUNT(*) AS n FROM (SELECT vocab_id, direction FROM vocab_reviews GROUP BY vocab_id, direction HAVING MIN(date) = ?)",
      )
      .get(d0) as { n: number }
  ).n;
  const room = Math.max(0, Math.min(NEW_CARDS_PER_DAY - introducedToday, SESSION_LIMIT - due.length));
  const fresh = (
    db
      .prepare(`${select} WHERE c.due_date IS NULL ORDER BY c.direction, c.vocab_id LIMIT ?`)
      .all(room) as unknown as (CardRow & VocabRow)[]
  ).map(toCard);
  return [...due, ...fresh];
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
export function addWord(word: NewWord, source = "manual", writingId: number | null = null): boolean {
  const w = tidy(word);
  if (!w.german || !w.english) return false;
  const db = getDb();
  const res = db
    .prepare(
      "INSERT OR IGNORE INTO vocab (german, meaning, alternatives_json, arabic, plural, example, source, writing_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .run(w.german, w.english, JSON.stringify(w.alternatives), w.arabic, w.plural, w.example, source, writingId);
  if (Number(res.changes) === 0) return false;
  const id = Number(res.lastInsertRowid);
  const insert = db.prepare("INSERT OR IGNORE INTO vocab_cards (vocab_id, direction) VALUES (?, ?)");
  insert.run(id, "de_en");
  insert.run(id, "en_de");
  return true;
}

/** Returns "exists" when another word already uses the new German entry. */
export function updateWord(id: number, word: NewWord): "ok" | "exists" | "invalid" {
  const w = tidy(word);
  if (!w.german || !w.english) return "invalid";
  const db = getDb();
  const clash = db.prepare("SELECT id FROM vocab WHERE german = ? AND id != ?").get(w.german, id);
  if (clash) return "exists";
  db.prepare("UPDATE vocab SET german = ?, meaning = ?, alternatives_json = ?, arabic = ?, plural = ?, example = ? WHERE id = ?").run(
    w.german,
    w.english,
    JSON.stringify(w.alternatives),
    w.arabic,
    w.plural,
    w.example,
    id,
  );
  return "ok";
}

export function deleteWord(id: number): void {
  getDb().prepare("DELETE FROM vocab WHERE id = ?").run(id);
}

export function reviewCard(vocabId: number, direction: Direction, grade: Grade): void {
  const db = getDb();
  const card = db.prepare("SELECT * FROM vocab_cards WHERE vocab_id = ? AND direction = ?").get(vocabId, direction) as unknown as
    | CardRow
    | undefined;
  if (!card) return;
  const d0 = today();
  const next = schedule({ interval: card.interval_days, ease: card.ease, reps: card.reps, lapses: card.lapses }, grade);
  db.prepare(
    "UPDATE vocab_cards SET interval_days = ?, ease = ?, reps = ?, lapses = ?, due_date = ?, last_reviewed = ? WHERE vocab_id = ? AND direction = ?",
  ).run(next.interval, next.ease, next.reps, next.lapses, addDays(d0, next.interval), d0, vocabId, direction);
  db.prepare("INSERT INTO vocab_reviews (vocab_id, direction, date, grade) VALUES (?, ?, ?, ?)").run(vocabId, direction, d0, grade);
}
