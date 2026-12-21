export const LEVELS = ["n5", "n4", "n3"] as const;
export type Level = (typeof LEVELS)[number];

export function isLevel(value: unknown): value is Level {
  return LEVELS.includes(value as Level);
}

export type Word = {
  id: string;
  word: string;
  /** Empty when the word is already written in kana. */
  pron: string;
  meaning: string;
  example?: {
    ex_sentence: string;
    ex_pron: string;
    ex_meaning: string;
  };
};

export type PartInfo = { part: number; total: number };

export type StudySession = { words: Word[]; position: number };

export type StudyProgress = { part: number; position: number };

/** Word id -> whether the user knew it. */
export type Answers = Record<string, boolean>;

export type TestRecord = {
  id: string;
  level: Level;
  part: number;
  round: number;
  total: number;
  known: number;
  unknown: number;
  updatedAt: number;
  /** null while the test is still in progress. */
  completedAt: number | null;
};

export type TestSession = TestRecord & { words: Word[]; answers: Answers };
