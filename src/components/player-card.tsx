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
  crestImage,
}: {
  player: PlayerProfile;
  featured?: boolean;
  kitImage?: string;
  crestImage?: string;
}) {
  const rawId = useId().replace(/:/g, "");
  const crest = crestImage ?? (isFutsal360Team(player.team) ? "/f360-logo.png" : "/logo.png");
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
          d="M24 14h252c10 0 16 7 16 16v246c0 26-18 46-54 66l-72 58c-8 7-20 7-28 0l-72-58c-36-20-54-40-54-66V30c0-9 6-16 16-16z"
          fill={`url(#${gold})`}
        />
        <path
          d="M34 24h232c8 0 12 5 12 12v240c0 20-16 36-46 54l-66 52c-6 5-16 5-22 0l-66-52c-30-18-46-34-46-54V36c0-7 4-12 12-12z"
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
      <div className="absolute inset-0 flex flex-col px-[13%] pb-[14%] pt-[9%] text-white">
        <div className="flex items-start justify-between gap-3">
          <div>
            <img src={crest} alt="" className="h-14 w-14 rounded-full bg-white object-contain p-0.5" />
            <p className="mt-1 text-sm font-black tracking-[0.18em] text-white">{positionCode[player.position]}</p>
            <p className="sr-only">{player.position}. Shirt number {player.number}.</p>
          </div>
          <span className="rounded-full bg-black/35 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wide text-[#ffe08a]">
            {player.division}
          </span>
        </div>
        <div className="flex flex-1 items-end justify-center">
          <FutsalShirt
            number={player.number}
            color={player.shirtColor}
            name={player.name}
            team={kitImage ? undefined : player.team}
            kitImage={kitImage}
            className={featured ? "w-[48%]" : "w-[44%]"}
          />
        </div>
        <div className="mt-1 text-center">
          <h3 className={`truncate font-black uppercase tracking-[0.12em] ${featured ? "text-xl" : "text-lg"}`}>
            {player.name}
          </h3>
          <p className="truncate text-[0.7rem] font-semibold uppercase tracking-wide text-white/80">{player.team}</p>
        </div>
        <dl className="mt-2 grid grid-cols-4 border-t border-[#ffe08a]/70 pt-2">
          {headlineStats.map((stat) => (
            <div key={stat.key} className="text-center">
              <dd className={`font-black leading-none tabular-nums text-white ${featured ? "text-3xl" : "text-2xl"}`} style={{ textShadow: "0 1px 0 #06341c" }}>
                {player[stat.key]}
              </dd>
              <dt className="mt-1 text-[0.65rem] font-bold uppercase tracking-wide text-[#ffe08a]">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
