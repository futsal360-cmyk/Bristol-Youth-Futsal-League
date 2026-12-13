import { ratingBand } from "@/data/senior-ratings";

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

