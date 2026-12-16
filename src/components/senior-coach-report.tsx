import type { ReactNode } from "react";
import { SeniorLogo } from "@/components/senior-logo";
import { PageHeading, StagePanel } from "@/components/stage-panel";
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
      <StagePanel>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-5">
            <SeniorLogo className="h-16 w-16 sm:h-20 sm:w-20" />
            <PageHeading kicker={`Futsal 360 · ${side}`} title={profile?.name ?? name}>
              Coaches report
            </PageHeading>
          </div>
          {image ? (
            <img src={image} alt="" width={160} height={192} className="h-24 w-20 shrink-0 object-contain object-bottom sm:h-32 sm:w-24" />
          ) : null}
        </div>
        <div className="mt-8 space-y-8">
          <ReportSection kicker="Overview" title="General Overview of performance" tone="gold">
            {report.overview}
          </ReportSection>
          {report.development ? (
            <ReportSection kicker="Recent games" title="Development" tone="sky">
              {report.development}
            </ReportSection>
          ) : null}
          <ReportSection kicker="Work on" title="Things to Improve!" tone="amber">
            {report.improve}
          </ReportSection>
          <ReportSection kicker="Keep" title="Things you do well" tone="green">
            {report.strengths}
          </ReportSection>
        </div>
      </StagePanel>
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
  tone: "gold" | "amber" | "green" | "sky";
  children: ReactNode;
}) {
  const kickerClass = tone === "green" ? "text-[#8fd14f]" : tone === "amber" ? "text-[#f0b45a]" : tone === "sky" ? "text-[#8eb7ff]" : "text-[#e8b84a]";
  return (
    <section>
      <p className={`text-[0.65rem] font-bold uppercase tracking-[0.18em] ${kickerClass}`}>{kicker}</p>
      <h2 className="mt-2 text-xl font-black tracking-tight text-white">{title}</h2>
      <p className="mt-3 text-base leading-7 text-[#c5d0dc]">{children}</p>
    </section>
  );
}
