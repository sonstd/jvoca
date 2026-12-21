import Link from "next/link";
import type { ReactNode } from "react";

export function RunnerHeader({
  backHref,
  backLabel,
  title,
  action,
}: {
  backHref: string;
  backLabel: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <Link
          href={backHref}
          className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
        >
          ← {backLabel}
        </Link>
        <h1 className="mt-1 text-xl font-bold">{title}</h1>
      </div>
      {action}
    </div>
  );
}
