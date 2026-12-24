import type { Metadata } from "next";
import { Suspense } from "react";
import { ClubIdentity, ClubMatchCentre } from "@/components/club-match-centre";
import { PageBand } from "@/components/page-band";
import { sharedKitAccent } from "@/data/team-kits";
import { PageSkeleton } from "@/components/page-skeleton";
import { ageGroups, fixturesForTeams, leagueTables, teamNamesForLookup } from "@/data/demo";
import { loadUpcomingFixtures } from "@/data/fixture-sheet";
import { leagueClubs } from "@/data/league-clubs";
import { previousPositionsForTeams, previousResultsForTeams, previousScorersForTeams } from "@/data/previous-season";
import { loadRecordedResults, recordedScorers } from "@/data/result-sheet";
import { playersForTeams } from "@/lib/clubs";

export const metadata: Metadata = {
  title: "Valley Futsal preview",
  description: "Preview of the Valley Futsal match centre.",
  robots: { index: false, follow: false },
};

export default function ValleyFutsalPreviewPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading the Valley Futsal preview…" full />}>
      <ValleyPreview />
    </Suspense>
  );
}

async function ValleyPreview() {
  const club = leagueClubs.find((entry) => entry.name === "Valley Futsal");
  const teams: string[] = club ? [...club.teams] : [];
  const loadedPlayers = await playersForTeams(teams, false);
  const players = loadedPlayers?.map((player) => ({
    ...player,
    fullName: player.fullName.trim().split(/\s+/)[0] || player.fullName,
  })) ?? null;
  const { fixtures: sheetFixtures } = await loadUpcomingFixtures();
  const fixtures = fixturesForTeams(teams, sheetFixtures);
  const pastResults = previousResultsForTeams(teams);
  const divisions = ageGroups.filter((division) => leagueTables[division].some((row) => teams.includes(row.team)));
  const pastPositions = previousPositionsForTeams(teams);
  const recorded = await loadRecordedResults();
  const clubNames = new Set(teamNamesForLookup(teams).map((name) => name.toLowerCase()));
  const clubRecorded = recorded.filter(
    (result) => clubNames.has(result.home.toLowerCase()) || clubNames.has(result.away.toLowerCase()),
  );
  const scorers = [
    ...recordedScorers(recorded).filter((scorer) => clubNames.has(scorer.team.toLowerCase())),
    ...previousScorersForTeams(teams),
  ].sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name, "en"));

  return (
    <PageBand accent={sharedKitAccent(teams)}>
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div className="min-w-0 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--club,#f3d48a)]">Preview</p>
          <h1 className="mt-2 text-4xl font-black uppercase tracking-tight text-white">Valley Futsal</h1>
          <p className="mt-3 text-base leading-7 text-white/70">
            This is the match centre for Valley Futsal u12 and Valley Futsal U13. A confirmed club also sees each player’s surname and parent contact on the squad list. Those are left off this preview.
          </p>
        </div>
        <ClubIdentity teams={teams} />
      </div>
      <ClubMatchCentre
        name="Valley Futsal"
        teams={teams}
        players={players}
        fixtures={fixtures}
        recorded={recorded}
        clubRecorded={clubRecorded}
        pastResults={pastResults}
        divisions={divisions}
        pastPositions={pastPositions}
        scorers={scorers}
        showContacts={false}
        canRecord={false}
      />
    </PageBand>
  );
}
