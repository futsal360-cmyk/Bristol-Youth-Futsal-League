import { ageGroups, currentTeamName, leagueTables, pairedTeams, teamDivision, type AgeGroup } from "@/data/demo";

export function divisionSlug(division: string) {
  return division
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function teamSlug(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function divisionFromSlug(slug: string): AgeGroup | undefined {
  return ageGroups.find((division) => divisionSlug(division) === slug);
}

export function teamBySlug(divisionValue: string, teamValue: string) {
  const division = divisionFromSlug(divisionValue);
  if (!division) return null;
  const row = leagueTables[division].find((entry) => teamSlug(entry.team) === teamValue);
  if (!row) return null;
  return { division, team: row.team };
}

export function teamPageHref(name: string) {
  const team = currentTeamName(name);
  const division = teamDivision(team);
  if (!division) return null;
  const row = leagueTables[division].find((entry) => entry.team === team);
  if (!row) return null;
  return `/teams/${divisionSlug(division)}/${teamSlug(row.team)}`;
}

export function alsoEntered(team: string, division: AgeGroup) {
  return pairedTeams(team).flatMap((name) => {
    const otherDivision = teamDivision(name);
    const href = teamPageHref(name);
    if (!otherDivision || otherDivision === division || !href) return [];
    return [{ team: name, division: otherDivision, href }];
  });
}
