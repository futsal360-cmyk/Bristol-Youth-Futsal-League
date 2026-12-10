import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBand } from "@/components/page-band";
import { StatsDashboard } from "@/components/stats-dashboard";
import { CardLevels } from "@/components/card-levels";
import { TeamOfTheWeek } from "@/components/team-of-the-week";
import { previousSeason } from "@/data/previous-season";
import { loadRecordedResults, mvpAwardsFromResults, playersWithRecordedStats } from "@/data/result-sheet";
import { weeklyMvpAwards } from "@/data/weekly-mvps";
import { autumnTeamTotals } from "@/lib/autumn-team-stats";
import { listPublicPlayers } from "@/lib/registrations";
import { teamOfTheWeek, weekOf } from "@/lib/team-of-the-week";

export const metadata: Metadata = {
  title: "Stats",
  description: "Autumn League team goals and defensive records, the Team of the Week, and player awards as match stats are added.",
};

export default function StatsPage() {
  return (
    <PageBand>
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">{previousSeason.name}</p>
      <h1 id="stats-heading" className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">Statistics</h1>
      <div className="mt-10">
        <Suspense fallback={<PageSkeleton label="Loading stats…" />}>
          <Dashboard />
        </Suspense>
      </div>
    </PageBand>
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
      <>
        {team}
        <CardLevels />
        <p className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
          Stats could not be loaded. Refresh the page to try again.
        </p>
      </>
    );
  }
  const totals = autumnTeamTotals();
  return (
    <>
      {team}
      <CardLevels />
      <div className="mt-16">
        <StatsDashboard
          matches={totals.matches}
          goals={totals.goals}
          teams={totals.teams}
          divisions={totals.divisions}
          lines={totals.lines}
          matchesByTeam={totals.matchesByTeam}
          players={players}
        />
      </div>
    </>
  );
}
