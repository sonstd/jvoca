"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/study/n5", label: "학습", paths: ["study"] },
  { href: "/test/n5", label: "테스트", paths: ["test"] },
  { href: "/records/n5", label: "테스트 기록", paths: ["records", "result", "review"] },
];

export function ActiveNav() {
  return <Nav section={usePathname().split("/")[1]} />;
}

export function Nav({ section }: { section?: string }) {
  return (
    <nav className="flex gap-1">
      {ITEMS.map(({ href, label, paths }) => {
        const active = section !== undefined && paths.includes(section);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-3 py-2 font-medium whitespace-nowrap ${
              active ? "bg-ai-soft text-ai" : "text-muted hover:text-ink"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
