import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LevelTabs } from "@/components/level-tabs";
import { RecordList } from "@/components/record-list";
import { Loading } from "@/components/status";
import { LEVELS, isLevel } from "@/lib/types";

export const metadata: Metadata = { title: "테스트 기록" };

export function generateStaticParams() {
  return LEVELS.map((level) => ({ level }));
}

export default function Page({ params }: PageProps<"/records/[level]">) {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">테스트 기록</h1>
      <Suspense fallback={<Loading />}>
        {params.then(({ level }) => {
          if (!isLevel(level)) notFound();
          return (
            <>
              <LevelTabs base="records" current={level} />
              <RecordList level={level} />
            </>
          );
        })}
      </Suspense>
    </>
  );
}
