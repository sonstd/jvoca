"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmButton } from "./confirm-button";
import { Quiz } from "./quiz";
import { RunnerHeader } from "./runner-header";
import { LoadError, Loading } from "./status";
import { request, save, useResource } from "@/lib/api-client";
import type { Answers, Level, TestSession } from "@/lib/types";

export function TestRunner({ level, part }: { level: Level; part: number }) {
  const url = `/api/test/${level}/${part}`;
  const session = useResource<TestSession>("POST", url);

  return (
    <>
      <RunnerHeader
        backHref={`/test/${level}`}
        backLabel={`${level.toUpperCase()} 파트 선택`}
        title={`${level.toUpperCase()} Part ${part}${
          session.data ? ` · ${session.data.round}회차` : ""
        }`}
        action={
          session.data && (
            <ConfirmButton
              className="btn shrink-0 text-sm"
              title="단어 순서를 초기화할까요?"
              message="단어 순서를 다시 섞고, 진행 중인 이 테스트의 답변을 모두 지웁니다. 완료된 기록은 그대로 남습니다."
              confirmLabel="초기화"
              onConfirm={async () =>
                session.setData(await request<TestSession>("DELETE", url))
              }
            >
              단어 순서 초기화
            </ConfirmButton>
          )
        }
      />
      {session.error ? (
        <LoadError message={session.error} onRetry={session.retry} />
      ) : session.data ? (
        <ActiveTest key={session.version} test={session.data} />
      ) : (
        <Loading />
      )}
    </>
  );
}

function ActiveTest({ test }: { test: TestSession }) {
  const router = useRouter();
  const [unsaved, setUnsaved] = useState<Answers>({});
  const unsavedIds = Object.keys(unsaved);

  async function saveAnswer(wordId: string, known: boolean) {
    try {
      const { completed } = await save<{ completed: boolean }>(
        "PUT",
        `/api/records/${test.id}/answers`,
        { wordId, known },
      );
      // Replace, so going back does not open the next round.
      if (completed) router.replace(`/result/${test.id}`);
    } catch {
      setUnsaved((current) => ({ ...current, [wordId]: known }));
    }
  }

  function retry() {
    setUnsaved({});
    for (const [wordId, known] of Object.entries(unsaved)) {
      saveAnswer(wordId, known);
    }
  }

  return (
    <>
      {unsavedIds.length > 0 && (
        <div
          role="alert"
          className="mb-4 flex items-center justify-between gap-4 rounded-lg bg-shu-soft px-4 py-3 text-shu"
        >
          답변 {unsavedIds.length}개를 저장하지 못했습니다.
          <button className="btn btn-danger" onClick={retry}>
            다시 저장
          </button>
        </div>
      )}
      <Quiz
        words={test.words}
        initialAnswers={test.answers}
        onAnswer={saveAnswer}
      >
        {() =>
          unsavedIds.length === 0 && <Loading label="결과를 저장하는 중…" />
        }
      </Quiz>
    </>
  );
}
