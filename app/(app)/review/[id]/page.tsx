import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/status";
import { ReviewRunner } from "@/components/review-runner";

export const metadata: Metadata = { title: "복습하기" };

export default function Page({ params }: PageProps<"/review/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      {params.then(({ id }) => (
        <ReviewRunner id={id} />
      ))}
    </Suspense>
  );
}
