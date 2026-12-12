import "server-only";
import { createClient, type Client, type InValue } from "@libsql/client";
import { mkdirSync } from "node:fs";
import path from "node:path";

/**
 * One database client per server process.
 * Local development: a SQLite file (default .data/learnfun.db).
 * Production: a Turso / libSQL URL in DATABASE_URL plus DATABASE_AUTH_TOKEN
 * (replicated close to learners worldwide). The schema migrates itself on first use.
 */

const MIGRATIONS: string[][] = [
  [
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL CHECK (role IN ('admin', 'teacher', 'student')),
      name TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      track TEXT,
      age_group TEXT,
      country TEXT,
      timezone TEXT,
      guardian_name TEXT,
      guardian_contact TEXT,
      notes TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      created_by TEXT,
      created_at INTEGER NOT NULL,
      last_seen_at INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`,
    `CREATE TABLE IF NOT EXISTS batches (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      track TEXT NOT NULL,
      teacher_id TEXT,
      days TEXT NOT NULL DEFAULT '',
      start_time TEXT NOT NULL DEFAULT '',
      duration_min INTEGER NOT NULL DEFAULT 60,
      timezone TEXT NOT NULL DEFAULT 'UTC',
      meeting_url TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS batch_members (
      batch_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      added_at INTEGER NOT NULL,
      PRIMARY KEY (batch_id, student_id)
    )`,
    `CREATE INDEX IF NOT EXISTS idx_members_student ON batch_members(student_id)`,
    `CREATE TABLE IF NOT EXISTS progress (
      student_id TEXT NOT NULL,
      item_id TEXT NOT NULL,
      best_score REAL NOT NULL DEFAULT 0,
      completed INTEGER NOT NULL DEFAULT 0,
      attempts INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL,
      PRIMARY KEY (student_id, item_id)
    )`,
    `CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      item_id TEXT NOT NULL,
      qid TEXT NOT NULL,
      concept TEXT,
      correct INTEGER NOT NULL,
      tries INTEGER NOT NULL,
      hint INTEGER NOT NULL,
      given TEXT,
      expected TEXT,
      prompt TEXT,
      ms INTEGER,
      created_at INTEGER NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS idx_attempts_student ON attempts(student_id, created_at)`,
  ],
  [
    // questions, project links and feedback sent from the public /ask form; read at /teach/inbox
    `CREATE TABLE IF NOT EXISTS submissions (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL CHECK (kind IN ('question', 'project', 'feedback', 'enquiry')),
      name TEXT NOT NULL,
      contact TEXT,
      sender_role TEXT,
      lesson TEXT,
      link TEXT,
      message TEXT NOT NULL,
      student_id TEXT,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'done')),
      created_at INTEGER NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS idx_submissions_status ON submissions(status, created_at)`,
  ],
  [
    // anonymous learning analytics: what learners start, finish and get right (see src/server/events.ts).
    // "device" is a random id made in the browser; no names, emails or IP addresses are stored.
    `CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      at INTEGER NOT NULL,
      device TEXT NOT NULL,
      student_id TEXT,
      kind TEXT NOT NULL CHECK (kind IN ('part_start', 'card', 'part_done', 'answer', 'quiz_done', 'exercise')),
      item TEXT NOT NULL,
      part TEXT,
      card TEXT,
      ok INTEGER,
      tries INTEGER,
      score REAL,
      mode TEXT
    )`,
    `CREATE INDEX IF NOT EXISTS idx_events_kind ON events(kind, at)`,
    `CREATE INDEX IF NOT EXISTS idx_events_device ON events(device, card, at)`,
  ],
];

let client: Client | undefined;
let ready: Promise<void> | undefined;

function getClient(): Client {
  if (client) return client;
  const url = process.env.DATABASE_URL ?? "file:.data/learnfun.db";
  if (url.startsWith("file:")) {
    const file = url.slice("file:".length);
    mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  }
  client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
  return client;
}

async function migrate(c: Client) {
  await c.execute("CREATE TABLE IF NOT EXISTS schema_version (version INTEGER NOT NULL)");
  const r = await c.execute("SELECT MAX(version) AS v FROM schema_version");
  const current = Number(r.rows[0]?.v ?? 0);
  for (let i = current; i < MIGRATIONS.length; i++) {
    await c.batch(
      [...MIGRATIONS[i].map((sql) => ({ sql, args: [] })), { sql: "INSERT INTO schema_version (version) VALUES (?)", args: [i + 1] }],
      "write",
    );
  }
}

export async function db(): Promise<Client> {
  const c = getClient();
  ready ??= migrate(c).catch((e) => {
    ready = undefined;
    throw e;
  });
  await ready;
  return c;
}

/** Run a query and get plain row objects back. */
export async function all<T>(sql: string, args: InValue[] = []): Promise<T[]> {
  const c = await db();
  const r = await c.execute({ sql, args });
  return r.rows.map((row) => Object.fromEntries(r.columns.map((col, i) => [col, row[i]])) as T);
}

export async function one<T>(sql: string, args: InValue[] = []): Promise<T | undefined> {
  return (await all<T>(sql, args))[0];
}

export async function exec(sql: string, args: InValue[] = []) {
  const c = await db();
  return c.execute({ sql, args });
}

export async function batch(statements: { sql: string; args: InValue[] }[]) {
  const c = await db();
  return c.batch(statements, "write");
}
