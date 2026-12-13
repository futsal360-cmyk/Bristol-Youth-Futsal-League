import type { ReactNode } from "react";
import Link from "next/link";
import { seniorPortrait } from "@/data/senior-profiles";
import { seniorSlug, type SeniorPlayerName } from "@/data/seniors";
import type { BalanceRow, ImprovementRow, NegativeRow, TechniciaRow } from "@/data/senior-leaderboard";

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
      <div className="h-1.5 bg-gradient-to-r from-[#8a5a12] via-[#ffe7a3] to-[#8a5a12]" />
      <div className="px-5 py-6 sm:px-6">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#f0c14a]">{kicker}</p>
        <h2 className="mt-2 text-2xl font-black tracking-tight text-white">{title}</h2>
        <div className="mt-5">{children}</div>
      </div>
    </section>
  );
}

function Name({ name, linked, team }: { name: string; linked: boolean; team?: string }) {
  if (!linked) return <span className="text-white">{name}</span>;
  const href = team ? `/seniors/${seniorSlug(name)}?team=${team}` : `/seniors/${seniorSlug(name)}`;
  return (
    <Link href={href} className="text-white underline decoration-[#f0c14a]/50 underline-offset-4 hover:decoration-[#f0c14a]">
      {name}
    </Link>
  );
}

function Face({ name }: { name: string }) {
  const image = seniorPortrait(name);
  if (!image) return null;
  return (
    <img
      src={image}
      alt=""
      width={48}
      height={48}
      loading="lazy"
      className="h-12 w-12 shrink-0 rounded-full object-cover object-top ring-2 ring-[#f0c14a]/70"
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
