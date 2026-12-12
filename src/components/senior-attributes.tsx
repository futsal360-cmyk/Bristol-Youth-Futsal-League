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
            <li key={group.key} className="relative grid grid-cols-[6.6rem_1fr_2.2rem] items-center gap-3 hover:z-30 focus-within:z-30">
              <AttributeLabel label={group.label} note={attributeNotes[group.key]} place={group.key === "defence" || group.key === "ballWinning" ? "above" : "below"} />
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

const scoreScale = "75 is the average of teammates with at least three games for this team. Each point above or below that average moves the score by 1.5.";

const attributeNotes = {
  passing: `Positive passes minus negative passes, per 20 minutes, from this team’s games only. ${scoreScale}`,
  dribbling: `Positive dribbles minus negative dribbles, per 20 minutes, from this team’s games only. ${scoreScale}`,
  shooting: `Shots per 20 minutes, from this team’s games only. ${scoreScale} The score then moves by half a point for each goal above or below the team average.`,
  movement: `Positive receives per 20 minutes, from this team’s games only. ${scoreScale}`,
  ballWinning: `Ball wins per 20 minutes, from this team’s games only. ${scoreScale}`,
  defence: `Negative tackles per 20 minutes, from this team’s games only. Fewer is better. 75 is the average of teammates with at least three games for this team. Each tackle under that average adds 1.5, and each one over it takes 1.5 away.`,
} as const;

function AttributeLabel({ label, note, place }: { label: string; note: string; place: "above" | "below" }) {
  const id = `${label.toLowerCase().replace(/\s+/g, "-")}-score-note`;
  const position = place === "above" ? "bottom-full mb-2" : "top-full mt-2";
  return (
    <span className="group relative z-10 w-fit">
      <button
        type="button"
        className="cursor-help text-left text-[0.7rem] font-bold uppercase tracking-[0.14em] text-[#c5d0dc] underline decoration-dotted decoration-[#c5d0dc]/70 underline-offset-4"
        aria-describedby={id}
      >
        {label}
      </button>
      <span
        id={id}
        role="tooltip"
        className={`pointer-events-none absolute left-0 z-30 hidden w-64 rounded-md border border-[#5c6b82] p-3 text-left text-[0.72rem] font-medium normal-case leading-5 tracking-normal text-white opacity-100 shadow-lg group-hover:block group-focus-within:block ${position}`}
        style={{ backgroundColor: "#0b0f14" }}
      >
        {note}
      </span>
    </span>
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
