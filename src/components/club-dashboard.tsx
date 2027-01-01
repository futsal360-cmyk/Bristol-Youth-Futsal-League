import { ClubMatchCentre } from "@/components/club-match-centre";
import { ClubPhotos } from "@/components/club-photos";
import { ClubTeamNav } from "@/components/club-team-nav";
import { ClubWeekHome } from "@/components/club-week-home";
import { MatchFees } from "@/components/match-fees";
import { ageGroups, leagueTables, teamDivision, type AgeGroup, type Fixture } from "@/data/demo";
import type { LeagueAlbum } from "@/data/league-photos";
import type { PreviousPosition } from "@/data/previous-season";
import { previousPositionsForTeams, previousResultsForTeams, previousScorersForTeams } from "@/data/previous-season";
import type { PreviousResult } from "@/data/previous-results";
import { recordedScorers, type SheetResult } from "@/data/result-sheet";
import type { HighlightClip } from "@/data/veo-highlights";
import type { ClubPlayer } from "@/lib/clubs";
import type { ClubXpLeader } from "@/lib/club-xp";
import { belongsToClubTeam, clubTeamHref, fixturesForClubTeam, pendingForClubTeam, playableClubFixtures, playersForClubTeam, resultsForClubTeam } from "@/lib/club-week";
import type { MatchBill } from "@/lib/match-fees";
import type { PendingMatch } from "@/lib/match-entry";

export function ClubDashboard({
  path,
  extraQuery,
  name,
  teams,
  selectedTeam,
  players,
  xpLeaders,
  fixtures,
  recorded,
  clubRecorded,
  pastResults,
  divisions,
  pastPositions,
  scorers,
  bills,
  photos,
  showContacts,
  canRecord,
  adminEntry = false,
  pending = [],
  accent = null,
  highlights = [],
  paymentsReady,
  feesWaived,
  feeNotice,
}: {
  path: string;
  extraQuery?: Record<string, string | undefined>;
  name: string;
  teams: string[];
  selectedTeam: string | null;
  players: ClubPlayer[] | null;
  xpLeaders: ClubXpLeader[] | null;
  fixtures: Fixture[];
  recorded: SheetResult[];
  clubRecorded: SheetResult[];
  pastResults: PreviousResult[];
  divisions: AgeGroup[];
  pastPositions: PreviousPosition[];
  scorers: { name: string; team: string; division: string; goals: number }[];
  bills: MatchBill[];
  photos: LeagueAlbum[];
  showContacts: boolean;
  canRecord: boolean;
  adminEntry?: boolean;
  pending?: PendingMatch[];
  accent?: string | null;
  highlights?: (HighlightClip & { label: string })[];
  paymentsReady: boolean;
  feesWaived: boolean;
  feeNotice?: string;
}) {
  const hrefFor = (team: string | null) => clubTeamHref(path, team, extraQuery);
  const multiTeam = teams.length > 1 && teams.length <= 8;
  const focusTeams = selectedTeam ? [selectedTeam] : teams;
  const named = (team: string) => !selectedTeam || belongsToClubTeam(team, selectedTeam);
  const focusPlayers = selectedTeam ? playersForClubTeam(players, selectedTeam) : players;
  const playableFixtures = playableClubFixtures(fixtures);
  const focusFixtures = selectedTeam ? fixturesForClubTeam(selectedTeam, playableFixtures) : playableFixtures;
  const focusRecorded = selectedTeam ? resultsForClubTeam(clubRecorded, selectedTeam) : clubRecorded;
  const focusPending = selectedTeam ? pendingForClubTeam(pending, selectedTeam) : pending;
  const focusBills = selectedTeam ? bills.filter((bill) => named(bill.team)) : bills;
  const focusDivisions = selectedTeam
    ? ([teamDivision(selectedTeam)].filter((division): division is AgeGroup => Boolean(division)))
    : divisions;
  const focusPastResults = selectedTeam ? previousResultsForTeams([selectedTeam]) : pastResults;
  const focusPastPositions = selectedTeam ? previousPositionsForTeams([selectedTeam]) : pastPositions;
  const focusScorers = selectedTeam
    ? [
        ...recordedScorers(recorded).filter((scorer) => named(scorer.team)),
        ...previousScorersForTeams([selectedTeam]),
      ].sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name, "en"))
    : scorers;
  const focusPhotos = selectedTeam ? photos.filter((album) => named(album.team)) : photos;
  const showTeamDetail = Boolean(selectedTeam) || !multiTeam;

  return (
    <>
      <ClubTeamNav teams={teams} selected={selectedTeam} hrefFor={hrefFor} />
      {selectedTeam ? (
        <p className="mt-3 text-sm leading-5 text-white/70 sm:mt-5 sm:leading-6">
          {selectedTeam}. Home has this week’s fixtures, payments, and registered players.
        </p>
      ) : null}
      {!selectedTeam ? (
        <ClubWeekHome
          teams={teams}
          fixtures={playableFixtures}
          bills={bills}
          players={players}
          xpLeaders={xpLeaders}
          pending={pending}
          teamHref={(team) => hrefFor(team)}
          canRecord={canRecord}
          adminEntry={adminEntry}
          paymentsReady={paymentsReady}
          waived={feesWaived}
          notice={feeNotice}
        />
      ) : (
        <MatchFees bills={focusBills} paymentsReady={paymentsReady} waived={feesWaived} notice={feeNotice} />
      )}
      <ClubPhotos albums={focusPhotos} />
      {showTeamDetail ? (
        <ClubMatchCentre
          name={selectedTeam ?? name}
          teams={focusTeams}
          players={focusPlayers}
          fixtures={focusFixtures}
          recorded={recorded}
          clubRecorded={focusRecorded}
          pastResults={focusPastResults}
          divisions={focusDivisions.length > 0 ? focusDivisions : ageGroups.filter((division) => leagueTables[division].some((row) => focusTeams.includes(row.team)))}
          pastPositions={focusPastPositions}
          scorers={focusScorers}
          showContacts={showContacts}
          canRecord={canRecord}
          adminEntry={adminEntry}
          pending={selectedTeam ? focusPending : []}
          accent={accent}
          highlights={highlights}
        />
      ) : null}
    </>
  );
}
