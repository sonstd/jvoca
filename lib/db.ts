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
  `CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY)`,
  `CREATE TABLE IF NOT EXISTS test_answers (
    test_id TEXT NOT NULL,
    word_id TEXT NOT NULL,
    known INTEGER NOT NULL,
    PRIMARY KEY (test_id, word_id)
  )`,
];

/** One-time data changes, each applied once and in a single transaction. */
const MIGRATIONS: Record<string, string> = {
  // Rounds used to be counted per level. Renumber them per part, keeping order.
  rounds_per_part: `
    UPDATE tests SET round = renumbered.round
    FROM (
      SELECT id, ROW_NUMBER() OVER (
        PARTITION BY user_id, level, part ORDER BY round
      ) AS round
      FROM tests
    ) AS renumbered
    WHERE tests.id = renumbered.id`,
};

async function migrate(client: Client) {
  for (const [key, sql] of Object.entries(MIGRATIONS)) {
    await client.batch(
      [
        `${sql} AND NOT EXISTS (SELECT 1 FROM app_meta WHERE key = '${key}')`,
        `INSERT INTO app_meta (key) VALUES ('${key}') ON CONFLICT DO NOTHING`,
      ],
      "write",
    );
  }
}

/** A database setup problem. The message is safe to show and has no secrets. */
export class DatabaseSetupError extends Error {}

/** Tolerates spaces and quotes that are easily pasted into a dashboard. */
function readEnv(...names: string[]) {
  for (const name of names) {
    const value = process.env[name]?.trim().replace(/^(["'])(.*)\1$/, "$2");
    if (value) return value;
  }
}

function explain(error: unknown) {
  const { code, message } = error as { code?: string; message?: string };
  if (code === "URL_INVALID" || code === "ERR_INVALID_URL") {
    return "DATABASE_URL 형식이 올바르지 않습니다. libsql://로 시작하는 주소인지 확인해 주세요.";
  }
  if (/status 40[13]/.test(message ?? "")) {
    return "데이터베이스가 접속을 거부했습니다. DATABASE_AUTH_TOKEN이 이 데이터베이스의 읽기/쓰기 토큰인지 확인해 주세요.";
  }
  if (/status 404/.test(message ?? "")) {
    return "데이터베이스를 찾을 수 없습니다. DATABASE_URL 주소를 확인해 주세요.";
  }
  return "데이터베이스에 연결하지 못했습니다. 자세한 원인은 서버 로그를 확인해 주세요.";
}

async function connect(): Promise<Client> {
  // The TURSO_* names are the ones Vercel's Turso integration creates.
  let url = readEnv("DATABASE_URL", "TURSO_DATABASE_URL");
  if (!url) {
    // Vercel's disk is read-only, so the local file fallback cannot work there.
    if (process.env.VERCEL) {
      throw new DatabaseSetupError(
        "DATABASE_URL 환경 변수가 없습니다. Vercel 프로젝트 설정에 추가한 뒤 다시 배포해 주세요.",
      );
    }
    fs.mkdirSync(path.join(process.cwd(), "data"), { recursive: true });
    url = "file:data/app.db";
  }
  try {
    const client = createClient({
      url,
      authToken: readEnv("DATABASE_AUTH_TOKEN", "TURSO_AUTH_TOKEN"),
    });
    await client.batch(SCHEMA, "write");
    await migrate(client);
    return client;
  } catch (error) {
    throw new DatabaseSetupError(explain(error), { cause: error });
  }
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
