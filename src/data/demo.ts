export const ageGroups = [
  "U9/10s",
  "U10s",
  "U11 Gold",
  "U12/13s Gold",
  "U12/13s Silver",
  "U12/13s Bronze",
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
  round?: string;
  cancelled?: boolean;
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
    entered("Bristol Manor Farm u10"),
    entered("G4A Elite"),
    entered("Develop U9s"),
  ],
  U10s: [
    entered("Clevedon U10s"),
    entered("Cheltenham Spa U11s Girls"),
    entered("Downend u10"),
    entered("Bristol Futsal U10s"),
    entered("Bristol Manor Farm u10 A"),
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
    entered("Futsal Foxes u13"),
    entered("Bristol Futsal U12s"),
    entered("Chilcompton U13s"),
    entered("Bradley Stoke U13s"),
  ],
  "U12/13s Bronze": [
    entered("Bromley Heath u12"),
    entered("Valley Futsal u12"),
    entered("Futsal 360 u12"),
    entered("Futsal 360 U11"),
    entered("Bristol Futsal U12"),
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
  "F360 u10s": "Cheltenham Spa U11s Girls",
  "F360 u10": "Cheltenham Spa U11s Girls",
  "F360 u10s Purple": "Cheltenham Spa U11s Girls",
  "Futsal 360 u10s": "Cheltenham Spa U11s Girls",
  "Futsal 360 u10": "Cheltenham Spa U11s Girls",
  "Futsal 360 u10s Purple": "Cheltenham Spa U11s Girls",
  "Futsal 360 u9 Purples": "Futsal 360 U9s",
  "Manor Farm u9": "Bristol Manor Farm U9s",
  "Manor Farm girls u10": "Manor Farm Girls u10",
  "Manor Farm 10s B": "Bristol Manor Farm u10",
  "Bristol Manor Farm U10s": "Bristol Manor Farm u10",
  "Bristol Manor Farm u10s": "Bristol Manor Farm u10",
  "Bristol Futsal": "Bristol Futsal U12s",
  "Manor Farm u10": "Bristol Manor Farm u10",
  "Bristol Manor Farm u10s A": "Bristol Manor Farm u10 A",
  "Manor Farm u10 A": "Bristol Manor Farm u10 A",
  "Futsal 360 u11 A": "Futsal 360 u11",
  Tidenham: "Tidenham U11/12s",
  "Tidenham U12": "Tidenham U11/12s",
  "Winterborne U11": "F360 Winterborne U11",
  "Manor Farm U11": "Bristol Manor Farm U11",
  "Cheltenham girls u12s": "Cheltenham Girls U12s",
  "Cheltenham Girls": "Cheltenham Girls U12s",
  "Cheltenham Town Girls U12": "Cheltenham Girls U12s",
  "Cheltenham Spa": "Cheltenham Spa U11s Girls",
  "Cheltenham Spa Girls": "Cheltenham Spa U11s Girls",
  "Cheltenham Spa U11s": "Cheltenham Spa U11s Girls",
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
  const cleaned = team.trim().replace(/\s+/g, " ");
  return renamedTeams[cleaned] ?? renamedTeams[team] ?? cheltenhamTeamName(cleaned) ?? cleaned;
}

// Cheltenham Spa and Cheltenham Girls are separate sides. A shared "Cheltenham" prefix is not enough to join them.
function cheltenhamTeamName(team: string) {
  const key = team.toLowerCase();
  if (!key.includes("cheltenham")) return null;
  if (/\bspa\b/.test(key)) return "Cheltenham Spa U11s Girls";
  if (/\bgirls?\b/.test(key)) return "Cheltenham Girls U12s";
  return null;
}

export function sameLeagueTeam(left: string, right: string) {
  const a = currentTeamName(left).toLowerCase();
  const b = currentTeamName(right).toLowerCase();
  if (a === b) return true;
  const cheltenhamLeft = cheltenhamTeamName(left);
  const cheltenhamRight = cheltenhamTeamName(right);
  if (cheltenhamLeft || cheltenhamRight) return Boolean(cheltenhamLeft && cheltenhamLeft === cheltenhamRight);
  const manorLeft = manorFarmU10Side(left);
  const manorRight = manorFarmU10Side(right);
  if (manorLeft || manorRight) return Boolean(manorLeft && manorLeft === manorRight);
  return a.startsWith(`${b} `) || b.startsWith(`${a} `);
}

