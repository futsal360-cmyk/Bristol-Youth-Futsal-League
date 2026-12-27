import type { ReactNode } from "react";
import Link from "next/link";
import { PackingLeagueFace } from "@/components/packing-league-card";
import { seniorPortrait } from "@/data/senior-profiles";
import { matchRatingColor, matchRatingText } from "@/data/senior-ratings";
import { seniorBySlug, seniorSlug, type SeniorPlayerName } from "@/data/seniors";
import type { PlayerOfTheMonth } from "@/data/senior-teams";
import type { BalanceRow, ConsistencyRow, ImprovementRow, NegativeRow, RatingRow, TechniciaRow } from "@/data/senior-leaderboard";

const topPlaces = 5;

function points(value: number) {
  return value.toFixed(2);
}

function signedPoints(value: number) {
  const text = Math.abs(value).toFixed(2);
  if (value > 0 || value === 0) return `+${text}`;
  return `-${text}`;
}

function Board({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="leaderboard-card">
      <div className="h-1 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
      <div className="px-5 py-6 sm:px-6">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e8b84a]">{kicker}</p>
        <h2 className="mt-2 text-2xl font-black tracking-tight text-white">{title}</h2>
        <div className="mt-5">{children}</div>
      </div>
    </section>
  );
}

function Name({ name, linked, team }: { name: string; linked: boolean; team?: string }) {
  if (!linked || !seniorBySlug(seniorSlug(name))) return <span className="text-white">{name}</span>;
  const href = team ? `/seniors/${seniorSlug(name)}?team=${team}` : `/seniors/${seniorSlug(name)}`;
  return (
    <Link href={href} className="text-white underline decoration-[#f0c14a]/50 underline-offset-4 hover:decoration-[#f0c14a]">
      {name}
    </Link>
  );
}

function Face({ name, card = false, side }: { name: string; card?: boolean; side?: string }) {
  if (card && side) return <PackingLeagueFace name={name} side={side} />;
  const image = seniorPortrait(name);
  if (!image) return null;
  return (
    <img
      src={image}
      alt=""
      width={48}
      height={48}
      loading="lazy"
      className="h-12 w-12 shrink-0 rounded-full object-cover object-top ring-2 ring-white/15"
    />
  );
}

function Place({ rank }: { rank: number }) {
  const tone = rank <= 3 ? `leaderboard-rank-${rank}` : "";
  return <span className={`leaderboard-rank ${tone}`}>{rank}</span>;
}

