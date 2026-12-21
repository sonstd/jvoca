import "server-only";
import fs from "node:fs";
import path from "node:path";
import { LEVELS, type Level, type PartInfo, type Word } from "./types";

// words/<level>/<level>_part<number>.json
function readLevel(level: Level): Map<number, Word[]> {
  const dir = path.join(process.cwd(), "words", level);
  const parts = fs.readdirSync(dir).flatMap((file) => {
    const match = file.match(/_part(\d+)\.json$/);
    if (!match) return [];
    const words: Word[] = JSON.parse(
      fs.readFileSync(path.join(dir, file), "utf8"),
    );
    return [[Number(match[1]), words] as const];
  });
  return new Map(parts.sort(([a], [b]) => a - b));
}

const library = new Map(LEVELS.map((level) => [level, readLevel(level)]));

const wordsById = new Map(
  [...library.values()].flatMap((parts) =>
    [...parts.values()].flat().map((word) => [word.id, word] as const),
  ),
);

export function getParts(level: Level): PartInfo[] {
  return [...library.get(level)!].map(([part, words]) => ({
    part,
    total: words.length,
  }));
}

export function getPartWordIds(level: Level, part: number) {
  return library.get(level)!.get(part)?.map((word) => word.id);
}

/** Old records may point at words that were later removed from the data. */
export function getWords(ids: string[]): Word[] {
  return ids.map(
    (id) =>
      wordsById.get(id) ?? {
        id,
        word: "(삭제된 단어)",
        pron: "",
        meaning: "단어 데이터에서 삭제되었습니다",
      },
  );
}
