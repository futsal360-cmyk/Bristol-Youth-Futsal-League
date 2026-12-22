import { previousDivisionLabel, previousDivisions } from "@/data/previous-season";
import { previousResults } from "@/data/previous-results";

export type TeamSeasonLine = {
  division: string;
  team: string;
  played: number;
  won: number;
  drawn: number;
  goalsFor: number;
  goalsAgainst: number;
};

export type TeamMatch = {
  id: string;
  displayDate: string;
  date: string;
  opponent: string;
  goalsFor: number;
  goalsAgainst: number;
};

export type AutumnTeamTotals = {
  matches: number;
  goals: number;
  teams: number;
  divisions: string[];
  lines: TeamSeasonLine[];
  matchesByTeam: Record<string, TeamMatch[]>;
};

export function teamKey(division: string, team: string) {
  return `${division}\u0000${team}`;
}

export function autumnTeamTotals(): AutumnTeamTotals {
  const lines = new Map<string, TeamSeasonLine>();
  const matchesByTeam: Record<string, TeamMatch[]> = {};
  let matches = 0;
  let goals = 0;

  for (const result of previousResults) {
    if (result.stage === "final" || result.note !== "score") continue;
    if (result.homeScore === null || result.awayScore === null) continue;
    matches += 1;
    goals += result.homeScore + result.awayScore;
    const division = previousDivisionLabel(result.division);
    addSide(lines, division, result.home, result.homeScore, result.awayScore);
    addSide(lines, division, result.away, result.awayScore, result.homeScore);
    addMatch(matchesByTeam, division, result.home, {
      id: `${result.id}-home`,
      displayDate: result.displayDate,
      date: result.date,
      opponent: result.away,
      goalsFor: result.homeScore,
      goalsAgainst: result.awayScore,
    });
    addMatch(matchesByTeam, division, result.away, {
      id: `${result.id}-away`,
      displayDate: result.displayDate,
      date: result.date,
      opponent: result.home,
      goalsFor: result.awayScore,
      goalsAgainst: result.homeScore,
    });
  }

  const rows = [...lines.values()].sort((a, b) => a.team.localeCompare(b.team, "en"));
  const known = previousDivisions.map((division) => previousDivisionLabel(division.name));
  const divisions = [
    ...known.filter((name) => rows.some((row) => row.division === name)),
    ...[...new Set(rows.map((row) => row.division))].filter((name) => !known.includes(name)),
  ];

  for (const list of Object.values(matchesByTeam)) {
    list.sort((a, b) => b.date.localeCompare(a.date) || a.opponent.localeCompare(b.opponent, "en"));
  }

  return { matches, goals, teams: rows.length, divisions, lines: rows, matchesByTeam };
}

function addMatch(matchesByTeam: Record<string, TeamMatch[]>, division: string, team: string, match: TeamMatch) {
  const id = teamKey(division, team);
  const list = matchesByTeam[id] ?? [];
  list.push(match);
  matchesByTeam[id] = list;
}

function addSide(
  lines: Map<string, TeamSeasonLine>,
  division: string,
  team: string,
  goalsFor: number,
  goalsAgainst: number,
) {
  const id = teamKey(division, team);
  const current = lines.get(id) ?? {
    division,
    team,
    played: 0,
    won: 0,
    drawn: 0,
    goalsFor: 0,
    goalsAgainst: 0,
  };
  current.played += 1;
  current.goalsFor += goalsFor;
  current.goalsAgainst += goalsAgainst;
  if (goalsFor > goalsAgainst) current.won += 1;
  else if (goalsFor === goalsAgainst) current.drawn += 1;
  lines.set(id, current);
}

export function goalsRanking(lines: TeamSeasonLine[]) {
  return [...lines].sort(
    (a, b) => b.goalsFor - a.goalsFor || b.played - a.played || a.team.localeCompare(b.team, "en"),
  );
}

export function defenceRanking(lines: TeamSeasonLine[]) {
  return [...lines].sort((a, b) => {
    const rateA = a.goalsAgainst / a.played;
    const rateB = b.goalsAgainst / b.played;
    if (rateA !== rateB) return rateA - rateB;
    if (a.goalsAgainst !== b.goalsAgainst) return a.goalsAgainst - b.goalsAgainst;
    if (b.played !== a.played) return b.played - a.played;
    return a.team.localeCompare(b.team, "en");
  });
}
