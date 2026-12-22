"use client";

import Link from "next/link";
import { RunnerHeader } from "./runner-header";
import { ScoreBar, ScoreCounts } from "./score-bar";
import { LoadError, Loading } from "./status";
import { useResource } from "@/lib/api-client";
import { formatDateTime, percent } from "@/lib/format";
import type { TestSession } from "@/lib/types";

export function TestResult({ id }: { id: string }) {
  const test = useResource<TestSession>("GET", `/api/records/${id}`);

  if (test.error) return <LoadError message={test.error} onRetry={test.retry} />;
  if (!test.data) return <Loading />;

  const { level, part, round, total, known, unknown, completedAt } = test.data;
  const { words, answers } = test.data;
  const missed = words.filter((word) => answers[word.id] === false);

  return (
    <>
      <RunnerHeader
        backHref={`/records/${level}/${part}`}
        backLabel={`${level.toUpperCase()} Part ${part} 테스트 기록`}
        title={`${level.toUpperCase()} Part ${part} · ${round}회차 결과`}
      />
      {completedAt === null ? (
        <div className="py-24 text-center">
          <p>아직 진행 중인 테스트입니다.</p>
          <Link href={`/test/${level}/${part}`} className="btn mt-4">
            이어하기
          </Link>
        </div>
      ) : (
        <>
          <section className="rounded-xl border border-line bg-card p-6">
            <p className="text-sm text-muted">
              {formatDateTime(completedAt)} 완료
            </p>
            <p className="mt-2 mb-4 flex flex-wrap items-baseline gap-x-3">
              <span className="text-4xl font-bold">{percent(known, total)}</span>
              <span>
                {total}단어 중 {known}단어를 알고 있습니다
              </span>
            </p>
            <ScoreBar known={known} unknown={unknown} total={total} />
            <p className="mt-2 text-sm">
              <ScoreCounts known={known} unknown={unknown} />
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {missed.length > 0 && (
                <Link href={`/review/${id}`} className="btn btn-primary">
                  복습하기
                </Link>
              )}
              <Link href={`/records/${level}/${part}`} className="btn">
                테스트 기록 보기
              </Link>
            </div>
          </section>
          {missed.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-3 text-lg font-bold">
                몰랐던 단어 {missed.length}개
              </h2>
              <ul className="divide-y divide-line rounded-xl border border-line bg-card">
                {missed.map((word) => (
                  <li
                    key={word.id}
                    className="grid gap-x-4 px-5 py-3 sm:grid-cols-[1fr_1fr_2fr] sm:items-baseline"
                  >
                    <span lang="ja" className="text-lg font-semibold">
                      {word.word}
                    </span>
                    <span lang="ja" className="text-ai">
                      {word.pron}
                    </span>
                    <span>{word.meaning}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}
