import "server-only";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { DEFAULT_SETTINGS, PHASES, PLAN_BLOCKS, PLAN_VERSION, type PlanBlock } from "./seed";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS phases (
  key TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  sort INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  phase_key TEXT REFERENCES phases(key),
  category TEXT NOT NULL DEFAULT 'german',
  due_date TEXT,
  checkpoint INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo','doing','done')),
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  done_at TEXT
);
CREATE TABLE IF NOT EXISTS schedule_blocks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  activity TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS day_checks (
  date TEXT NOT NULL,
  block_id INTEGER NOT NULL REFERENCES schedule_blocks(id) ON DELETE CASCADE,
  PRIMARY KEY (date, block_id)
);
CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  category TEXT NOT NULL,
  minutes REAL NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions(date);
CREATE TABLE IF NOT EXISTS lesson_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  count INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS writings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  topic TEXT NOT NULL DEFAULT '',
  original TEXT NOT NULL,
  corrected TEXT NOT NULL,
  better_version TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  cefr TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS mistakes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  writing_id INTEGER NOT NULL REFERENCES writings(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  original TEXT NOT NULL,
  correction TEXT NOT NULL,
  explanation TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS vocab (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  german TEXT NOT NULL UNIQUE,
  meaning TEXT NOT NULL,
  writing_id INTEGER REFERENCES writings(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS vocab_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vocab_id INTEGER NOT NULL REFERENCES vocab(id) ON DELETE CASCADE,
  date TEXT NOT NULL,
  grade TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_vocab_reviews_date ON vocab_reviews(date);
-- Each word has two cards with their own schedule: German → English, and English + Arabic → German.
CREATE TABLE IF NOT EXISTS vocab_cards (
  vocab_id INTEGER NOT NULL REFERENCES vocab(id) ON DELETE CASCADE,
  direction TEXT NOT NULL CHECK (direction IN ('de_en', 'en_de')),
  due_date TEXT,
  interval_days INTEGER NOT NULL DEFAULT 0,
  ease REAL NOT NULL DEFAULT 2.5,
  reps INTEGER NOT NULL DEFAULT 0,
  lapses INTEGER NOT NULL DEFAULT 0,
  last_reviewed TEXT,
  PRIMARY KEY (vocab_id, direction)
);
CREATE TABLE IF NOT EXISTS drills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  rule TEXT NOT NULL DEFAULT '',
  items_json TEXT NOT NULL,
  answers_json TEXT,
  score INTEGER,
  total INTEGER NOT NULL,
  completed_at TEXT
);
CREATE TABLE IF NOT EXISTS weekly_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  week_start TEXT NOT NULL,
  week_end TEXT NOT NULL,
  stats_json TEXT NOT NULL,
  summary TEXT NOT NULL,
  went_well_json TEXT NOT NULL,
  improve_json TEXT NOT NULL,
  actions_json TEXT NOT NULL
);
`;

// Columns added after the first version. Each entry runs once, on databases that don't have the column yet.
const ADDED_COLUMNS: { table: string; column: string; definition: string }[] = [
  { table: "vocab", column: "due_date", definition: "TEXT" },
  { table: "vocab", column: "interval_days", definition: "INTEGER NOT NULL DEFAULT 0" },
  { table: "vocab", column: "ease", definition: "REAL NOT NULL DEFAULT 2.5" },
  { table: "vocab", column: "reps", definition: "INTEGER NOT NULL DEFAULT 0" },
  { table: "vocab", column: "lapses", definition: "INTEGER NOT NULL DEFAULT 0" },
  { table: "vocab", column: "last_reviewed", definition: "TEXT" },
  // Word details for the typed flashcards. `meaning` holds the main English meaning.
  { table: "vocab", column: "alternatives_json", definition: "TEXT NOT NULL DEFAULT '[]'" },
  // Daily plan without clock times: each block has a suggested duration, and the time actually spent is logged.
  { table: "schedule_blocks", column: "suggested_minutes", definition: "INTEGER" },
  { table: "sessions", column: "block_id", definition: "INTEGER" },
  // Weekly plan: on which weekdays a block appears (ISO 1–7), and in which period.
  { table: "schedule_blocks", column: "days", definition: "TEXT NOT NULL DEFAULT '1234567'" },
  { table: "schedule_blocks", column: "active_from", definition: "TEXT" },
  { table: "schedule_blocks", column: "active_until", definition: "TEXT" },
  { table: "vocab", column: "arabic", definition: "TEXT NOT NULL DEFAULT ''" },
  { table: "vocab", column: "plural", definition: "TEXT NOT NULL DEFAULT ''" },
  { table: "vocab", column: "example", definition: "TEXT NOT NULL DEFAULT ''" },
  { table: "vocab", column: "source", definition: "TEXT NOT NULL DEFAULT 'manual'" },
  { table: "vocab_reviews", column: "direction", definition: "TEXT NOT NULL DEFAULT 'de_en'" },
];

function migrate(db: DatabaseSync) {
  for (const { table, column, definition } of ADDED_COLUMNS) {
    const columns = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
    if (!columns.some((c) => c.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
  // Blocks from the clock-time version: their old length becomes the suggested duration.
  db.exec(`
    UPDATE schedule_blocks SET suggested_minutes = MAX(5,
      (CAST(substr(end_time, 1, 2) AS INTEGER) * 60 + CAST(substr(end_time, 4, 2) AS INTEGER)) -
      (CAST(substr(start_time, 1, 2) AS INTEGER) * 60 + CAST(substr(start_time, 4, 2) AS INTEGER)))
      WHERE suggested_minutes IS NULL AND start_time LIKE '__:__' AND end_time LIKE '__:__';
    UPDATE schedule_blocks SET suggested_minutes = 30 WHERE suggested_minutes IS NULL;
    UPDATE sessions SET block_id = CAST(substr(note, instr(note, '#') + 1) AS INTEGER)
      WHERE block_id IS NULL AND note LIKE 'Plan: % #%';
  `);
  // Words saved before the two-card model get their cards here. The old schedule moves to the German → English card.
  db.exec(`
    INSERT OR IGNORE INTO vocab_cards (vocab_id, direction, due_date, interval_days, ease, reps, lapses, last_reviewed)
      SELECT id, 'de_en', due_date, interval_days, ease, reps, lapses, last_reviewed FROM vocab;
    INSERT OR IGNORE INTO vocab_cards (vocab_id, direction) SELECT id, 'en_de' FROM vocab;
  `);
}

/** Replaces the whole weekly plan. Time already logged stays in the study log. */
export function insertPlan(db: DatabaseSync, blocks: PlanBlock[]) {
  db.exec("DELETE FROM schedule_blocks");
  const ins = db.prepare(
    "INSERT INTO schedule_blocks (start_time, end_time, activity, detail, category, sort, suggested_minutes, days, active_from, active_until) VALUES ('', '', ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  blocks.forEach((b, i) => ins.run(b.activity, b.detail, b.category, i, b.minutes, b.days, b.from, b.until));
  db.prepare("INSERT INTO settings (key, value) VALUES ('plan_version', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(
    PLAN_VERSION,
  );
  // The plan now aims at the Goethe B2 session in July. Move the B2 date only if it is still the old default.
  db.prepare("UPDATE settings SET value = '2027-07-07' WHERE key = 'b2_exam_date' AND value = '2027-09-15'").run();
}

function seed(db: DatabaseSync) {
  const hasPhases = db.prepare("SELECT COUNT(*) AS n FROM phases").get() as { n: number };
  if (hasPhases.n === 0) {
    const insPhase = db.prepare("INSERT INTO phases (key, name, start_date, end_date, sort) VALUES (?, ?, ?, ?, ?)");
    const insTask = db.prepare(
      "INSERT INTO tasks (title, phase_key, category, due_date, checkpoint, sort) VALUES (?, ?, ?, ?, ?, ?)",
    );
    PHASES.forEach((p, i) => {
      insPhase.run(p.key, p.name, p.start, p.end, i);
      p.tasks.forEach((t, j) => insTask.run(t.title, p.key, t.category, p.end, t.checkpoint ? 1 : 0, j));
    });
  }
  const hasBlocks = db.prepare("SELECT COUNT(*) AS n FROM schedule_blocks").get() as { n: number };
  if (hasBlocks.n === 0) {
    insertPlan(db, PLAN_BLOCKS);
  }
  const insSetting = db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) insSetting.run(k, v);
}

function open(): DatabaseSync {
  const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "app.db");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);
  migrate(db);
  seed(db);
  return db;
}

// Reuse one connection across hot reloads in development.
const g = globalThis as unknown as { __db?: DatabaseSync };
export function getDb(): DatabaseSync {
  if (!g.__db) g.__db = open();
  return g.__db;
}
