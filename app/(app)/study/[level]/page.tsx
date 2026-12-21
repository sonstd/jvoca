import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LevelTabs } from "@/components/level-tabs";
import { StudyParts } from "@/components/part-list";
import { Loading } from "@/components/status";
import { LEVELS, isLevel } from "@/lib/types";
import { getParts } from "@/lib/words";

export const metadata: Metadata = { title: "학습" };

export function generateStaticParams() {
  return LEVELS.map((level) => ({ level }));
}

export default function Page({ params }: PageProps<"/study/[level]">) {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">학습</h1>
      <Suspense fallback={<Loading />}>
        {params.then(({ level }) => {
          if (!isLevel(level)) notFound();
          return (
            <>
              <LevelTabs base="study" current={level} />
              <StudyParts level={level} parts={getParts(level)} />
            </>
          );
        })}
      </Suspense>
    </>
  );
}
