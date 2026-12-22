import Link from "next/link";
import type { AgeGroup } from "@/data/demo";

const views = [
  { id: "fixtures", href: "/fixtures", label: "Fixtures" },
  { id: "table", href: "/league-tables", label: "Tables" },
  { id: "results", href: "/results", label: "Results" },
  { id: "stats", href: "/stats", label: "Stats" },
  { id: "teams", href: "/teams", label: "Teams" },
] as const;

export type MatchCentreView = (typeof views)[number]["id"];

export function matchCentreHref(path: string, division: AgeGroup) {
  if (division === "U9/10s") return path;
  return `${path}?division=${encodeURIComponent(division)}`;
}

export function MatchCentreNav({
  current,
  division,
}: {
  current?: MatchCentreView;
  division: AgeGroup;
}) {
  return (
    <nav aria-label="Match centre" className="flex flex-wrap gap-1 rounded-[1.25rem] border border-white/10 bg-black/30 p-1">
      {views.map((view) => {
        const active = view.id === current;
        return (
          <Link
            key={view.id}
            href={matchCentreHref(view.href, division)}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-10 min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-2xl px-1.5 py-2 text-center text-xs font-semibold sm:px-3 sm:text-sm ${
              active ? "bg-white text-[#1a1204]" : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            {view.label}
          </Link>
        );
      })}
    </nav>
  );
}
