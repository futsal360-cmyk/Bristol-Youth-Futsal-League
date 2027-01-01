import { currentTeamName, fixtureWhen, goalDifference, points, sameLeagueTeam, sortedStandings, type AgeGroup, type Fixture, type Standing } from "@/data/demo";
import { fixtureRecordKey, loadUpcomingFixtures } from "@/data/fixture-sheet";
import type { FormResult, PlayerProfile } from "@/data/players";
import { previousResults, type PreviousResult } from "@/data/previous-results";
import { previousPositionsForTeams, previousResultsForTeams, previousScorersForTeams, previousSeason } from "@/data/previous-season";
import { loadRecordedResults, playersOnTeam, recordedScorers, standingsWithResults, type SheetResult } from "@/data/result-sheet";
import { site, venues } from "@/data/site";
import { kitAccent, kitDescription, teamKit } from "@/data/team-kits";
import { listPublicPlayers } from "@/lib/registrations";
import { teamPageHref } from "@/lib/team-page";

export type PreviewFormMark = FormResult;

export type PreviewMeeting = {
  id: string;
  season: string;
  date: string;
  home: string;
  away: string;
  score: string;
  note?: string;
};

export type PreviewScorer = {
  name: string;
  goals: number;
};

export type PreviewSquadPlayer = {
  id: string;
  name: string;
  number: number;
};

export type PreviewTeam = {
  name: string;
  href: string | null;
  kit: string;
  accent: string;
  description: string | null;
  position: number | null;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  form: PreviewFormMark[];
  formSeason: string;
  formWon: number;
  formDrawn: number;
  formLost: number;
  formGoalsFor: number;
  formGoalsAgainst: number;
  scorers: PreviewScorer[];
  scorerSeason: string;
  squad: PreviewSquadPlayer[];
  autumnFinish: string | null;
};

export type MatchPreview = {
  fixture: Fixture;
  when: string;
  venueLine: string;
  division: AgeGroup;
  home: PreviewTeam;
  away: PreviewTeam;
  table: Standing[];
  tableHasResults: boolean;
  meetings: PreviewMeeting[];
  headToHead: { homeWins: number; draws: number; awayWins: number };
  sameNight: Fixture[];
};

export function matchPreviewHref(fixture: Pick<Fixture, "date" | "kickOff" | "home" | "away">) {
  return `/match-preview?game=${encodeURIComponent(fixtureRecordKey(fixture))}`;
}

export async function loadMatchPreview(game: string): Promise<MatchPreview | null> {
  const [{ fixtures }, recorded, directory] = await Promise.all([
    loadUpcomingFixtures(),
    loadRecordedResults(),
    listPublicPlayers(),
  ]);
  const fixture = fixtures.find((item) => fixtureRecordKey(item) === game);
  if (!fixture) return null;

  const table = sortedStandings(standingsWithResults(fixture.ageGroup, recorded));
  const tableHasResults = table.some((row) => row.played > 0);
  const registered = directory.source === "registered" ? directory.players : [];
  const home = previewTeam(fixture.home, fixture.ageGroup, table, tableHasResults, recorded, registered);
  const away = previewTeam(fixture.away, fixture.ageGroup, table, tableHasResults, recorded, registered);
  const meetings = previousMeetings(fixture.home, fixture.away, recorded);
  const venue = venues.find((item) => item.name === fixture.venue);

  return {
    fixture,
    when: fixtureWhen(fixture),
    venueLine: venue ? `${venue.name}, ${venue.postcode}` : (fixture.venue ?? "Venue to be confirmed"),
    division: fixture.ageGroup,
    home,
    away,
    table,
    tableHasResults,
    meetings,
    headToHead: tallyMeetings(fixture.home, fixture.away, meetings),
    sameNight: fixtures.filter(
      (item) =>
        item !== fixture &&
        !item.cancelled &&
        item.date === fixture.date &&
        (fixture.venue ? item.venue === fixture.venue : true),
    ),
  };
}