export function GoalBoard({
  rows,
  linked,
  notice,
  team,
}: {
  rows: { name: SeniorPlayerName; appearances: number; goals: number }[];
  linked: boolean;
  notice: string | null;
  team?: string;
}) {
  const shown = rows.slice(0, topPlaces);
  return (
    <Board kicker="Golden boot" title="Top goalscorers">
      {notice ? <p className="text-sm leading-6 text-[#f0c14a]">{notice}</p> : null}
      {shown.length === 0 && !notice ? <p className="text-sm text-white/70">No player has three appearances yet.</p> : null}
      {shown.length > 0 ? (
        <ol role="list" className="grid gap-2">
          {shown.map((row, index) => {
            const rank = index + 1;
            return (
              <li key={row.name} className={`leaderboard-slot leaderboard-slot-${rank} flex items-center gap-3 rounded-2xl px-3 py-3`}>
                <Place rank={rank} />
                <Face name={row.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-black tracking-tight">
                    <Name name={row.name} linked={linked} team={team} />
                  </p>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/50">{row.appearances} appearances</p>
                </div>
                <p className="leaderboard-score px-2 py-2 text-2xl font-black tabular-nums text-[#ffe7a3]">{row.goals}</p>
              </li>
            );
          })}
        </ol>
      ) : null}
    </Board>
  );
}

function MonthMedal({ id }: { id: string }) {
  const gold = `${id}-gold`;
  return (
    <svg viewBox="0 0 48 52" className="h-12 w-11 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#9aefff" />
          <stop offset="100%" stopColor="#3b6dff" />
        </linearGradient>
      </defs>
      <path d="M16 28 L11 50 L24 42 L37 50 L32 28" fill="#1d4ed8" />
      <circle cx="24" cy="20" r="15" fill="#0b1c33" />
      <circle cx="24" cy="20" r="13.5" fill={`url(#${gold})`} />
      <circle cx="24" cy="20" r="10.5" fill="none" stroke="#ffffff" strokeOpacity="0.8" />
      <path d="M24 12.2 L26.1 16.8 L31.1 17.3 L27.3 20.6 L28.4 25.5 L24 23 L19.6 25.5 L20.7 20.6 L16.9 17.3 L21.9 16.8 Z" fill="#ffffff" />
    </svg>
  );
}

export function MonthAwards({ awards }: { awards: PlayerOfTheMonth[] }) {
  if (awards.length === 0) return null;
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {awards.map((award) => (
        <li key={award.month} className="group relative z-30">
          <div
            tabIndex={0}
            className="flex items-center gap-2 rounded-2xl border border-[#7ad7ff]/45 bg-[#0c1c2e] py-1.5 pl-1.5 pr-4 shadow-[0_10px_24px_rgba(59,109,255,0.28)] outline-none focus-visible:ring-2 focus-visible:ring-[#7ad7ff]"
            aria-label={`Player of the month ${award.label}. ${award.matches.map((match) => `${match.opponent} ${matchRatingText(match.rating)}`).join(", ")}`}
          >
            <MonthMedal id={`potm-${award.month}`} />
            <span>
              <span className="block text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#9aefff]">Player of the month</span>
              <span className="mt-0.5 block text-sm font-black tracking-tight text-white">{award.label}</span>
            </span>
            <span className="ml-2 text-lg font-black tabular-nums text-[#e7f8ff]">{matchRatingText(award.average)}</span>
          </div>
          <div className="potm-games pointer-events-none absolute left-0 top-full z-50 mt-2 hidden w-72 rounded-2xl border border-white/15 p-3 text-left shadow-[0_16px_40px_rgba(0,0,0,0.55)] group-hover:block group-focus-within:block">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#e8b84a]">Games that month</p>
            <ul className="mt-2 space-y-2">
              {award.matches.map((match) => (
                <li key={`${award.month}-${match.opponent}`} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-white">Vs {match.opponent}</span>
                    {match.score || match.result ? (
                      <span className="block text-xs text-[#9aa6b6]">{[match.score, match.result].filter(Boolean).join(" · ")}</span>
                    ) : null}
                  </span>
                  <span className="text-base font-black tabular-nums" style={{ color: matchRatingColor(match.rating) }}>
                    {matchRatingText(match.rating)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function PlayerOfTheMonthBoard({
  awards,
  linked,
  team,
  side,
  cardFaces = false,
}: {
  awards: PlayerOfTheMonth[];
  linked: boolean;
  team?: string;
  side?: string;
  cardFaces?: boolean;
}) {
  const latest = awards[0];
  const earlier = awards.slice(1);
  return (
    <Board kicker="Player of the month" title={latest ? latest.label : "No winner yet"}>
      {latest ? (
        <>
          <div className="leaderboard-slot leaderboard-slot-1 flex items-center gap-3 rounded-2xl px-3 py-3">
            <Face name={latest.name} card={cardFaces} side={side} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-black tracking-tight">
                <Name name={latest.name} linked={linked} team={team} />
              </p>
              <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/50">
                {latest.games} games
              </p>
            </div>
            <p className="leaderboard-score px-2 py-2 text-2xl font-black tabular-nums text-[#ffe7a3]">{matchRatingText(latest.average)}</p>
          </div>
          {earlier.length > 0 ? (
            <ol className="mt-3 grid gap-2 sm:grid-cols-2">
              {earlier.map((award) => (
                <li key={award.month} className="flex items-center justify-between gap-3 rounded-2xl bg-black/25 px-3 py-2 text-sm">
                  <span>
                    <span className="block text-xs font-bold uppercase tracking-[0.12em] text-[#f0c14a]">{award.label}</span>
                    <Name name={award.name} linked={linked} team={team} />
                  </span>
                  <span className="font-black tabular-nums text-[#ffe7a3]">{matchRatingText(award.average)}</span>
                </li>
              ))}
            </ol>
          ) : null}
        </>
      ) : (
        <p className="text-sm text-white/70">No finished month has a player with two games yet.</p>
      )}
    </Board>
  );
}

export function AverageRatingBoard({ rows, linked, team }: { rows: RatingRow[]; linked: boolean; team?: string }) {
  const shown = rows.slice(0, topPlaces);
  return (
    <Board kicker="Form" title="Average rating">
      {shown.length === 0 ? <p className="text-sm text-white/70">No player has two recorded matches yet.</p> : null}
      {shown.length > 0 ? (
        <ol role="list" className="grid gap-2">
          {shown.map((row, index) => {
            const rank = index + 1;
            return (
              <li key={row.name} className={`leaderboard-slot leaderboard-slot-${rank} flex items-center gap-3 rounded-2xl px-3 py-3`}>
                <Place rank={rank} />
                <Face name={row.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-black tracking-tight">
                    <Name name={row.name} linked={linked} team={team} />
                  </p>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/50">
                    {row.matches} {row.matches === 1 ? "game" : "games"}
                  </p>
                </div>
                <p className="leaderboard-score px-2 py-2 text-2xl font-black tabular-nums text-[#ffe7a3]">{matchRatingText(row.average)}</p>
              </li>
            );
          })}
        </ol>
      ) : null}
    </Board>
  );
}

export function ConsistentBoard({ rows, linked, team }: { rows: ConsistencyRow[]; linked: boolean; team?: string }) {
  const shown = rows.slice(0, topPlaces);
  return (
    <Board kicker="Consistency" title="Mr Consistent">
      {shown.length === 0 ? <p className="text-sm text-white/70">No player has two recorded matches yet.</p> : null}
      {shown.length > 0 ? (
        <ol role="list" className="grid gap-2">
          {shown.map((row, index) => {
            const rank = index + 1;
            return (
              <li key={row.name} className={`leaderboard-slot leaderboard-slot-${rank} flex items-center gap-3 rounded-2xl px-3 py-3`}>
                <Place rank={rank} />
                <Face name={row.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-black tracking-tight">
                    <Name name={row.name} linked={linked} team={team} />
                  </p>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/50">
                    {row.matches} {row.matches === 1 ? "game" : "games"}
                  </p>
                </div>
                <p className="leaderboard-score px-2 py-2 text-2xl font-black tabular-nums text-[#ffe7a3]">{row.gap.toFixed(1)}</p>
              </li>
            );
          })}
        </ol>
      ) : null}
    </Board>
  );
}

export function BalanceBoard({
  title,
  skill,
  rows,
  linked,
  team,
}: {
  title: string;
  skill: "passes" | "dribbles";
  rows: BalanceRow[];
  linked: boolean;
  team?: string;
}) {
  const shown = rows.slice(0, topPlaces);
  return (
    <Board kicker={skill === "passes" ? "Playmaker" : "Footwork"} title={title}>
      {shown.length === 0 ? <p className="text-sm text-white/70">No player has three recorded matches yet.</p> : null}
      {shown.length > 0 ? (
        <ol role="list" className="grid gap-2">
          {shown.map((row, index) => {
            const rank = index + 1;
            const balance = signedPoints(row.balance);
            return (
              <li key={row.name} className={`leaderboard-slot leaderboard-slot-${rank} flex items-center gap-3 rounded-2xl px-3 py-3`}>
                <Place rank={rank} />
                <Face name={row.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-black tracking-tight">
                    <Name name={row.name} linked={linked} team={team} />
                  </p>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-white/50">
                    {points(row.positive)} positive · {points(row.negative)} negative
                  </p>
                </div>
                <p className="leaderboard-score px-2 py-2 text-2xl font-black tabular-nums text-[#ffe7a3]">{balance}</p>
              </li>
            );
          })}
        </ol>
      ) : null}
    </Board>
  );
}

export function MostImprovedBoard({ rows, linked, team }: { rows: ImprovementRow[]; linked: boolean; team?: string }) {
  const shown = rows.slice(0, topPlaces);
  return (
    <Board kicker="Progress" title="Most improved">
      {shown.length === 0 ? <p className="text-sm text-white/70">No player has six recorded matches yet.</p> : null}
      {shown.length > 0 ? (
        <ol role="list" className="grid gap-2">
          {shown.map((row, index) => {
            const rank = index + 1;
            return (
              <li key={row.name} className={`leaderboard-slot leaderboard-slot-${rank} flex items-center gap-3 rounded-2xl px-3 py-3`}>
                <Place rank={rank} />
                <Face name={row.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-black tracking-tight">
                    <Name name={row.name} linked={linked} team={team} />
                  </p>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-white/50">
                    {signedPoints(row.recent)} lately · {signedPoints(row.earlier)} before
                  </p>
                </div>
                <p className="leaderboard-score px-2 py-2 text-2xl font-black tabular-nums text-[#ffe7a3]">{signedPoints(row.improvement)}</p>
              </li>
            );
          })}
        </ol>
      ) : null}
    </Board>
  );
}

export function TechniciaBoard({ rows, linked, team }: { rows: TechniciaRow[]; linked: boolean; team?: string }) {
  const shown = rows.slice(0, topPlaces);
  return (
    <Board kicker="Quality" title="Impact player">
      {shown.length === 0 ? <p className="text-sm text-white/70">No player has three recorded matches yet.</p> : null}
      {shown.length > 0 ? (
        <ol role="list" className="grid gap-2">
          {shown.map((row, index) => {
            const rank = index + 1;
            return (
              <li key={row.name} className={`leaderboard-slot leaderboard-slot-${rank} flex items-center gap-3 rounded-2xl px-3 py-3`}>
                <Place rank={rank} />
                <Face name={row.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-black tracking-tight">
                    <Name name={row.name} linked={linked} team={team} />
                  </p>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-white/50">
                    {points(row.weighted)} weighted · {points(row.unweighted)} unweighted
                  </p>
                </div>
                <p className="leaderboard-score px-2 py-2 text-2xl font-black tabular-nums text-[#ffe7a3]">{signedPoints(row.quality)}</p>
              </li>
            );
          })}
        </ol>
      ) : null}
    </Board>
  );
}

export function FewestNegativesBoard({ rows, linked, team }: { rows: NegativeRow[]; linked: boolean; team?: string }) {
  const shown = rows.slice(0, topPlaces);
  return (
    <Board kicker="Discipline" title="Fewest negatives">
      {shown.length === 0 ? <p className="text-sm text-white/70">No player has three recorded matches yet.</p> : null}
      {shown.length > 0 ? (
        <ol role="list" className="grid gap-2">
          {shown.map((row, index) => {
            const rank = index + 1;
            return (
              <li key={row.name} className={`leaderboard-slot leaderboard-slot-${rank} flex items-center gap-3 rounded-2xl px-3 py-3`}>
                <Place rank={rank} />
                <Face name={row.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-black tracking-tight">
                    <Name name={row.name} linked={linked} team={team} />
                  </p>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-white/50">
                    {points(row.negativePasses)} passes · {points(row.negativeDribbles)} dribbles · {points(row.negativeRuns)} runs
                  </p>
                </div>
                <p className="leaderboard-score px-2 py-2 text-2xl font-black tabular-nums text-[#ffe7a3]">{points(row.total)}</p>
              </li>
            );
          })}
        </ol>
      ) : null}
    </Board>
  );
}
