import Database from 'better-sqlite3';
export const db = new Database(process.env.DB_PATH || 'funnel.db');
db.pragma('journal_mode = WAL');
db.exec(`
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY, token TEXT UNIQUE, name TEXT, email TEXT UNIQUE,
  tg_chat_id TEXT, tg_code TEXT, created INTEGER, last_active INTEGER,
  reminded_at INTEGER DEFAULT 0, decision TEXT DEFAULT 'pending');
CREATE TABLE IF NOT EXISTS submissions(
  id INTEGER PRIMARY KEY, user_id INTEGER, task INTEGER, answer TEXT,
  verdict TEXT, score INTEGER, feedback TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS messages(
  id INTEGER PRIMARY KEY, user_id INTEGER, role TEXT, content TEXT, created INTEGER);
`);
