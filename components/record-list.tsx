"use client";

import Link from "next/link";
import { ConfirmButton } from "./confirm-button";
import { RunnerHeader } from "./runner-header";
import { ScoreBar, ScoreCounts } from "./score-bar";
import { LoadError, Loading } from "./status";
import { request, useResource } from "@/lib/api-client";
import { formatDateTime, percent } from "@/lib/format";
import type { Level, TestRecord } from "@/lib/types";

export function RecordList({ level, part }: { level: Level; part: number }) {
  return (
    <>
      <RunnerHeader
        backHref={`/records/${level}`}
        backLabel={`${level.toUpperCase()} 파트 선택`}
        title={`${level.toUpperCase()} Part ${part} 테스트 기록`}
      />
      <Records level={level} part={part} />
    </>
  );
}

function Records({ level, part }: { level: Level; part: number }) {
  const records = useResource<TestRecord[]>(
    "GET",
    `/api/records?level=${level}&part=${part}`,
  );

  if (records.error) {
    return <LoadError message={records.error} onRetry={records.retry} />;
  }
  const list = records.data;
  if (!list) return <Loading />;
  if (list.length === 0) {
    return (
      <div className="py-24 text-center">
        <p>아직 이 파트의 테스트 기록이 없습니다.</p>
        <Link href={`/test/${level}/${part}`} className="btn btn-primary mt-4">
          테스트 시작하기
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {list.map((record) => (
        <RecordItem
          key={record.id}
          record={record}
          onDelete={async () => {
            await request("DELETE", `/api/records/${record.id}`);
            records.setData(list.filter(({ id }) => id !== record.id));
          }}
        />
      ))}
    </ul>
  );
}

function RecordItem({
  record,
  onDelete,
}: {
  record: TestRecord;
  onDelete: () => Promise<void>;
}) {
  const { id, level, part, round, total, known, unknown, completedAt } = record;
  const completed = completedAt !== null;

  return (
    <li className="rounded-xl border border-line bg-card p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="text-lg font-bold">{round}회차</h2>
        <span
          className={`rounded-md px-2 py-0.5 text-sm font-medium ${
            completed ? "bg-ai-soft text-ai" : "border border-line text-muted"
          }`}
        >
          {completed ? "테스트 완료" : "진행 중"}
        </span>
        {completed && (
          <time
            dateTime={new Date(completedAt).toISOString()}
            className="text-sm text-muted sm:ml-auto"
          >
            {formatDateTime(completedAt)}
          </time>
        )}
      </div>
      <p className="mt-3 mb-2">
        {completed ? (
          <>
            {total}단어 중 {known}단어를 알고 있음{" "}
            <strong className="ml-1">{percent(known, total)}</strong>
          </>
        ) : (
          <>
            {total}단어 중 {known + unknown + 1}번째 단어 진행 중
          </>
        )}
      </p>
      <ScoreBar known={known} unknown={unknown} total={total} />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm">
          <ScoreCounts known={known} unknown={unknown} />
        </span>
        <div className="flex flex-wrap gap-2 text-sm">
          <ConfirmButton
            className="btn btn-danger"
            title="이 기록을 삭제할까요?"
            message={`${level.toUpperCase()} ${round}회차 · Part ${part} 기록을 삭제합니다. 삭제한 기록은 되돌릴 수 없습니다.`}
            confirmLabel="삭제"
            onConfirm={onDelete}
          >
            삭제
          </ConfirmButton>
          {completed ? (
            <>
              <Link href={`/result/${id}`} className="btn">
                결과 보기
              </Link>
              {known < total && (
                <Link href={`/review/${id}`} className="btn btn-primary">
                  복습하기
                </Link>
              )}
            </>
          ) : (
            <Link href={`/test/${level}/${part}`} className="btn btn-primary">
              이어하기
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}
