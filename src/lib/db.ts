import "server-only";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { DAILY_BLOCKS, DEFAULT_SETTINGS, PHASES } from "./seed";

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
`;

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
    const ins = db.prepare(
      "INSERT INTO schedule_blocks (start_time, end_time, activity, detail, category, sort) VALUES (?, ?, ?, ?, ?, ?)",
    );
    DAILY_BLOCKS.forEach((b, i) => ins.run(b.start, b.end, b.activity, b.detail, b.category, i));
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
  seed(db);
  return db;
}

// Reuse one connection across hot reloads in development.
const g = globalThis as unknown as { __db?: DatabaseSync };
export function getDb(): DatabaseSync {
  if (!g.__db) g.__db = open();
  return g.__db;
}
