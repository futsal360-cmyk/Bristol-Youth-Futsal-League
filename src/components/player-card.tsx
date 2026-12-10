import { useId } from "react";
import type { FutsalPosition, PlayerProfile } from "@/data/players";
import { FutsalShirt, teamCrest } from "@/components/futsal-shirt";

const headlineStats = [
  { key: "games", label: "Games" },
  { key: "goals", label: "Goals" },
  { key: "wins", label: "Wins" },
  { key: "mvp", label: "MVPs" },
] as const;

const positionCode: Record<FutsalPosition, string> = {
  Goalkeeper: "GK",
  Fixo: "FIX",
  Ala: "ALA",
  Pivot: "PIV",
};

export function PlayerCard({
  player,
  featured = false,
  compact = false,
  mini = false,
  kitImage,
  crestImage,
}: {
  player: PlayerProfile;
  featured?: boolean;
  compact?: boolean;
  mini?: boolean;
  kitImage?: string;
  crestImage?: string;
}) {
  const tight = mini || compact;
  const rawId = useId().replace(/:/g, "");
  const crest = crestImage ?? teamCrest(player.team) ?? "/logo.png";
  const gold = `${rawId}-gold`;
  const face = `${rawId}-face`;
  const shine = `${rawId}-shine`;

  return (
    <article className={`relative mx-auto w-full ${mini ? "max-w-[8.75rem]" : compact ? "max-w-[12.5rem]" : featured ? "max-w-[22rem]" : "max-w-[19rem]"}`}>
      <svg viewBox="0 0 300 430" className="block h-auto w-full drop-shadow-[0_16px_24px_rgba(5,8,12,0.35)]" aria-hidden="true">
        <defs>
          <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff1c2" />
            <stop offset="28%" stopColor="#e89020" />
            <stop offset="62%" stopColor="#8a5a12" />
            <stop offset="100%" stopColor="#ffe08a" />
          </linearGradient>
          <linearGradient id={face} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor={featured ? "#3a3a3a" : "#2b2b2b"} />
            <stop offset="48%" stopColor="#1f1f1f" />
            <stop offset="100%" stopColor="#141414" />
          </linearGradient>
          <linearGradient id={shine} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="42%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M20 12h260c12 0 16 8 16 20v286c0 30-26 50-86 74l-48 26c-8 6-20 6-28 0l-48-26c-60-24-86-44-86-74V32c0-12 4-20 16-20z"
          fill={`url(#${gold})`}
        />
        <path
          d="M30 22h240c8 0 12 6 12 14v280c0 24-22 40-74 62l-44 22c-6 4-16 4-22 0l-44-22c-52-22-74-38-74-62V36c0-8 4-14 12-14z"
          fill={`url(#${face})`}
          stroke="#ffe08a"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <path
          d="M34 24h120c-20 48-28 110-18 176 6-58 28-112 70-150-28-16-70-24-172-26z"
          fill={`url(#${shine})`}
        />
      </svg>
      <div className="absolute inset-x-[11%] top-[7%] bottom-[20%] flex flex-col text-white">
        <div className="flex items-start justify-between gap-3">
          <div>
            <img src={crest} alt="" className={`rounded-full bg-white object-contain p-0.5 ${mini ? "h-6 w-6" : compact ? "h-8 w-8" : "h-12 w-12"}`} />
            <p className={`mt-1 font-black tracking-[0.18em] text-white ${mini ? "text-[0.55rem]" : compact ? "text-[0.65rem]" : "text-sm"}`}>{positionCode[player.position]}</p>
            <p className="sr-only">{player.position}. Shirt number {player.number}.</p>
          </div>
          <span className={`rounded-full bg-black/35 font-bold uppercase tracking-wide text-[#ffe08a] ${mini ? "px-1 py-0.5 text-[0.45rem]" : compact ? "px-1.5 py-0.5 text-[0.5rem]" : "px-2.5 py-1 text-[0.65rem]"}`}>
            {player.division}
          </span>
        </div>
        <div className="mt-1 flex justify-center">
          <FutsalShirt
            number={player.number}
            color={player.shirtColor}
            name={player.name}
            team={kitImage ? undefined : player.team}
            kitImage={kitImage}
            className={mini ? "w-14" : compact ? "w-24" : featured ? "w-44" : "w-40"}
          />
        </div>
        <p className="sr-only">{player.name}</p>
        {player.team ? (
          <p className={`mt-1 truncate text-center font-semibold uppercase tracking-wide text-white/80 ${mini ? "text-[0.45rem]" : compact ? "text-[0.55rem]" : "text-[0.7rem]"}`}>{player.team}</p>
        ) : null}
        <dl className={`grid grid-cols-4 border-t border-[#ffe08a]/70 ${tight ? "mt-1 pt-1" : "mt-3 pt-2"}`}>
          {headlineStats.map((stat) => (
            <div key={stat.key} className="text-center">
              <dd className={`font-black leading-none tabular-nums text-white ${mini ? "text-xs" : compact ? "text-base" : featured ? "text-3xl" : "text-2xl"}`}>
                {player[stat.key]}
              </dd>
              <dt className={`font-bold uppercase tracking-wide text-[#ffe08a] ${mini ? "text-[0.4rem]" : compact ? "mt-0.5 text-[0.5rem]" : "mt-1 text-[0.65rem]"}`}>{stat.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
