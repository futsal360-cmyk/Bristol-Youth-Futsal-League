import { ratingBand, ratingGroups, type SeniorRatings } from "@/data/senior-ratings";

export function SeniorAttributeCard({
  ratings,
  name,
}: {
  ratings: SeniorRatings;
  name: string;
}) {
  return (
    <div className="grid items-center gap-6 sm:grid-cols-[9.5rem_1fr]">
      <OverallBadge value={ratings.overall} name={name} />
      <ul className="grid gap-2.5">
        {ratingGroups.map((group) => {
          const value = ratings[group.key];
          const color = ratingBand(value);
          return (
            <li key={group.key} className="grid grid-cols-[6.6rem_1fr_2.2rem] items-center gap-3">
              <span className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-[#c5d0dc]">{group.label}</span>
              <span className="h-2.5 overflow-hidden rounded-sm bg-black/45 shadow-[inset_0_1px_2px_rgba(0,0,0,0.55)]">
                <span className="block h-full rounded-sm" style={{ width: `${value}%`, background: `linear-gradient(90deg, ${color}cc, ${color})` }} />
              </span>
              <span className="text-right text-xl font-black tabular-nums leading-none" style={{ color }}>
                {value}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function OverallBadge({ value, name, size = "lg" }: { value: number; name?: string; size?: "lg" | "sm" }) {
  const color = ratingBand(value);
  const large = size === "lg";
  return (
    <div className={`mx-auto text-center ${large ? "w-36" : "w-11"}`}>
      <div className="relative mx-auto" style={{ width: large ? "8.5rem" : "2.4rem", height: large ? "9.4rem" : "2.65rem" }}>
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: "#e8b84a", clipPath: "polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)" }}
        />
        <span
          className="absolute flex items-center justify-center font-black tabular-nums"
          style={{
            inset: large ? "5px" : "2px",
            background: `linear-gradient(180deg, #2a2418 0%, #12100c 100%)`,
            clipPath: "polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)",
            color,
            fontSize: large ? "3.4rem" : "0.95rem",
            textShadow: `0 0 16px ${color}88`,
          }}
        >
          <span className="sr-only">{name ? `${name} overall ` : "Overall "}</span>
          {value}
        </span>
      </div>
      {large ? <p className="mt-2 text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#e8b84a]">Overall</p> : null}
    </div>
  );
}

export function RatingNumber({ value }: { value: number }) {
  return (
    <span className="font-black tabular-nums" style={{ color: ratingBand(value) }}>
      {value}
    </span>
  );
}

export function ratingListNote(basis: SeniorRatings["basis"]) {
  const shooting = "Shooting then moves by half a point for each goal above or below the squad average.";
  const wider = "Gaps from 75 are shown a little wider, so stronger and weaker players separate.";
  if (basis === "comparison") return `75 is the average on each attribute. ${wider} ${shooting}`;
  return `75 is the average. ${wider} ${shooting} The other marks are a first look.`;
}
