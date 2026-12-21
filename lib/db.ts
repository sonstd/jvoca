import "server-only";
import fs from "node:fs";
import path from "node:path";
import { createClient, type Client } from "@libsql/client";

const SCHEMA = [
  // The fixed random order of a part. "position" is only used by study mode.
  `CREATE TABLE IF NOT EXISTS part_orders (
    user_id TEXT NOT NULL,
    level TEXT NOT NULL,
    part INTEGER NOT NULL,
    mode TEXT NOT NULL CHECK (mode IN ('study', 'test')),
    word_ids TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, level, part, mode)
  )`,
  `CREATE TABLE IF NOT EXISTS tests (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    level TEXT NOT NULL,
    part INTEGER NOT NULL,
    round INTEGER NOT NULL,
    word_ids TEXT NOT NULL,
    updated_at INTEGER NOT NULL,
    completed_at INTEGER
  )`,
  // At most one unfinished test per part, so opening a part is idempotent.
  `CREATE UNIQUE INDEX IF NOT EXISTS tests_one_in_progress
    ON tests (user_id, level, part) WHERE completed_at IS NULL`,
  `CREATE INDEX IF NOT EXISTS tests_by_level ON tests (user_id, level)`,
  `CREATE TABLE IF NOT EXISTS test_answers (
    test_id TEXT NOT NULL,
    word_id TEXT NOT NULL,
    known INTEGER NOT NULL,
    PRIMARY KEY (test_id, word_id)
  )`,
];

async function connect(): Promise<Client> {
  let url = process.env.DATABASE_URL;
  if (!url) {
    fs.mkdirSync(path.join(process.cwd(), "data"), { recursive: true });
    url = "file:data/app.db";
  }
  const client = createClient({
    url,
    authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
  });
  await client.batch(SCHEMA, "write");
  return client;
}

// Kept on globalThis so dev hot reloads reuse the connection.
const store = globalThis as typeof globalThis & { db?: Promise<Client> };

export function getDb(): Promise<Client> {
  store.db ??= connect().catch((error) => {
    store.db = undefined;
    throw error;
  });
  return store.db;
}
