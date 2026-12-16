import { SeniorLogo } from "@/components/senior-logo";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { packingCoachFeedback } from "@/data/packing-feedback";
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
  const lines = packingCoachFeedback(name, side, packing, goals);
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
        {lines.length === 0 ? (
          <p className="mt-8 text-base leading-7 text-[#c5d0dc]">There is not enough packing data for this side to write feedback yet.</p>
        ) : (
          <ul className="mt-8 grid gap-3">
            {lines.map((line) => (
              <li key={line.stat} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-black tracking-tight text-white">{line.stat}</h2>
                  <p className={`text-[0.65rem] font-bold uppercase tracking-[0.16em] ${line.tone === "positive" ? "text-[#8fd14f]" : "text-[#f0b45a]"}`}>
                    {line.tone === "positive" ? "Positive" : "Development"}
                  </p>
                </div>
                <p className="mt-2 text-base leading-7 text-[#c5d0dc]">{line.text}</p>
              </li>
            ))}
          </ul>
        )}
      </StagePanel>
    </article>
  );
}
