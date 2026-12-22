import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import type { Row } from "@libsql/client";
import { getDb } from "./db";
import { getPartWordIds, getWords } from "./words";
import type {
  Answers,
  Level,
  StudyProgress,
  StudySession,
  TestRecord,
  TestSession,
} from "./types";

type Mode = "study" | "test";
type PartKey = { userId: string; level: Level; part: number };

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function currentWordIds({ level, part }: PartKey) {
  const ids = getPartWordIds(level, part);
  if (!ids) throw new Error(`Unknown part: ${level}/${part}`);
  return ids;
}

/* ---------- Part order (shared by study and test) ---------- */

/** Returns the part's fixed order, creating it on the first visit. */
async function openOrder(key: PartKey, mode: Mode) {
  const { userId, level, part } = key;
  const db = await getDb();
  const ids = currentWordIds(key);
  await db.execute({
    sql: `INSERT INTO part_orders (user_id, level, part, mode, word_ids)
          VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
    args: [userId, level, part, mode, JSON.stringify(shuffle(ids))],
  });
  const { rows } = await db.execute({
    sql: `SELECT word_ids, position FROM part_orders
          WHERE user_id = ? AND level = ? AND part = ? AND mode = ?`,
    args: [userId, level, part, mode],
  });
  const saved: string[] = JSON.parse(String(rows[0].word_ids));

  // If the word files were edited, keep the saved order and append new words.
  const added = ids.filter((id) => !saved.includes(id));
  const order = saved.filter((id) => ids.includes(id)).concat(shuffle(added));
  if (added.length > 0 || order.length !== saved.length) {
    await db.execute({
      sql: `UPDATE part_orders SET word_ids = ?
            WHERE user_id = ? AND level = ? AND part = ? AND mode = ?`,
      args: [JSON.stringify(order), userId, level, part, mode],
    });
  }
  return {
    order,
    position: Math.min(Number(rows[0].position), order.length - 1),
  };
}

function newOrderStatement(key: PartKey, mode: Mode, order: string[]) {
  return {
    sql: `INSERT INTO part_orders (user_id, level, part, mode, word_ids)
          VALUES (?, ?, ?, ?, ?)
          ON CONFLICT DO UPDATE SET word_ids = excluded.word_ids, position = 0`,
    args: [key.userId, key.level, key.part, mode, JSON.stringify(order)],
  };
}

/* ---------- Study ---------- */

export async function listStudyProgress(
  userId: string,
  level: Level,
): Promise<StudyProgress[]> {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `SELECT part, position FROM part_orders
          WHERE user_id = ? AND level = ? AND mode = 'study'`,
    args: [userId, level],
  });
  return rows.map((row) => ({
    part: Number(row.part),
    position: Number(row.position),
  }));
}

export async function openStudy(key: PartKey): Promise<StudySession> {
  const { order, position } = await openOrder(key, "study");
  return { words: getWords(order), position };
}

export async function saveStudyPosition(key: PartKey, position: number) {
  const db = await getDb();
  await db.execute({
    sql: `UPDATE part_orders SET position = ?
          WHERE user_id = ? AND level = ? AND part = ? AND mode = 'study'`,
    args: [position, key.userId, key.level, key.part],
  });
}

export async function resetStudy(key: PartKey): Promise<StudySession> {
  const db = await getDb();
  const order = shuffle(currentWordIds(key));
  await db.execute(newOrderStatement(key, "study", order));
  return { words: getWords(order), position: 0 };
}

/* ---------- Tests ---------- */

const SELECT_TEST = `
  SELECT t.*,
    json_array_length(t.word_ids) AS total,
    (SELECT COUNT(*) FROM test_answers a WHERE a.test_id = t.id AND a.known = 1) AS known,
    (SELECT COUNT(*) FROM test_answers a WHERE a.test_id = t.id AND a.known = 0) AS unknown
  FROM tests t`;

function toRecord(row: Row): TestRecord {
  return {
    id: String(row.id),
    level: row.level as Level,
    part: Number(row.part),
    round: Number(row.round),
    total: Number(row.total),
    known: Number(row.known),
    unknown: Number(row.unknown),
    updatedAt: Number(row.updated_at),
    completedAt: row.completed_at === null ? null : Number(row.completed_at),
  };
}

async function toSession(row: Row): Promise<TestSession> {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: "SELECT word_id, known FROM test_answers WHERE test_id = ?",
    args: [String(row.id)],
  });
  const answers: Answers = Object.fromEntries(
    rows.map((answer) => [String(answer.word_id), Number(answer.known) === 1]),
  );
  return {
    ...toRecord(row),
    words: getWords(JSON.parse(String(row.word_ids))),
    answers,
  };
}

/** Newest activity first; all parts of the level when part is omitted. */
export async function listTests(
  userId: string,
  level: Level,
  part?: number,
): Promise<TestRecord[]> {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `${SELECT_TEST} WHERE t.user_id = ? AND t.level = ?
          ${part === undefined ? "" : "AND t.part = ?"}
          ORDER BY COALESCE(t.completed_at, t.updated_at) DESC, t.round DESC`,
    args: part === undefined ? [userId, level] : [userId, level, part],
  });
  return rows.map(toRecord);
}

export async function getTest(userId: string, id: string) {
  const db = await getDb();
  const { rows } = await db.execute({
    sql: `${SELECT_TEST} WHERE t.user_id = ? AND t.id = ?`,
    args: [userId, id],
  });
  return rows[0] ? toSession(rows[0]) : null;
}

/** Resumes the part's unfinished test, or starts the part's next round. */
export async function openTest(key: PartKey): Promise<TestSession> {
  const { userId, level, part } = key;
  const db = await getDb();
  const findInProgress = async () => {
    const { rows } = await db.execute({
      sql: `${SELECT_TEST} WHERE t.user_id = ? AND t.level = ? AND t.part = ?
            AND t.completed_at IS NULL`,
      args: [userId, level, part],
    });
    return rows[0];
  };

  let row = await findInProgress();
  if (!row) {
    const { order } = await openOrder(key, "test");
    await db.execute({
      sql: `INSERT INTO tests (id, user_id, level, part, round, word_ids, updated_at)
            SELECT ?, ?, ?, ?, COALESCE(MAX(round), 0) + 1, ?, ?
            FROM tests WHERE user_id = ? AND level = ? AND part = ?
            ON CONFLICT DO NOTHING`,
      args: [
        randomUUID(),
        userId,
        level,
        part,
        JSON.stringify(order),
        Date.now(),
        userId,
        level,
        part,
      ],
    });
    row = await findInProgress();
  }
  return toSession(row);
}

/** Reshuffles the part and restarts its unfinished test from the first word. */
export async function resetTest(key: PartKey): Promise<TestSession> {
  const { userId, level, part } = key;
  const db = await getDb();
  const order = shuffle(currentWordIds(key));
  const inProgress = `user_id = ? AND level = ? AND part = ? AND completed_at IS NULL`;
  await db.batch(
    [
      newOrderStatement(key, "test", order),
      {
        sql: `DELETE FROM test_answers
              WHERE test_id IN (SELECT id FROM tests WHERE ${inProgress})`,
        args: [userId, level, part],
      },
      {
        sql: `UPDATE tests SET word_ids = ?, updated_at = ? WHERE ${inProgress}`,
        args: [JSON.stringify(order), Date.now(), userId, level, part],
      },
    ],
    "write",
  );
  return openTest(key);
}

/** Saves one answer and completes the test once every word is answered. */
export async function saveAnswer(
  userId: string,
  testId: string,
  wordId: string,
  known: boolean,
): Promise<{ completed: boolean } | null> {
  const db = await getDb();
  const now = Date.now();
  const unfinished = "id = ? AND user_id = ? AND completed_at IS NULL";
  const results = await db.batch(
    [
      {
        sql: `INSERT INTO test_answers (test_id, word_id, known)
              SELECT id, ?, ? FROM tests
              WHERE ${unfinished}
                AND EXISTS (SELECT 1 FROM json_each(word_ids) WHERE value = ?)
              ON CONFLICT DO UPDATE SET known = excluded.known`,
        args: [wordId, known ? 1 : 0, testId, userId, wordId],
      },
      {
        sql: `UPDATE tests SET
                updated_at = ?,
                completed_at = CASE
                  WHEN (SELECT COUNT(*) FROM test_answers WHERE test_id = tests.id)
                    >= json_array_length(word_ids)
                  THEN ? END
              WHERE ${unfinished}`,
        args: [now, now, testId, userId],
      },
      {
        sql: "SELECT completed_at FROM tests WHERE id = ? AND user_id = ?",
        args: [testId, userId],
      },
    ],
    "write",
  );
  const row = results[2].rows[0];
  return row ? { completed: row.completed_at !== null } : null;
}

export async function deleteTest(userId: string, id: string) {
  const db = await getDb();
  await db.batch(
    [
      {
        sql: `DELETE FROM test_answers
              WHERE test_id IN (SELECT id FROM tests WHERE id = ? AND user_id = ?)`,
        args: [id, userId],
      },
      {
        sql: "DELETE FROM tests WHERE id = ? AND user_id = ?",
        args: [id, userId],
      },
    ],
    "write",
  );
}
