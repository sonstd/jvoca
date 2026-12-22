import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/status";
import { RecordList } from "@/components/record-list";
import { LEVELS, isLevel } from "@/lib/types";
import { getParts } from "@/lib/words";

export const metadata: Metadata = { title: "테스트 기록" };

export function generateStaticParams() {
  return LEVELS.flatMap((level) =>
    getParts(level).map(({ part }) => ({ level, part: String(part) })),
  );
}

export default function Page({ params }: PageProps<"/records/[level]/[part]">) {
  return (
    <Suspense fallback={<Loading />}>
      {params.then(({ level, part }) => {
        if (
          !isLevel(level) ||
          !getParts(level).some((info) => String(info.part) === part)
        ) {
          notFound();
        }
        return <RecordList level={level} part={Number(part)} />;
      })}
    </Suspense>
  );
}
