import type { Metadata } from "next";
import { Suspense } from "react";
import { ClubDashboard } from "@/components/club-dashboard";
import { ClubIdentity } from "@/components/club-match-centre";
import { PageBand } from "@/components/page-band";
import { clubPageAccent } from "@/data/team-kits";
import { PageSkeleton } from "@/components/page-skeleton";
import { ageGroups, fixturesForTeams, leagueTables, teamNamesForLookup } from "@/data/demo";
import { loadUpcomingFixtures } from "@/data/fixture-sheet";
import { loadClubPhotos } from "@/data/league-photos";
import { leagueClubs } from "@/data/league-clubs";
import { previousPositionsForTeams, previousResultsForTeams, previousScorersForTeams } from "@/data/previous-season";
import { loadRecordedResults, recordedScorers } from "@/data/result-sheet";
import { playersForTeams } from "@/lib/clubs";
import { selectedClubTeam } from "@/lib/club-week";
import { loadPaidMatchFees, matchBills, teamPaysMatchFee } from "@/lib/match-fees";
import { paymentConfigured } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Bristol Futsal preview",
  description: "Preview of the Bristol Futsal club page.",
  robots: { index: false, follow: false },
};

export default function BristolFutsalPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ team?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading the Bristol Futsal preview…" full />}>
      <BristolPreview searchParams={searchParams} />
    </Suspense>
  );
}

async function BristolPreview({
  searchParams,
}: {
  searchParams: Promise<{ team?: string | string[] }>;
}) {
  const club = leagueClubs.find((entry) => entry.name === "Bristol Futsal");
  const teams: string[] = club ? [...club.teams] : [];
  const teamParam = (await searchParams).team;
  const selectedTeam = selectedClubTeam(Array.isArray(teamParam) ? teamParam[0] : teamParam, teams);
  const loadedPlayers = await playersForTeams(teams, false);
  const players =
    loadedPlayers?.map((player) => ({
      ...player,
      fullName: player.fullName.trim().split(/\s+/)[0] || player.fullName,
    })) ?? null;
  const { fixtures: sheetFixtures } = await loadUpcomingFixtures();
  const fixtures = fixturesForTeams(teams, sheetFixtures);
  const paidFees = await loadPaidMatchFees();
  const bills = matchBills(teams, fixtures, paidFees);
  const squadNames = teamNamesForLookup(teams);
  const feesWaived = squadNames.length > 0 && squadNames.every((team) => !teamPaysMatchFee(team));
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
  const photos = await loadClubPhotos(teams);

  return (
    <PageBand accent={clubPageAccent(teams)}>
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div className="min-w-0 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--club,#f3d48a)]">Preview</p>
          <h1 className="mt-2 text-4xl font-black uppercase tracking-tight text-white">Bristol Futsal</h1>
          <p className="mt-3 text-base leading-7 text-white/70">
            Open Home for this week’s fixtures, payments, and registered players. Choose a team for that squad, fixtures, and results. A confirmed club also sees each player’s surname and parent contact on the squad list. Those are left off this preview.
          </p>
        </div>
        <ClubIdentity teams={selectedTeam ? [selectedTeam] : teams} />
      </div>
      <ClubDashboard
        path="/preview/bristol-futsal"
        name="Bristol Futsal"
        teams={teams}
        selectedTeam={selectedTeam}
        players={players}
        fixtures={fixtures}
        recorded={recorded}
        clubRecorded={clubRecorded}
        pastResults={pastResults}
        divisions={divisions}
        pastPositions={pastPositions}
        scorers={scorers}
        bills={bills}
        photos={photos}
        showContacts={false}
        canRecord={false}
        paymentsReady={paymentConfigured()}
        feesWaived={feesWaived}
      />
    </PageBand>
  );
}