function previewTeam(
  name: string,
  division: AgeGroup,
  table: Standing[],
  tableHasResults: boolean,
  recorded: SheetResult[],
  registered: PlayerProfile[],
): PreviewTeam {
  const official = currentTeamName(name);
  const place = table.findIndex((row) => row.team === official || sameLeagueTeam(row.team, official));
  const standing = place >= 0 ? table[place] : null;
  const winterMatches = recorded.filter(
    (result) => result.division === division && (sameSide(result.home, official) || sameSide(result.away, official)),
  );
  const winterForm = winterMatches.slice(0, 5).reverse().map((result) => winterOutcome(official, result));
  const autumnMatches = previousResultsForTeams([official]).filter((result) => result.note === "score" && result.homeScore !== null && result.awayScore !== null);
  const autumnForm = autumnMatches.slice(0, 5).reverse().flatMap((result) => {
    const mark = previousOutcome(official, result);
    return mark ? [mark] : [];
  });
  const winterScorers = recordedScorers(recorded)
    .filter((scorer) => scorer.division === division && sameSide(scorer.team, official))
    .slice(0, 5)
    .map((scorer) => ({ name: scorer.name, goals: scorer.goals }));
  const autumnScorers = previousScorersForTeams([official])
    .slice(0, 5)
    .map((scorer) => ({ name: scorer.name, goals: scorer.goals }));
  const autumn = previousPositionsForTeams([official])[0];
  const autumnRecord = autumnMatches.reduce(
    (total, result) => {
      const mark = previousOutcome(official, result);
      if (!mark || result.homeScore === null || result.awayScore === null) return total;
      const teamWasHome = sideBelongs(result.home, official);
      const goalsFor = teamWasHome ? result.homeScore : result.awayScore;
      const goalsAgainst = teamWasHome ? result.awayScore : result.homeScore;
      return {
        won: total.won + (mark === "W" ? 1 : 0),
        drawn: total.drawn + (mark === "D" ? 1 : 0),
        lost: total.lost + (mark === "L" ? 1 : 0),
        goalsFor: total.goalsFor + goalsFor,
        goalsAgainst: total.goalsAgainst + goalsAgainst,
      };
    },
    { won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0 },
  );
  const useAutumnRecord = winterMatches.length === 0 && autumnMatches.length > 0;
  const winterRecord = winterMatches.reduce(
    (total, result) => {
      const mark = winterOutcome(official, result);
      const teamWasHome = sameSide(result.home, official);
      const goalsFor = teamWasHome ? result.homeScore : result.awayScore;
      const goalsAgainst = teamWasHome ? result.awayScore : result.homeScore;
      return {
        won: total.won + (mark === "W" ? 1 : 0),
        drawn: total.drawn + (mark === "D" ? 1 : 0),
        lost: total.lost + (mark === "L" ? 1 : 0),
        goalsFor: total.goalsFor + goalsFor,
        goalsAgainst: total.goalsAgainst + goalsAgainst,
      };
    },
    { won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0 },
  );
  const formRecord = useAutumnRecord ? autumnRecord : winterRecord;
  const kit = teamKit(official);

  return {
    name: official,
    href: teamPageHref(official),
    kit: kit?.shirt ?? "#1a1a1a",
    accent: kitAccent(official) ?? "#f0b45a",
    description: kitDescription(official),
    position: standing && tableHasResults ? place + 1 : null,
    played: standing?.played ?? 0,
    won: standing?.won ?? 0,
    drawn: standing?.drawn ?? 0,
    lost: standing?.lost ?? 0,
    goalsFor: standing?.goalsFor ?? 0,
    goalsAgainst: standing?.goalsAgainst ?? 0,
    goalDifference: standing ? goalDifference(standing) : 0,
    points: standing ? points(standing) : 0,
    form: winterForm.length > 0 ? winterForm : autumnForm,
    formSeason: winterForm.length > 0 ? site.season : previousSeason.name,
    formWon: formRecord.won,
    formDrawn: formRecord.drawn,
    formLost: formRecord.lost,
    formGoalsFor: formRecord.goalsFor,
    formGoalsAgainst: formRecord.goalsAgainst,
    scorers: winterScorers.length > 0 ? winterScorers : autumnScorers,
    scorerSeason: winterScorers.length > 0 ? site.season : previousSeason.name,
    squad: playersOnTeam(registered, official)
      .slice()
      .sort((a, b) => a.number - b.number || a.name.localeCompare(b.name, "en"))
      .map((player) => ({ id: player.id, name: player.name, number: player.number })),
    autumnFinish: autumn ? `${ordinal(autumn.position)} in ${autumn.division}` : null,
  };
}

