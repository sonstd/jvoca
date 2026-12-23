"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Quiz } from "./quiz";
import { RunnerHeader } from "./runner-header";
import { LoadError, Loading } from "./status";
import { useResource } from "@/lib/api-client";
import type { TestSession, Word } from "@/lib/types";

/** Retests the words missed in a finished test. Nothing here is saved. */
export function ReviewRunner({ id }: { id: string }) {
  // A new id per visit, so a review reopened from a link starts over.
  const { bfcacheId } = useRouter();
  const test = useResource<TestSession>("GET", `/api/records/${id}`);

  if (test.error) return <LoadError message={test.error} onRetry={test.retry} />;
  if (!test.data) return <Loading />;

  const { level, part, round, words, answers, completedAt } = test.data;
  const missed = words.filter((word) => answers[word.id] === false);
  const recordsHref = `/records/${level}/${part}`;

  return (
    <>
      <RunnerHeader
        backHref={recordsHref}
        backLabel={`${level.toUpperCase()} Part ${part} 테스트 기록`}
        title={`${level.toUpperCase()} Part ${part} 복습 · ${round}회차`}
      />
      {completedAt === null || missed.length === 0 ? (
        <p className="py-24 text-center">복습할 단어가 없습니다.</p>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted">
            이 테스트에서 몰랐던 단어만 다시 풀어봅니다. 결과는 기록되지 않습니다.
          </p>
          <ReviewSession
            key={bfcacheId}
            missed={missed}
            recordsHref={recordsHref}
          />
        </>
      )}
    </>
  );
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Each run shuffles its words again. A run covers either every word missed in
 * the test or only the words missed in the run before it.
 */
function ReviewSession({
  missed,
  recordsHref,
}: {
  missed: Word[];
  recordsHref: string;
}) {
  const [run, setRun] = useState(() => ({ id: 0, words: shuffle(missed) }));
  const start = (words: Word[]) =>
    setRun({ id: run.id + 1, words: shuffle(words) });

  return (
    <Quiz key={run.id} words={run.words}>
      {(answers) => {
        const total = run.words.length;
        const stillMissed = run.words.filter((word) => !answers[word.id]);
        return (
          <div className="py-20 text-center">
            <h2 className="text-2xl font-bold">복습을 마쳤습니다</h2>
            <p className="mt-2 text-muted">
              {total}단어 중 {total - stillMissed.length}단어를 알고 있었습니다.
            </p>
            <div className="mx-auto mt-8 flex max-w-xs flex-col gap-3">
              {stillMissed.length > 0 && (
                <button
                  className="btn btn-primary"
                  onClick={() => start(stillMissed)}
                >
                  틀린 {stillMissed.length}단어만 다시 복습하기
                </button>
              )}
              <button className="btn" onClick={() => start(missed)}>
                전체 {missed.length}단어 다시 복습하기
              </button>
              <Link
                href={recordsHref}
                className={stillMissed.length > 0 ? "btn" : "btn btn-primary"}
              >
                테스트 기록으로
              </Link>
            </div>
          </div>
        );
      }}
    </Quiz>
  );
}
