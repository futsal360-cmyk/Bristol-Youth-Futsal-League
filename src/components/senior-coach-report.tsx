import type { ReactNode } from "react";
import { SeniorLogo } from "@/components/senior-logo";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { packingCoachReport } from "@/data/packing-feedback";
import type { PackingTotals } from "@/data/senior-leaderboard";
import type { GoalContext } from "@/data/senior-ratings";
import { seniorPortrait, type SeniorProfile } from "@/data/senior-profiles";
import type { SeniorSide } from "@/data/senior-teams";

export function SeniorCoachReport({
  name,
  profile,
  goals,
  side,
  packing,
}: {
  name: string;
  profile: SeniorProfile | null;
  goals: GoalContext | null;
  side: SeniorSide;
  packing: readonly PackingTotals[];
}) {
  const report = packingCoachReport(name, side, packing, goals);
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
        {report ? (
          <div className="mt-8 space-y-8">
            <ReportSection kicker="Overview" title="Overview" tone="gold">
              {report.overview}
            </ReportSection>
            <ReportSection kicker="Keep" title="Strength" tone="green">
              {report.strength}
            </ReportSection>
            <ReportSection kicker="Work on" title="Development" tone="amber">
              {report.development}
            </ReportSection>
            <ReportSection kicker="Next" title="Next Step" tone="sky">
              {report.nextStep}
            </ReportSection>
          </div>
        ) : (
          <p className="mt-8 text-base leading-7 text-[#c5d0dc]">There is not enough packing data for this side to write feedback yet.</p>
        )}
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