function previousMeetings(home: string, away: string, recorded: SheetResult[]): PreviewMeeting[] {
  const winter = recorded
    .filter((result) => sidesMet(result.home, result.away, home, away))
    .map((result) => ({
      id: result.id,
      season: site.season,
      date: result.displayDate,
      home: result.home,
      away: result.away,
      score: `${result.homeScore}–${result.awayScore}`,
      note: result.mvp ? `MVP ${result.mvp}` : undefined,
    }));
  const homeIds = new Set(previousResultsForTeams([home]).map((result) => result.id));
  const autumn = previousResults
    .filter((result) => homeIds.has(result.id) && previousResultsForTeams([away]).some((item) => item.id === result.id))
    .map((result) => ({
      id: result.id,
      season: previousSeason.name,
      date: result.displayDate,
      home: result.home,
      away: result.away,
      score: previousScore(result),
      note: result.mvp ? `MVP ${result.mvp}` : result.note === "cancelled" ? "Cancelled" : undefined,
    }));
  return [...winter, ...autumn];
}

function tallyMeetings(home: string, away: string, meetings: PreviewMeeting[]) {
  let homeWins = 0;
  let draws = 0;
  let awayWins = 0;
  for (const meeting of meetings) {
    const parsed = meeting.score.match(/^(\d+)–(\d+)$/);
    if (!parsed) continue;
    const homeScore = Number(parsed[1]);
    const awayScore = Number(parsed[2]);
    const homeWasHome = sideBelongs(meeting.home, home);
    const homeGoals = homeWasHome ? homeScore : awayScore;
    const awayGoals = homeWasHome ? awayScore : homeScore;
    if (homeGoals > awayGoals) homeWins += 1;
    else if (homeGoals < awayGoals) awayWins += 1;
    else draws += 1;
  }
  return { homeWins, draws, awayWins };
}

function sidesMet(resultHome: string, resultAway: string, home: string, away: string) {
  return (sameSide(resultHome, home) && sameSide(resultAway, away)) || (sameSide(resultHome, away) && sameSide(resultAway, home));
}

function sameSide(side: string, team: string) {
  return currentTeamName(side) === currentTeamName(team) || sameLeagueTeam(side, team);
}

function winterOutcome(team: string, result: SheetResult): PreviewFormMark {
  const scored = sameSide(result.home, team) ? result.homeScore : result.awayScore;
  const conceded = sameSide(result.home, team) ? result.awayScore : result.homeScore;
  if (scored > conceded) return "W";
  if (scored < conceded) return "L";
  return "D";
}

function previousOutcome(team: string, result: PreviousResult): PreviewFormMark | null {
  if (result.homeScore === null || result.awayScore === null) return null;
  const teamWasHome = sideBelongs(result.home, team);
  const teamWasAway = sideBelongs(result.away, team);
  if (!teamWasHome && !teamWasAway) return null;
  const scored = teamWasHome && !teamWasAway ? result.homeScore : result.awayScore;
  const conceded = teamWasHome && !teamWasAway ? result.awayScore : result.homeScore;
  if (scored > conceded) return "W";
  if (scored < conceded) return "L";
  return "D";
}

function sideBelongs(side: string, team: string) {
  if (sameSide(side, team)) return true;
  const key = side.trim().toLowerCase();
  return previousResultsForTeams([team]).some((result) => {
    const home = result.home.trim().toLowerCase();
    const away = result.away.trim().toLowerCase();
    if (home !== key && away !== key) return false;
    const other = home === key ? result.away : result.home;
    return !sameSide(other, team);
  });
}

function previousScore(result: PreviousResult) {
  if (result.note === "cancelled") return "Off";
  if (result.note === "home-walkover") return "W/O";
  if (result.note === "away-walkover") return "W/O";
  if (result.homeScore === null || result.awayScore === null) return "–";
  return `${result.homeScore}–${result.awayScore}`;
}

function ordinal(value: number) {
  const remainder = value % 100;
  if (remainder >= 11 && remainder <= 13) return `${value}th`;
  if (value % 10 === 1) return `${value}st`;
  if (value % 10 === 2) return `${value}nd`;
  if (value % 10 === 3) return `${value}rd`;
  return `${value}th`;
}
