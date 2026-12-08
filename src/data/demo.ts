export const ageGroups = [
  "U9",
  "U11 Gold",
  "U11 Green",
  "U12",
  "U13 Gold",
  "U13 Green",
  "U15 Green",
] as const;

export type AgeGroup = (typeof ageGroups)[number];

export type Standing = {
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
};

export type Fixture = {
  home: string;
  away: string;
  ageGroup: AgeGroup;
  date: string;
  kickOff: string;
};

export type Result = {
  home: string;
  away: string;
  homeScore: number;
  awayScore: number;
  ageGroup: AgeGroup;
  date: string;
  veoUrl?: string;
};

function entered(team: string): Standing {
  return {
    team,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
  };
}

export const leagueStats = [
  { value: "42", label: "Teams" },
  { value: "7", label: "Divisions" },
  { value: "0", label: "Matches played" },
  { value: "Winter", label: "League" },
] as const;

export const leagueTables: Record<AgeGroup, Standing[]> = {
  U9: [
    entered("Futsal 360 u9 Purples"),
    entered("Manor Farm u9"),
    entered("Bristol Futsal u10"),
    entered("Manor Farm girls u10"),
    entered("Manor Farm 10s B"),
    entered("G4A Elite"),
    entered("Develop U9s"),
  ],
  "U11 Gold": [
    entered("Clevedon U10s"),
    entered("F360 u10s"),
    entered("Downend u10"),
    entered("F360 u11B"),
    entered("Manor Farm u10"),
    entered("Develop fc u10"),
    entered("Bristol Futsal"),
  ],
  "U11 Green": [
    entered("Futsal 360 u11 A"),
    entered("Kings Weston u11"),
    entered("Clevedon U11s"),
    entered("Tidenham"),
    entered("Winterborne U11"),
    entered("Manor Farm U11"),
    entered("Cheltenham girls u12s"),
  ],
  U12: [
    entered("Futsal 360 u12 B"),
    entered("Tidenham U12"),
    entered("Bristol Futsal u12"),
    entered("Futsal 360 u11 A"),
  ],
  "U13 Gold": [
    entered("Futsal 360 u13 B"),
    entered("Bromley Heath u12"),
    entered("Valley Futsal u12"),
    entered("Futsal Foxes u13"),
    entered("Futsal 360 u12 A"),
    entered("Bristol Manor Farm u12"),
    entered("Bristol Futsal U12s"),
    entered("Chilcompton U13s"),
  ],
  "U13 Green": [
    entered("Futsal 360 u13 A"),
    entered("Globetrotters u12"),
    entered("Valley Futsal u13"),
    entered("Boco u13"),
  ],
  "U15 Green": [
    entered("Futsal 360 u15 Purple"),
    entered("Mangotsfield"),
    entered("Longwell u15"),
    entered("Yate u16"),
    entered("Banwell u15s"),
  ],
};

export const upcomingFixtures: Fixture[] = [];

export const latestResults: Result[] = [];

export function fixturesForTeams(teams: string[]) {
  const names = new Set(teams);
  return upcomingFixtures.filter((fixture) => names.has(fixture.home) || names.has(fixture.away));
}

export function resultsForTeams(teams: string[]) {
  const names = new Set(teams);
  return latestResults.filter((result) => names.has(result.home) || names.has(result.away));
}

export function goalDifference(row: Standing) {
  return row.goalsFor - row.goalsAgainst;
}

export function points(row: Standing) {
  return row.won * 3 + row.drawn;
}

export function teamDivision(team: string): AgeGroup | undefined {
  for (const division of ageGroups) {
    if (leagueTables[division].some((row) => row.team === team)) return division;
  }
  return undefined;
}

function byTeamName(a: Standing, b: Standing) {
  return a.team.localeCompare(b.team, "en", { sensitivity: "base" });
}

export function sortedStandings(rows: Standing[]) {
  const hasResults = rows.some((row) => row.played > 0);
  if (!hasResults) return [...rows].sort(byTeamName);

  return [...rows].sort((a, b) => {
    const pointGap = points(b) - points(a);
    if (pointGap !== 0) return pointGap;
    const goalGap = goalDifference(b) - goalDifference(a);
    if (goalGap !== 0) return goalGap;
    const goalsGap = b.goalsFor - a.goalsFor;
    if (goalsGap !== 0) return goalsGap;
    return byTeamName(a, b);
  });
}
