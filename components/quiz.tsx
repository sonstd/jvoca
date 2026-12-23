"use client";

import { useState, type ReactNode } from "react";
import { ScoreBar, ScoreCounts } from "./score-bar";
import { useShortcuts } from "./use-shortcuts";
import { WordCard } from "./word-card";
import type { Answers, Word } from "@/lib/types";

/** Word → reveal → known / unknown → next word. */
export function Quiz({
  words,
  initialAnswers = {},
  onAnswer,
  children,
}: {
  words: Word[];
  initialAnswers?: Answers;
  onAnswer?: (wordId: string, known: boolean) => void;
  /** Shown once every word has been answered. */
  children: (answers: Answers) => ReactNode;
}) {
  const [answers, setAnswers] = useState(initialAnswers);
  const [revealed, setRevealed] = useState(false);

  const results = Object.values(answers);
  const known = results.filter(Boolean).length;
  const unknown = results.length - known;
  const word = words.find(({ id }) => !(id in answers));

  function answer(isKnown: boolean) {
    if (!word || !revealed) return;
    setAnswers({ ...answers, [word.id]: isKnown });
    setRevealed(false);
    onAnswer?.(word.id, isKnown);
  }

  useShortcuts({
    " ": () => setRevealed(true),
    "1": () => answer(true),
    "2": () => answer(false),
  });

  return (
    <>
      <div className="mb-2 flex justify-between text-sm">
        <span className="text-muted tabular-nums">
          {Math.min(results.length + 1, words.length)} / {words.length}
        </span>
        <ScoreCounts known={known} unknown={unknown} />
      </div>
      <ScoreBar known={known} unknown={unknown} total={words.length} />
      {word ? (
        <div className="mx-auto mt-8 max-w-2xl">
          <WordCard key={word.id} word={word} showDetails={revealed} />
          <div className="mt-7 grid grid-cols-2 gap-3">
            {revealed ? (
              <>
                <button
                  className="btn btn-primary min-h-14 text-lg"
                  onClick={() => answer(true)}
                >
                  알고있음
                </button>
                <button
                  className="btn btn-danger min-h-14 text-lg"
                  onClick={() => answer(false)}
                >
                  몰랐음
                </button>
              </>
            ) : (
              <button
                className="btn btn-primary col-span-2 min-h-14 text-lg"
                onClick={() => setRevealed(true)}
              >
                뜻 확인
              </button>
            )}
          </div>
          <p className="mt-4 hidden text-center text-sm text-muted sm:block">
            키보드: Space 뜻 확인, 1 알고있음, 2 몰랐음
          </p>
        </div>
      ) : (
        children(answers)
      )}
    </>
  );
}
