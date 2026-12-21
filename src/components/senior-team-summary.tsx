import type { ReactNode } from "react";
import Link from "next/link";
import { matchRatingColor, matchRatingText } from "@/data/senior-ratings";
import type { MatchResult } from "@/data/senior-profiles";

export type TeamSummary = {
  played: number;
  won: number;
  drawn: number;
  lost: number;
  rating: number | null;
  form: MatchResult[];
  best: { name: string; href: string; rating: number } | null;
  scorer: { name: string; href: string; goals: number } | null;
  improved: { name: string; href: string; change: number } | null;
};

const resultColor: Record<MatchResult, string> = {
  W: "#3ddc6a",
  D: "#e6c15a",
  L: "#e05a4f",
};

const resultWord: Record<MatchResult, string> = {
  W: "Win",
  D: "Draw",
  L: "Loss",
};

function Tile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-2xl border border-white/10 bg-black/30 px-3 py-2.5">
      <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#e8b84a]">{label}</p>
      <div className="mt-1 text-white">{children}</div>
    </div>
  );
}

function Person({ name, href, linked }: { name: string; href: string; linked: boolean }) {
  if (!linked) return <>{name}</>;
  return (
    <Link href={href} className="underline decoration-[#e8b84a]/50 underline-offset-4 hover:decoration-[#e8b84a]">
      {name}
    </Link>
  );
}

export function SeniorTeamSummary({ summary, linked = true }: { summary: TeamSummary; linked?: boolean }) {
  const formLabel = summary.form.length === 0 ? "No results yet" : summary.form.map((result) => resultWord[result]).join(", ");
  return (
    <section className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-7" aria-label="Team summary">
      <Tile label="Games played">
        <p className="text-2xl font-black tabular-nums leading-none">{summary.played}</p>
      </Tile>
      <Tile label="Won / Drew / Lost">
        <p className="text-2xl font-black tabular-nums leading-none">
          <span style={{ color: resultColor.W }}>{summary.won}</span>
          <span className="mx-1 text-sm text-white/30">/</span>
          <span style={{ color: resultColor.D }}>{summary.drawn}</span>
          <span className="mx-1 text-sm text-white/30">/</span>
          <span style={{ color: resultColor.L }}>{summary.lost}</span>
        </p>
      </Tile>
      <div className="col-span-2 min-w-0 md:col-span-1">
      <Tile label="Team rating">
        <p className="text-2xl font-black tabular-nums leading-none" style={{ color: summary.rating == null ? "#9aa6b6" : matchRatingColor(summary.rating) }}>
          {summary.rating == null ? "—" : matchRatingText(summary.rating)}
        </p>
      </Tile>
      </div>
      <div className="col-span-2 min-w-0 md:col-span-1">
      <Tile label="Form">
        <p className="flex flex-wrap items-center gap-1" aria-label={`Last 5 matches, latest on the right. ${formLabel}`}>
          {summary.form.length === 0 ? (
            <span className="text-2xl font-black leading-none text-[#9aa6b6]">—</span>
          ) : (
            summary.form.map((result, index) => (
              <span
                key={`${result}-${index}`}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[0.7rem] font-black text-[#10210f]"
                style={{ background: resultColor[result] }}
              >
                {result}
              </span>
            ))
          )}
        </p>
      </Tile>
      </div>
      <Tile label="Best player">
        {summary.best ? (
          <p className="break-words text-sm font-black leading-tight">
            <Person name={summary.best.name} href={summary.best.href} linked={linked} />
            <span className="mt-1 block text-lg tabular-nums leading-none" style={{ color: matchRatingColor(summary.best.rating) }}>
              {matchRatingText(summary.best.rating)}
            </span>
          </p>
        ) : (
          <p className="text-2xl font-black leading-none text-[#9aa6b6]">—</p>
        )}
      </Tile>
      <Tile label="Top scorer">
        {summary.scorer ? (
          <p className="break-words text-sm font-black leading-tight">
            <Person name={summary.scorer.name} href={summary.scorer.href} linked={linked} />
            <span className="mt-1 block text-lg tabular-nums leading-none text-[#ffe7a3]">{summary.scorer.goals}</span>
          </p>
        ) : (
          <p className="text-2xl font-black leading-none text-[#9aa6b6]">—</p>
        )}
      </Tile>
      <Tile label="Most improved">
        {summary.improved ? (
          <p className="break-words text-sm font-black leading-tight">
            <Person name={summary.improved.name} href={summary.improved.href} linked={linked} />
            <span
              className="mt-1 block text-lg tabular-nums leading-none"
              style={{ color: summary.improved.change > 0 ? "#3ddc6a" : summary.improved.change < 0 ? "#e05a4f" : "#e6c15a" }}
            >
              {summary.improved.change > 0 ? `+${summary.improved.change.toFixed(1)}` : summary.improved.change.toFixed(1)}
            </span>
          </p>
        ) : (
          <p className="text-2xl font-black leading-none text-[#9aa6b6]">—</p>
        )}
      </Tile>
    </section>
  );
}
