import { useId } from "react";
import type { FutsalPosition, PlayerProfile } from "@/data/players";
import { FutsalShirt, isFutsal360Team } from "@/components/futsal-shirt";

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
  kitImage,
}: {
  player: PlayerProfile;
  featured?: boolean;
  kitImage?: string;
}) {
  const rawId = useId().replace(/:/g, "");
  const crest = isFutsal360Team(player.team);
  const gold = `${rawId}-gold`;
  const face = `${rawId}-face`;
  const shine = `${rawId}-shine`;

  return (
    <article className={`relative mx-auto w-full ${featured ? "max-w-[22rem]" : "max-w-[19rem]"}`}>
      <svg viewBox="0 0 300 430" className="block h-auto w-full drop-shadow-[0_16px_24px_rgba(5,8,12,0.35)]" aria-hidden="true">
        <defs>
          <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff1c2" />
            <stop offset="28%" stopColor="#fd9b1a" />
            <stop offset="62%" stopColor="#8a5a12" />
            <stop offset="100%" stopColor="#ffe08a" />
          </linearGradient>
          <linearGradient id={face} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor={featured ? "#128a4e" : "#0c6b3c"} />
            <stop offset="48%" stopColor="#06341c" />
            <stop offset="100%" stopColor="#07140e" />
          </linearGradient>
          <linearGradient id={shine} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="42%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M24 14h252c10 0 16 7 16 16v214c0 34-22 62-62 92l-68 68c-7 7-17 7-24 0l-68-68c-40-30-62-58-62-92V30c0-9 6-16 16-16z"
          fill={`url(#${gold})`}
        />
        <path
          d="M34 24h232c8 0 12 5 12 12v208c0 30-20 55-56 82l-62 62c-5 5-13 5-18 0l-62-62c-36-27-56-52-56-82V36c0-7 4-12 12-12z"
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
      <div className="absolute inset-0 flex flex-col px-[14%] pb-[16%] pt-[11%] text-white">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className={`font-black leading-none tracking-tight text-[#ffe08a] ${featured ? "text-5xl" : "text-4xl"}`}>
              {player.number}
            </p>
            <p className="mt-1 text-sm font-black tracking-[0.18em] text-white">{positionCode[player.position]}</p>
            <p className="sr-only">{player.position}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            {crest ? <img src="/f360-logo.png" alt="" className="h-11 w-11 object-contain" /> : null}
            <span className="rounded-full bg-black/25 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wide text-[#ffe08a]">
              {player.division}
            </span>
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center py-1">
          <FutsalShirt
            number={player.number}
            color={player.shirtColor}
            name={player.name}
            team={kitImage ? undefined : player.team}
            kitImage={kitImage}
            className={featured ? "w-[58%]" : "w-[52%]"}
          />
        </div>
        <div className="text-center">
          <h3 className={`truncate font-black uppercase tracking-[0.12em] ${featured ? "text-2xl" : "text-xl"}`}>
            {player.name}
          </h3>
          <p className="truncate text-xs font-semibold uppercase tracking-wide text-white/75">{player.team}</p>
        </div>
        <dl className="mt-3 grid grid-cols-4 border-t border-[#ffe08a]/40 pt-2">
          {headlineStats.map((stat) => (
            <div key={stat.key} className="text-center">
              <dd className={`font-black leading-none tabular-nums text-[#ffe08a] ${featured ? "text-2xl" : "text-xl"}`}>
                {player[stat.key]}
              </dd>
              <dt className="mt-1 text-[0.62rem] font-bold uppercase tracking-wide text-white/80">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
