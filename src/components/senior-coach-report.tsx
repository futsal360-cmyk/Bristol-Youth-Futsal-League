import type { ReactNode } from "react";
import { SeniorLogo } from "@/components/senior-logo";
import { coachReport } from "@/data/senior-coach-report";
import type { GoalContext, SeniorRatings } from "@/data/senior-ratings";
import type { PlayerOfTheMonth } from "@/data/senior-teams";
import { seniorPortrait, type SeniorProfile } from "@/data/senior-profiles";
import type { FullTimeRecord } from "@/lib/fulltime";
import type { NationalLeagueRecord } from "@/lib/national-league";

export function SeniorCoachReport({
  name,
  profile,
  ratings,
  teamAverage,
  averageLabel,
  record,
  recordUnavailable,
  league,
  leagueUnavailable,
  goals,
  side,
  matchRating,
  awards,
}: {
  name: string;
  profile: SeniorProfile | null;
  ratings: SeniorRatings | null;
  teamAverage: SeniorRatings | null;
  averageLabel: string;
  record: FullTimeRecord | null;
  recordUnavailable: boolean;
  league: NationalLeagueRecord | null;
  leagueUnavailable: boolean;
  goals: GoalContext | null;
  side: string;
  matchRating: number | null;
  awards: PlayerOfTheMonth[];
}) {
  const report = coachReport({
    profile,
    ratings,
    teamAverage,
    averageLabel,
    record,
    recordUnavailable,
    league,
    leagueUnavailable,
    goals,
    side,
    matchRating,
    awards,
  });
  const image = seniorPortrait(name);
  return (
    <article className="mt-8">
      <div className="seniors-hero relative overflow-visible rounded-[2rem] border border-white/10 text-white shadow-[0_28px_70px_rgba(0,0,0,0.35)]">
        <div className="h-1.5 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
        <SeniorLogo className="seniors-logo" />
        <div className={`grid items-end ${image ? "lg:grid-cols-[18rem_1fr]" : ""}`}>
          {image ? (
            <img src={image} alt="" width={320} height={384} className="mx-auto h-80 w-full max-w-xs object-contain object-bottom drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)] lg:h-[24rem] lg:max-w-none" />
          ) : null}
          <div className="px-6 py-6 pr-24 sm:px-8 sm:py-8 sm:pr-40">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360 · {side}</p>
            <h1 className="mt-2 text-4xl font-black uppercase leading-none tracking-tight sm:text-6xl">{profile?.name ?? name}</h1>
            <p className="mt-3 text-sm font-semibold uppercase tracking-[0.16em] text-white/70">Coaches reports</p>
          </div>
        </div>
      </div>

      <ReportSection kicker="Overview" title="General Overview of performance" tone="gold">
        <div className="grid gap-3 text-base leading-7 text-[#e7edf4]">
          {report.overview.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </ReportSection>
      <ReportSection kicker="Work on" title="Things to Improve!" tone="amber">
        <PointList points={report.improve} tone="amber" />
      </ReportSection>
      <ReportSection kicker="Keep" title="Things you do well" tone="green">
        <PointList points={report.strengths} tone="green" />
      </ReportSection>
    </article>
  );
}

function ReportSection({
  kicker,
  title,
  tone,
  children,
}: {
  kicker: string;
  title: string;
  tone: "gold" | "amber" | "green";
  children: ReactNode;
}) {
  const kickerClass = tone === "green" ? "text-[#8fd14f]" : tone === "amber" ? "text-[#f0b45a]" : "text-[#e8b84a]";
  return (
    <section className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] p-5 text-[#e7edf4] sm:p-6">
      <p className={`text-[0.65rem] font-bold uppercase tracking-[0.18em] ${kickerClass}`}>{kicker}</p>
      <h2 className="mt-2 text-2xl font-black tracking-tight text-white">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function PointList({ points, tone }: { points: { title: string; detail: string }[]; tone: "amber" | "green" }) {
  const border = tone === "green" ? "border-[#3ddc6a]/25" : "border-[#e08a3c]/30";
  const title = tone === "green" ? "text-[#8fd14f]" : "text-[#f0b45a]";
  return (
    <ul className="grid gap-3">
      {points.map((point) => (
        <li key={`${point.title}-${point.detail}`} className={`rounded-2xl border ${border} bg-black/30 px-4 py-3`}>
          <p className={`text-sm font-black ${title}`}>{point.title}</p>
          <p className="mt-1 text-sm leading-6 text-[#e7edf4]">{point.detail}</p>
        </li>
      ))}
    </ul>
  );
}
