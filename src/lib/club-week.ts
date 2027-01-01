import { currentTeamName, sameLeagueTeam, type Fixture } from "@/data/demo";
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

export function selectedClubTeam(value: string | undefined, teams: string[]) {
  if (!value) return null;
  const wanted = value.trim();
  return teams.find((team) => team === wanted || sameLeagueTeam(team, wanted)) ?? null;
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

export function fixturesForClubTeam(team: string, fixtures: Fixture[]) {
  return playableClubFixtures(fixtures).filter(
    (fixture) => belongsToClubTeam(fixture.home, team) || belongsToClubTeam(fixture.away, team),
  );
}

export function playersForClubTeam(players: ClubPlayer[] | null, team: string) {
  if (!players) return null;
  return players.filter((player) => belongsToClubTeam(player.team, team));
}

export function resultsForClubTeam(results: SheetResult[], team: string) {
  return results.filter((result) => belongsToClubTeam(result.home, team) || belongsToClubTeam(result.away, team));
}

export function pendingForClubTeam(pending: PendingMatch[], team: string) {
  return pending.filter((match) => belongsToClubTeam(match.home, team) || belongsToClubTeam(match.away, team));
}

function formatClubDay(ymd: string) {
  const [year, month, day] = ymd.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
}
