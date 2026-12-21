import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/status";
import { StudyRunner } from "@/components/study-runner";
import { LEVELS, isLevel } from "@/lib/types";
import { getParts } from "@/lib/words";

export const metadata: Metadata = { title: "학습" };

export function generateStaticParams() {
  return LEVELS.flatMap((level) =>
    getParts(level).map(({ part }) => ({ level, part: String(part) })),
  );
}

export default function Page({ params }: PageProps<"/study/[level]/[part]">) {
  return (
    <Suspense fallback={<Loading />}>
      {params.then(({ level, part }) => {
        if (
          !isLevel(level) ||
          !getParts(level).some((info) => String(info.part) === part)
        ) {
          notFound();
        }
        return <StudyRunner level={level} part={Number(part)} />;
      })}
    </Suspense>
  );
}
