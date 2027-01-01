import { currentTeamName, pairedTeams, sameLeagueTeam, type Fixture } from "@/data/demo";
import { addDays, fixtureYmd, londonYmd } from "@/lib/match-reminders";
import type { ClubPlayer } from "@/lib/clubs";
import type { MatchBill } from "@/lib/match-fees";
import type { SheetResult } from "@/data/result-sheet";
import type { PendingMatch } from "@/lib/match-entry";

export function clubWeekWindow(now = new Date()) {
  const start = londonYmd(now);
  const end = addDays(start, 7);
  return { start, end };
}

export function inClubWeek(date: string, now = new Date()) {
  const day = fixtureYmd(date);
  if (!day) return false;
  const { start, end } = clubWeekWindow(now);
  return day >= start && day <= end;
}

export function clubWeekLabel(now = new Date()) {
  const { start, end } = clubWeekWindow(now);
  return `${formatClubDay(start)} to ${formatClubDay(end)}`;
}

export type ClubMenuGroup = {
  team: string;
  label: string;
  members: string[];
};

export function clubTeamMembers(team: string, clubTeams: string[]) {
  const names = new Set([currentTeamName(team), ...pairedTeams(team)]);
  const members = clubTeams.filter((entry) => names.has(currentTeamName(entry)));
  return members.length > 0 ? members : [team];
}

export function clubMenuLabel(members: string[]) {
  if (members.length === 1) return members[0];
  return [...members].sort((left, right) => right.length - left.length || left.localeCompare(right, "en"))[0];
}

export function clubMenuGroups(clubTeams: string[]): ClubMenuGroup[] {
  const used = new Set<string>();
  const groups: ClubMenuGroup[] = [];
  for (const team of clubTeams) {
    if (used.has(team)) continue;
    const members = clubTeamMembers(team, clubTeams);
    for (const member of members) used.add(member);
    const label = clubMenuLabel(members);
    groups.push({ team: label, label, members });
  }
  return groups;
}

export function selectedClubTeam(value: string | undefined, teams: string[]) {
  if (!value) return null;
  const wanted = value.trim();
  const match = teams.find((team) => team === wanted || sameLeagueTeam(team, wanted)) ?? null;
  if (!match) return null;
  return clubMenuGroups(teams).find((group) => group.members.some((member) => member === match || sameLeagueTeam(member, match)))?.team ?? match;
}

export function selectedClubMembers(selected: string | null, teams: string[]) {
  if (!selected) return teams;
  return clubTeamMembers(selected, teams);
}

export function clubTeamHref(path: string, team: string | null, extra?: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      if (value) params.set(key, value);
    }
  }
  if (team) params.set("team", team);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export function playableClubFixtures(fixtures: Fixture[]) {
  return fixtures.filter((fixture) => !fixture.cancelled);
}

export function fixturesThisWeek(fixtures: Fixture[], now = new Date()) {
  return playableClubFixtures(fixtures).filter((fixture) => inClubWeek(fixture.date, now));
}

export function billsThisWeek(bills: MatchBill[], now = new Date()) {
  return bills.filter((bill) => inClubWeek(bill.date, now));
}

export function unpaidBills(bills: MatchBill[]) {
  return bills.filter((bill) => !bill.paid);
}

export function belongsToClubTeam(side: string, team: string) {
  return currentTeamName(side) === currentTeamName(team) || side.trim() === team.trim() || sameLeagueTeam(side, team);
}

export function belongsToClubTeams(side: string, teams: string[]) {
  return teams.some((team) => belongsToClubTeam(side, team));
}

export function fixturesForClubTeam(team: string, fixtures: Fixture[]) {
  return fixturesForClubTeams([team], fixtures);
}

export function fixturesForClubTeams(teams: string[], fixtures: Fixture[]) {
  return playableClubFixtures(fixtures).filter(
    (fixture) => belongsToClubTeams(fixture.home, teams) || belongsToClubTeams(fixture.away, teams),
  );
}

export function playersForClubTeam(players: ClubPlayer[] | null, team: string) {
  return playersForClubTeams(players, [team]);
}

export function playersForClubTeams(players: ClubPlayer[] | null, teams: string[]) {
  if (!players) return null;
  return players.filter((player) => belongsToClubTeams(player.team, teams));
}

export function resultsForClubTeam(results: SheetResult[], team: string) {
  return resultsForClubTeams(results, [team]);
}

export function resultsForClubTeams(results: SheetResult[], teams: string[]) {
  return results.filter((result) => belongsToClubTeams(result.home, teams) || belongsToClubTeams(result.away, teams));
}

export function pendingForClubTeam(pending: PendingMatch[], team: string) {
  return pendingForClubTeams(pending, [team]);
}

export function pendingForClubTeams(pending: PendingMatch[], teams: string[]) {
  return pending.filter((match) => belongsToClubTeams(match.home, teams) || belongsToClubTeams(match.away, teams));
}

function formatClubDay(ymd: string) {
  const [year, month, day] = ymd.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
}
