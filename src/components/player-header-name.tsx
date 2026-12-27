import { Oswald } from "next/font/google";
import { MonthAwards } from "@/components/senior-leaderboard";
import { PackingLeagueCard } from "@/components/packing-league-card";
import { ratingBand } from "@/data/senior-ratings";
import type { PlayerOfTheMonth } from "@/data/senior-teams";

const playerNameFont = Oswald({
  subsets: ["latin"],
  weight: ["600", "700"],
});

export function PlayerHeaderName({ children }: { children: string }) {
  const parts = children.trim().split(/\s+/).filter(Boolean);
  const given = parts.length > 1 ? parts[0] : null;
  const surname = parts.length > 1 ? parts.slice(1).join(" ") : (parts[0] ?? children);

  return (
    <h1 className={`${playerNameFont.className} mt-1 uppercase tracking-tight text-white`}>
      <span className="sr-only">{children}</span>
      {given ? (
        <span aria-hidden="true" className="block text-lg font-semibold leading-none tracking-[0.18em] text-white/80 sm:text-xl">
          {given}
        </span>
      ) : null}
      <span aria-hidden="true" className="mt-1 block break-words text-5xl font-bold leading-[0.88] sm:text-6xl xl:text-4xl">
        {surname}
      </span>
    </h1>
  );
}

export function PlayerHeaderOverall({ value, name, youthCard = false }: { value: number; name: string; youthCard?: boolean }) {
  const color = ratingBand(value);
  return (
    <div className={`shrink-0 rounded-2xl border px-4 py-3 ${youthCard ? "w-full text-left border-[#7dffa8]/40 bg-[#7dffa8]/10" : "text-right xl:w-full xl:text-left border-white/10 bg-black/25"}`}>
      <p className={`text-[0.65rem] font-bold uppercase tracking-[0.18em] ${youthCard ? "text-[#d9ffe8]" : "text-[#f3d48a]"}`}>Overall</p>
      <p className="mt-1 text-5xl font-black tabular-nums leading-none sm:text-6xl xl:text-5xl" style={{ color, textShadow: `0 0 18px ${color}66` }}>
        <span className="sr-only">{name} overall </span>
        {value}
      </p>
    </div>
  );
}

export function PlayerIdentity({
  name,
  side,
  image,
  overall,
  awards = [],
  boots,
  facts,
  note,
  mission = null,
  youthCard = false,
}: {
  name: string;
  side: string;
  image?: string | null;
  overall?: number | null;
  awards?: PlayerOfTheMonth[];
  boots?: string | null;
  facts?: readonly (readonly [string, string | number])[] | null;
  note?: string | null;
  mission?: { title: string | null; text: string } | null;
  youthCard?: boolean;
}) {
  return (
    <header className={`seniors-hero relative overflow-visible${youthCard ? " youth-pack-hero" : ""}`}>
      <div className={`h-1.5 bg-gradient-to-r ${youthCard ? "from-[#7dffa8] via-[#f6d98a] to-[#c4b5fd]" : "from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]"} xl:hidden`} />
      <div className="w-full px-4 pb-5 pt-4 sm:px-5 xl:px-4">
        <PackingLeagueCard name={name} side={side} image={image} overall={overall} youthCard={youthCard} />
        <div className="mt-4">
          <h1 className="sr-only">{name}</h1>
          {mission ? (
            <div className={`mt-4 rounded-2xl border px-3 py-3 ${youthCard ? "border-[#7dffa8]/35 bg-[#7dffa8]/10" : "border-[#e8b84a]/30 bg-[#e8b84a]/10"}`}>
              <p className={`text-[0.65rem] font-bold uppercase tracking-[0.18em] ${youthCard ? "text-[#d9ffe8]" : "text-[#f3d48a]"}`}>Your mission</p>
              {mission.title ? <p className="mt-1 text-sm font-semibold text-white">{mission.title}</p> : null}
              <p className={`mt-1 text-sm leading-6 ${youthCard ? "text-[#d9ffe8]" : "text-[#f3d48a]"}`}>{mission.text}</p>
            </div>
          ) : null}
          <MonthAwards awards={awards} />
          {boots ? (
            <img src={boots} alt={`${name}'s futsal boots`} width={192} height={96} loading="lazy" className="mt-4 h-20 w-auto max-w-[16rem] rounded-2xl bg-white object-contain px-3 py-2 shadow-[0_12px_30px_rgba(0,0,0,0.28)]" />
          ) : null}
          {facts && facts.length > 0 ? (
            <dl className="mt-5 grid grid-cols-2 gap-2">
              {facts.map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2.5 backdrop-blur-sm">
                  <dt className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[#f3d48a]">{label}</dt>
                  <dd className="mt-1 text-2xl font-black tabular-nums text-white">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {note ? (
            <p className="mt-4 rounded-2xl border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-3 py-2 text-sm text-[#f3d48a]">{note}</p>
          ) : null}
        </div>
      </div>
    </header>
  );
}
