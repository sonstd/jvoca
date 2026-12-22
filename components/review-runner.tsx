"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ComponentProps } from "react";
import { Quiz } from "./quiz";
import { RunnerHeader } from "./runner-header";
import { LoadError, Loading } from "./status";
import { useResource } from "@/lib/api-client";
import type { TestSession, Word } from "@/lib/types";

/** Retests the words missed in a finished test. Nothing here is saved. */
export function ReviewRunner({ id }: { id: string }) {
  // A new id per visit, so a review reopened from a link starts over.
  const { bfcacheId } = useRouter();
  const [run, setRun] = useState(0);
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
          <ReviewQuiz key={`${bfcacheId}-${run}`} words={missed}>
            {(known) => (
              <div className="py-20 text-center">
                <h2 className="text-2xl font-bold">복습을 마쳤습니다</h2>
                <p className="mt-2 text-muted">
                  {missed.length}단어 중 {known}단어를 알고 있었습니다.
                </p>
                <div className="mt-8 flex justify-center gap-3">
                  <button className="btn" onClick={() => setRun(run + 1)}>
                    다시 복습하기
                  </button>
                  <Link href={recordsHref} className="btn btn-primary">
                    테스트 기록으로
                  </Link>
                </div>
              </div>
            )}
          </ReviewQuiz>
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

/** Shuffles once per mount, and each review run mounts a new one. */
function ReviewQuiz({
  words,
  children,
}: {
  words: Word[];
  children: ComponentProps<typeof Quiz>["children"];
}) {
  const [order] = useState(() => shuffle(words));
  return <Quiz words={order}>{children}</Quiz>;
}
