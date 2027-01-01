import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FutsalShirt, isDevelopTeam, isFutsal360Team, kitBadge } from "@/components/futsal-shirt";
import { TeamName } from "@/components/team-name";
import { DivisionName } from "@/components/division-name";
import { ageGroups, leagueTables, selectedDivision } from "@/data/demo";
import { wonPlayoffFinal } from "@/data/previous-season";
import { MatchCentreNav } from "@/components/match-centre-nav";
import { LeaguePage } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { PageSkeleton } from "@/components/page-skeleton";
import { teamKit } from "@/data/team-kits";
import { teamPageHref } from "@/lib/team-page";

export const metadata: Metadata = {
  title: "Teams",
  description: "Divisions and teams entered in the Bristol Youth Futsal League Winter League.",
};

export default function TeamsPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  return (
    <LeaguePage>
      <StagePanel>
        <PageHeading kicker="Winter League" title="Teams">
          Thirty-seven sides across seven divisions, listed alphabetically.
        </PageHeading>
      </StagePanel>
      <Suspense fallback={<div className="mt-8"><PageSkeleton label="Loading teams…" /></div>}>
        <TeamsNav searchParams={searchParams} />
      </Suspense>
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
                const href = teamPageHref(row.team);
                return (
                  <li key={row.team}>
                    <Link href={href ?? "/teams"} className="flex items-center justify-between gap-4 px-5 py-4 text-base font-semibold text-white hover:bg-white/5">
                      <TeamName name={row.team} crestClassName="h-8 w-8" champion={wonPlayoffFinal(row.team)} linked={false} />
                      {showShirt ? (
                        <FutsalShirt team={row.team} color={kit?.shirt ?? "#1a1a1a"} badge={kitBadge(row.team)} className="w-16 shrink-0" />
                      ) : null}
                    </Link>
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

async function TeamsNav({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  const division = selectedDivision((await searchParams).division);
  return (
    <div className="mt-8">
      <MatchCentreNav current="teams" division={division} />
    </div>
  );
}
