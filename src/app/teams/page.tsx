import type { Metadata } from "next";
import { FutsalShirt, isDevelopTeam, isFutsal360Team, kitBadge } from "@/components/futsal-shirt";
import { TeamName } from "@/components/team-name";
import { DivisionName } from "@/components/division-name";
import { ageGroups, leagueTables } from "@/data/demo";
import { wonPlayoffFinal } from "@/data/previous-season";
import { LeaguePage } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { teamKit } from "@/data/team-kits";

export const metadata: Metadata = {
  title: "Teams",
  description: "Divisions and teams entered in the Bristol Youth Futsal League Winter League.",
};

export default function TeamsPage() {
  return (
    <LeaguePage>
      <StagePanel>
        <PageHeading kicker="Winter League" title="Teams">
          Thirty-nine sides across seven divisions, listed alphabetically.
        </PageHeading>
      </StagePanel>
      <div className="mt-12 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
        {ageGroups.map((group) => (
          <div key={group}>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3d48a]">
              <DivisionName division={group} />
            </h2>
            <ul className="mt-4 divide-y divide-white/10 overflow-hidden rounded-[1.5rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)]">
              {[...leagueTables[group]]
                .sort((a, b) => a.team.localeCompare(b.team, "en", { sensitivity: "base" }))
                .map((row) => {
                const kit = teamKit(row.team);
                const showShirt = Boolean(kit) || isFutsal360Team(row.team) || isDevelopTeam(row.team);
                return (
                  <li key={row.team} className="flex items-center justify-between gap-4 px-5 py-4 text-base font-semibold text-white">
                    <TeamName name={row.team} crestClassName="h-8 w-8" champion={wonPlayoffFinal(row.team)} />
                    {showShirt ? (
                      <FutsalShirt team={row.team} color={kit?.shirt ?? "#1a1a1a"} badge={kitBadge(row.team)} className="w-16 shrink-0" />
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </LeaguePage>
  );
}
