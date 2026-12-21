import Link from "next/link";
import { LEVELS, type Level } from "@/lib/types";

export function LevelTabs({
  base,
  current,
}: {
  base: "study" | "test" | "records";
  current: Level;
}) {
  return (
    <nav aria-label="레벨" className="mb-6 flex border-b border-line">
      {LEVELS.map((level) => (
        <Link
          key={level}
          href={`/${base}/${level}`}
          aria-current={level === current ? "page" : undefined}
          className={`-mb-px border-b-2 px-6 py-3 text-lg font-bold ${
            level === current
              ? "border-ai text-ai"
              : "border-transparent text-muted hover:text-ink"
          }`}
        >
          {level.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}
