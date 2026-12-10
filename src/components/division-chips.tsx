import Link from "next/link";
import { ageGroups, type AgeGroup } from "@/data/demo";
import { DivisionName } from "@/components/division-name";

export function DivisionChips({ selected, path }: { selected: AgeGroup; path: string }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Division">
      {ageGroups.map((group) => {
        const active = group === selected;
        return (
          <Link
            key={group}
            href={`${path}?division=${encodeURIComponent(group)}`}
            scroll={false}
            aria-current={active ? "true" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              active
                ? "bg-[#5c2d91] text-white"
                : "border border-line bg-white text-brand hover:border-[#e89020]"
            }`}
          >
            <DivisionName division={group} surface={active ? "dark" : "light"} />
          </Link>
        );
      })}
    </div>
  );
}
