import { divisionLabel, divisionTone } from "@/data/demo";

const toneClass = {
  dark: {
    gold: "text-[#f0b45a]",
    silver: "text-[#d5dbe3]",
    bronze: "text-[#e0a06a]",
  },
  light: {
    gold: "text-[#8a5a12]",
    silver: "text-[#5c6570]",
    bronze: "text-[#8a4b24]",
  },
};

const toneDot = {
  gold: "bg-[#e8a317]",
  silver: "bg-[#d5dbe3] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.28)]",
  bronze: "bg-[#b87333]",
};

export function DivisionName({
  division,
  surface = "dark",
}: {
  division: string;
  surface?: "dark" | "light";
}) {
  const tone = divisionTone(division);
  return (
    <span className="inline-flex items-center gap-1.5">
      {tone ? (
        <span
          aria-hidden="true"
          className={`inline-block h-3 w-3 shrink-0 rounded-full ${toneDot[tone]}`}
        />
      ) : null}
      <span className={tone ? toneClass[surface][tone] : undefined}>{divisionLabel(division)}</span>
      {tone ? <span className="sr-only">, {tone}</span> : null}
    </span>
  );
}
