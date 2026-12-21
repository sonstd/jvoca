import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/status";
import { TestResult } from "@/components/test-result";

export const metadata: Metadata = { title: "테스트 결과" };

export default function Page({ params }: PageProps<"/result/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      {params.then(({ id }) => (
        <TestResult id={id} />
      ))}
    </Suspense>
  );
}
