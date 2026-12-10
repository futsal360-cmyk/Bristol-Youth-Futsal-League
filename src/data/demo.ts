export const ageGroups = [
  "U9/10s",
  "U10s",
  "U11 Gold",
  "U12/13s Gold",
  "U12/13s Silver",
  "U15.16s",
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
  venue?: string;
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

export const leagueTables: Record<AgeGroup, Standing[]> = {
  "U9/10s": [
    entered("Futsal 360 U9s"),
    entered("Bristol Manor Farm U9s"),
    entered("Bristol Futsal u10"),
    entered("Manor Farm Girls u10"),
    entered("Bristol Manor Farm U10s"),
    entered("G4A Elite"),
    entered("Develop U9s"),
  ],
  U10s: [
    entered("Clevedon U10s"),
    entered("F360 u10s"),
    entered("Downend u10"),
    entered("Bristol Futsal U10s"),
    entered("Bristol Manor Farm u10"),
    entered("Develop fc u10"),
  ],
  "U11 Gold": [
    entered("Futsal 360 u11"),
    entered("Kings Weston u11"),
    entered("Clevedon U11s"),
    entered("Tidenham U11/12s"),
    entered("F360 Winterborne U11"),
    entered("Bristol Manor Farm U11"),
    entered("Cheltenham Girls U12s"),
  ],
  "U12/13s Gold": [
    entered("Futsal 360 U13"),
    entered("Bristol Globetrotters U12"),
    entered("Valley Futsal U13"),
    entered("Boco U13"),
  ],
  "U12/13s Silver": [
    entered("Futsal 360 u13 Blacks"),
    entered("Bromley Heath u12"),
    entered("Valley Futsal u12"),
    entered("Futsal Foxes u13"),
    entered("Futsal 360 u12"),
    entered("Bristol Manor Farm u12"),
    entered("Bristol Futsal U12s"),
    entered("Chilcompton U13s"),
    entered("Futsal 360 U11"),
  ],
  "U15.16s": [
    entered("Futsal 360 U15s"),
    entered("Mangotsfield United U15s"),
    entered("Longwell Green U15s"),
    entered("Yate Futsal U16"),
    entered("Banwell U15s"),
  ],
};

const renamedTeams: Record<string, string> = {
  "Futsal 360 u9 Purples": "Futsal 360 U9s",
  "Manor Farm u9": "Bristol Manor Farm U9s",
  "Manor Farm girls u10": "Manor Farm Girls u10",
  "Manor Farm 10s B": "Bristol Manor Farm U10s",
  "Bristol Futsal": "Bristol Futsal U10s",
  "Manor Farm u10": "Bristol Manor Farm u10",
  "Futsal 360 u11 A": "Futsal 360 u11",
  Tidenham: "Tidenham U11/12s",
  "Tidenham U12": "Tidenham U11/12s",
  "Winterborne U11": "F360 Winterborne U11",
  "Manor Farm U11": "Bristol Manor Farm U11",
  "Cheltenham girls u12s": "Cheltenham Girls U12s",
  "Futsal 360 u13 B": "Futsal 360 u13 Blacks",
  "Futsal 360 u12 A": "Futsal 360 u12",
  "Futsal 360 u13 A": "Futsal 360 U13",
  "Globetrotters u12": "Bristol Globetrotters U12",
  "Valley Futsal u13": "Valley Futsal U13",
  "Boco u13": "Boco U13",
  "Futsal 360 u15 Purple": "Futsal 360 U15s",
  Mangotsfield: "Mangotsfield United U15s",
  "Longwell u15": "Longwell Green U15s",
  "Yate u16": "Yate Futsal U16",
  "Banwell u15s": "Banwell U15s",
};

export function currentTeamName(team: string) {
  return renamedTeams[team] ?? team;
}

// One squad entered in two divisions. Both names stay on the tables.
const linkedTeams: readonly (readonly string[])[] = [
  ["Futsal 360 u11", "Futsal 360 U11"],
  ["Bristol Futsal u10", "Bristol Futsal U10s"],
];

export function teamNamesForLookup(teams: string[]) {
  const expanded = new Set(teams.map((team) => currentTeamName(team)));
  for (const current of [...expanded]) {
    for (const group of linkedTeams) {
      if (!group.includes(current)) continue;
      for (const name of group) expanded.add(name);
    }
  }
  const names = new Set<string>();
  for (const current of expanded) {
    names.add(current);
    for (const [previous, next] of Object.entries(renamedTeams)) {
      if (next === current) names.add(previous);
    }
  }
  return [...names];
}

export function squadTeams(teams: string[]) {
  const official = new Set(ageGroups.flatMap((division) => leagueTables[division].map((row) => row.team)));
  return teamNamesForLookup(teams).filter((name) => official.has(name));
}

export const upcomingFixtures: Fixture[] = [
  fixture("8 Jan 2027", "18:00", "Met Academy School", "U10s", "Clevedon U10s", "Downend u10"),
  fixture("8 Jan 2027", "18:13", "Met Academy School", "U10s", "Downend u10", "Develop fc u10"),
  fixture("8 Jan 2027", "18:26", "Met Academy School", "U10s", "Clevedon U10s", "Develop fc u10"),
  fixture("8 Jan 2027", "18:39", "Met Academy School", "U10s", "Clevedon U10s", "Downend u10"),
  fixture("8 Jan 2027", "18:52", "Met Academy School", "U10s", "Downend u10", "Develop fc u10"),
  fixture("8 Jan 2027", "19:05", "Met Academy School", "U10s", "Clevedon U10s", "Develop fc u10"),
  fixture("8 Jan 2027", "18:00", "Lyde Green Community School", "U12/13s Silver", "Valley Futsal u12", "Chilcompton U13s"),
  fixture("8 Jan 2027", "18:24", "Lyde Green Community School", "U12/13s Silver", "Chilcompton U13s", "Bristol Futsal U12s"),
  fixture("8 Jan 2027", "18:48", "Lyde Green Community School", "U12/13s Silver", "Valley Futsal u12", "Bristol Futsal U12s"),
  fixture("8 Jan 2027", "19:30", "Lyde Green Community School", "U12/13s Gold", "Futsal 360 U13", "Bristol Globetrotters U12"),
  fixture("8 Jan 2027", "19:54", "Lyde Green Community School", "U12/13s Gold", "Bristol Globetrotters U12", "Valley Futsal U13"),
  fixture("8 Jan 2027", "20:18", "Lyde Green Community School", "U12/13s Gold", "Futsal 360 U13", "Valley Futsal U13"),
];

function fixture(
  date: string,
  kickOff: string,
  venue: string,
  ageGroup: AgeGroup,
  home: string,
  away: string,
): Fixture {
  return { date, kickOff, venue, ageGroup, home, away };
}

export function fixtureWhen(fixture: Fixture) {
  return [fixture.date, fixture.kickOff, fixture.venue].filter(Boolean).join(" · ");
}

export const latestResults: Result[] = [];

export function fixturesForTeams(teams: string[]) {
  const names = new Set(teamNamesForLookup(teams));
  return upcomingFixtures.filter((fixture) => names.has(fixture.home) || names.has(fixture.away));
}

export function resultsForTeams(teams: string[]) {
  const names = new Set(teamNamesForLookup(teams));
  return latestResults.filter((result) => names.has(result.home) || names.has(result.away));
}

export function goalDifference(row: Standing) {
  return row.goalsFor - row.goalsAgainst;
}

export function points(row: Standing) {
  return row.won * 3 + row.drawn;
}

export function divisionLabel(division: string) {
  if (division === "U11 Gold") return "U11";
  if (division === "U12/13s Gold" || division === "U12/13s Silver") return "U12/13s";
  return division;
}

export function divisionTone(division: string) {
  if (division.endsWith(" Gold")) return "gold" as const;
  if (division.endsWith(" Silver")) return "silver" as const;
  return null;
}

export function teamDivision(team: string): AgeGroup | undefined {
  const name = currentTeamName(team);
  for (const division of ageGroups) {
    if (leagueTables[division].some((row) => row.team === name)) return division;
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
