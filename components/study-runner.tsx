"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ConfirmButton } from "./confirm-button";
import { RunnerHeader } from "./runner-header";
import { ScoreBar } from "./score-bar";
import { LoadError, Loading } from "./status";
import { useShortcuts } from "./use-shortcuts";
import { WordCard } from "./word-card";
import { request, save, useResource } from "@/lib/api-client";
import type { Level, StudySession } from "@/lib/types";

export function StudyRunner({ level, part }: { level: Level; part: number }) {
  const url = `/api/study/${level}/${part}`;
  const session = useResource<StudySession>("POST", url);

  return (
    <>
      <RunnerHeader
        backHref={`/study/${level}`}
        backLabel={`${level.toUpperCase()} 파트 선택`}
        title={`${level.toUpperCase()} Part ${part}`}
        action={
          session.data && (
            <ConfirmButton
              className="btn shrink-0 text-sm"
              title="단어 순서를 초기화할까요?"
              message="단어 순서를 다시 섞고, 이 파트의 학습 진행 내역도 처음으로 되돌립니다."
              confirmLabel="초기화"
              onConfirm={async () =>
                session.setData(await request<StudySession>("DELETE", url))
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
        <StudyDeck
          key={session.version}
          url={url}
          session={session.data}
          testHref={`/test/${level}/${part}`}
        />
      ) : (
        <Loading />
      )}
    </>
  );
}

function StudyDeck({
  url,
  session: { words, position },
  testHref,
}: {
  url: string;
  session: StudySession;
  testHref: string;
}) {
  const [index, setIndex] = useState(position);
  const [saveFailed, setSaveFailed] = useState(false);
  const savePosition = useLatestSave(url, setSaveFailed);
  const isLast = index === words.length - 1;

  function move(step: number) {
    const next = index + step;
    if (next < 0 || next >= words.length) return;
    setIndex(next);
    savePosition(next);
  }

  useShortcuts({ ArrowLeft: () => move(-1), ArrowRight: () => move(1) });

  const arrow =
    "btn min-h-14 text-2xl sm:min-h-0 sm:w-16 disabled:cursor-not-allowed";

  return (
    <>
      <p className="mb-2 text-sm text-muted tabular-nums">
        {index + 1} / {words.length}
      </p>
      <ScoreBar known={index + 1} unknown={0} total={words.length} />
      <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-[auto_1fr_auto]">
        <button
          className={`${arrow} order-2 sm:order-none`}
          aria-label="이전 단어"
          disabled={index === 0}
          onClick={() => move(-1)}
        >
          ←
        </button>
        <div className="order-1 col-span-2 sm:order-none sm:col-span-1">
          <WordCard word={words[index]} showDetails />
        </div>
        <button
          className={`${arrow} order-3 sm:order-none`}
          aria-label="다음 단어"
          disabled={isLast}
          onClick={() => move(1)}
        >
          →
        </button>
      </div>
      {saveFailed && (
        <p role="alert" className="mt-8 text-center text-shu">
          진행 위치를 저장하지 못했습니다. 다음 단어로 이동하면 다시 저장합니다.
        </p>
      )}
      {isLast && (
        <p className="mt-10 text-center">
          이 파트의 마지막 단어입니다.{" "}
          <Link href={testHref} className="font-medium text-ai underline underline-offset-4">
            테스트하러 가기
          </Link>
        </p>
      )}
    </>
  );
}

/**
 * Sends one position at a time and skips straight to the newest, so quick
 * clicks can never be stored out of order.
 */
function useLatestSave(url: string, onResult: (failed: boolean) => void) {
  const latest = useRef<number | null>(null);
  const sending = useRef(false);

  return async (position: number) => {
    latest.current = position;
    if (sending.current) return;
    sending.current = true;
    while (latest.current !== null) {
      const next: number = latest.current;
      latest.current = null;
      await save("PATCH", url, { position: next }).then(
        () => onResult(false),
        () => onResult(true),
      );
    }
    sending.current = false;
  };
}
