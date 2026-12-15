import Link from "next/link";
import { ageGroups, type AgeGroup } from "@/data/demo";
import { DivisionName } from "@/components/division-name";

export function DivisionChips({ selected, path }: { selected: AgeGroup; path: string }) {
  return (
    <div className="mt-4 flex flex-wrap gap-1 rounded-[1.25rem] bg-black/30 p-1" role="group" aria-label="Division">
      {ageGroups.map((group) => {
        const active = group === selected;
        return (
          <Link
            key={group}
            href={`${path}?division=${encodeURIComponent(group)}`}
            scroll={false}
            aria-current={active ? "true" : undefined}
            className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${
              active ? "bg-white text-[#1a1204]" : "text-white/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            <DivisionName division={group} surface={active ? "light" : "dark"} />
          </Link>
        );
      })}
    </div>
  );
}
