"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { LoadError, Loading } from "./status";
import { ScoreBar } from "./score-bar";
import { useResource } from "@/lib/api-client";
import { percent } from "@/lib/format";
import type { Level, PartInfo, StudyProgress, TestRecord } from "@/lib/types";

type Props = { level: Level; parts: PartInfo[] };

export function StudyParts({ level, parts }: Props) {
  const progress = useResource<StudyProgress[]>("GET", `/api/study?level=${level}`);
  if (progress.error) {
    return <LoadError message={progress.error} onRetry={progress.retry} />;
  }
  if (!progress.data) return <Loading />;

  const positions = new Map(progress.data.map((p) => [p.part, p.position]));
  return (
    <PartGrid>
      {parts.map(({ part, total }) => {
        const position = positions.get(part);
        const seen = position === undefined ? 0 : Math.min(position + 1, total);
        return (
          <PartTile
            key={part}
            href={`/study/${level}/${part}`}
            part={part}
            total={total}
            status={seen === 0 ? "시작 전" : `${seen}번째 단어 학습 중`}
            bar={<ScoreBar known={seen} unknown={0} total={total} />}
          />
        );
      })}
    </PartGrid>
  );
}

export function TestParts(props: Props) {
  return <TestRecordParts {...props} base="test" />;
}

export function RecordParts(props: Props) {
  return <TestRecordParts {...props} base="records" />;
}

function TestRecordParts({
  level,
  parts,
  base,
}: Props & { base: "test" | "records" }) {
  const records = useResource<TestRecord[]>("GET", `/api/records?level=${level}`);
  if (records.error) {
    return <LoadError message={records.error} onRetry={records.retry} />;
  }
  if (!records.data) return <Loading />;

  return (
    <PartGrid>
      {parts.map(({ part, total }) => {
        // Records are sorted newest first.
        const own = records.data!.filter((record) => record.part === part);
        const record = own.find((r) => r.completedAt === null) ?? own[0];
        let status = base === "test" ? "시작 전" : "기록 없음";
        if (record && base === "records") {
          status = `기록 ${own.length}개`;
        } else if (record) {
          status =
            record.completedAt === null
              ? `${record.known + record.unknown}단어까지 진행`
              : `최근 정답률 ${percent(record.known, record.total)}`;
        }
        return (
          <PartTile
            key={part}
            href={`/${base}/${level}/${part}`}
            part={part}
            total={total}
            status={status}
            bar={
              <ScoreBar
                known={record?.known ?? 0}
                unknown={record?.unknown ?? 0}
                total={record?.total ?? total}
              />
            }
          />
        );
      })}
    </PartGrid>
  );
}

function PartGrid({ children }: { children: ReactNode }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {children}
    </ul>
  );
}

function PartTile({
  href,
  part,
  total,
  status,
  bar,
}: {
  href: string;
  part: number;
  total: number;
  status: string;
  bar: ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="block rounded-xl border border-line bg-card p-4 transition-colors hover:border-ai"
      >
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-lg font-bold">Part {part}</span>
          <span className="text-sm text-muted">{total}단어</span>
        </span>
        <span className="mt-6 mb-2 block text-sm text-muted">{status}</span>
        {bar}
      </Link>
    </li>
  );
}