// The U9/10s side is Bristol Manor Farm u10. The U10s side is Bristol Manor Farm u10 A.
export function manorFarmU10Side(team: string) {
  const key = team.trim().toLowerCase().replace(/\s+/g, " ");
  if (key === "bristol manor farm u10 a" || key === "manor farm u10 a" || key === "bristol manor farm u10s a") {
    return "Bristol Manor Farm u10 A";
  }
  if (
    key === "bristol manor farm u10" ||
    key === "manor farm u10" ||
    key === "bristol manor farm u10s" ||
    key === "manor farm 10s b"
  ) {
    return "Bristol Manor Farm u10";
  }
  return null;
}

export function manorFarmTeamForDivision(team: string, division: string | null) {
  const side = manorFarmU10Side(team);
  if (!side) return null;
  if (division === "U10s") return "Bristol Manor Farm u10 A";
  if (division === "U9/10s") return "Bristol Manor Farm u10";
  return side;
}

const manorFarmRegistrationNames = [
  "Bristol Manor Farm u10",
  "Bristol Manor Farm u10 A",
  "Bristol Manor Farm U10s",
  "Bristol Manor Farm u10s",
  "Bristol Manor Farm u10s A",
  "Manor Farm u10",
  "Manor Farm u10 A",
  "Manor Farm 10s B",
];

// Parent registrations keep the stored division, so an older U10s name cannot move a child onto the U9/10s side.
export function registeredTeamName(team: string, division?: string | null) {
  const cleaned = team.trim().replace(/\s+/g, " ");
  if (manorFarmU10Side(cleaned)) {
    return manorFarmTeamForDivision(cleaned, division ?? null) ?? currentTeamName(cleaned);
  }
  return currentTeamName(cleaned);
}

export function registrationLookupNames(teams: string[]) {
  const names = new Set(teamNamesForLookup(teams));
  if (teams.some((team) => manorFarmU10Side(registeredTeamName(team)))) {
    for (const name of manorFarmRegistrationNames) names.add(name);
  }
  return [...names];
}

function migrateLegacyManorFarmTeams(teams: string[]) {
  const hasOldU9Name = teams.some((team) => team.trim().toLowerCase() === "bristol manor farm u10s");
  if (!hasOldU9Name) return teams;
  return teams.map((team) => {
    const key = team.trim().toLowerCase();
    if (key === "bristol manor farm u10") return "Bristol Manor Farm u10 A";
    if (key === "bristol manor farm u10s") return "Bristol Manor Farm u10";
    return team;
  });
}

// One squad entered in two divisions. Both names stay on the tables.
const linkedTeams: readonly (readonly string[])[] = [
  ["Futsal 360 u11", "Futsal 360 U11"],
  ["Bristol Futsal u10", "Bristol Futsal U10s"],
  ["Bristol Futsal U12", "Bristol Futsal U12s"],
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

export function pairedTeams(team: string) {
  const name = currentTeamName(team);
  for (const group of linkedTeams) {
    if (!group.includes(name)) continue;
    return group.filter((entry) => entry !== name);
  }
  return [];
}

export function squadTeams(teams: string[]) {
  const official = new Set(ageGroups.flatMap((division) => leagueTables[division].map((row) => row.team)));
  return teamNamesForLookup(migrateLegacyManorFarmTeams(teams)).filter((name) => official.has(name));
}

export function fixtureWhen(fixture: Fixture) {
  return [fixture.date, fixture.kickOff, fixture.venue].filter(Boolean).join(" · ");
}

export const latestResults: Result[] = [];

export function fixturesForTeams(teams: string[], fixtures: Fixture[]) {
  const names = teamNamesForLookup(teams);
  const named = (side: string) => names.some((team) => sameLeagueTeam(team, side));
  return fixtures.filter((fixture) => named(fixture.home) || named(fixture.away));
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

export function selectedDivision(value: string | string[] | undefined): AgeGroup {
  const raw = Array.isArray(value) ? value[0] : value;
  return ageGroups.find((group) => group === raw) ?? "U9/10s";
}

export function divisionLabel(division: string) {
  if (division === "U11 Gold") return "U11";
  if (division === "U12/13s Gold" || division === "U12/13s Silver" || division === "U12/13s Bronze") return "U12/13s";
  return division;
}

export function divisionTone(division: string) {
  if (division.endsWith(" Gold")) return "gold" as const;
  if (division.endsWith(" Silver")) return "silver" as const;
  if (division.endsWith(" Bronze")) return "bronze" as const;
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
