import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { Suspense } from "react";
import { MatchCentreNav } from "@/components/match-centre-nav";
import { PageBand } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { StatsDashboard } from "@/components/stats-dashboard";
import { TeamOfTheWeek } from "@/components/team-of-the-week";
import { selectedDivision } from "@/data/demo";
import { previousSeason } from "@/data/previous-season";
import { loadRecordedResults, mvpAwardsFromResults, playersWithRecordedStats } from "@/data/result-sheet";
import { weeklyMvpAwards } from "@/data/weekly-mvps";
import { autumnTeamTotals } from "@/lib/autumn-team-stats";
import { listPublicPlayers } from "@/lib/registrations";
import { teamOfTheWeek, weekOf } from "@/lib/team-of-the-week";

export const metadata: Metadata = {
  title: "Stats",
  description:
    "Autumn League team records for the Bristol Youth Futsal League, plus player appearances, goals, MVPs, and XP from the recorded matches.",
};

export default function StatsPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  return (
    <PageBand className="seniors-stage">
      <StagePanel>
        <PageHeading kicker={previousSeason.name} title="Statistics">
          Winter League stats will appear here once those results are recorded.
        </PageHeading>
      </StagePanel>
      <Suspense fallback={<PageSkeleton label="Loading stats…" />}>
        <StatsBody searchParams={searchParams} />
      </Suspense>
    </PageBand>
  );
}

async function StatsBody({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  const division = selectedDivision((await searchParams).division);
  return (
    <>
      <div className="mt-8">
        <MatchCentreNav current="stats" division={division} />
      </div>
      <div className="mt-10">
        <Dashboard />
      </div>
    </>
  );
}

async function Dashboard() {
  const directory = await listPublicPlayers();
  const registered = directory.source === "registered" ? directory.players : [];
  const recorded = await loadRecordedResults();
  const players = playersWithRecordedStats(registered, recorded);
  const week = weekOf();
  const awards = [...weeklyMvpAwards, ...mvpAwardsFromResults(registered, recorded)];
  const team = <TeamOfTheWeek places={teamOfTheWeek(players, awards, week.id)} />;
  if (directory.source === "error") {
    return (
      <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
        Stats could not be loaded. Refresh the page to try again.
      </p>
    );
  }
  const totals = autumnTeamTotals();
  return (
    <StatsDashboard
      matches={totals.matches}
      goals={totals.goals}
      teams={totals.teams}
      divisions={totals.divisions}
      lines={totals.lines}
      matchesByTeam={totals.matchesByTeam}
      players={players}
      teamOfTheWeek={team}
    />
  );
}
