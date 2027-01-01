import { fixturesForTeams, sameLeagueTeam, teamNamesForLookup, type Fixture } from "@/data/demo";
import { fixtureRecordKey, loadUpcomingFixtures } from "@/data/fixture-sheet";
import { loadRecordedResults, type SheetResult } from "@/data/result-sheet";
import { isLeagueAdmin, type ClubAccount } from "@/lib/clubs";
import { loadLineups, type SavedLineup } from "@/lib/lineups";
import { addDays, fixtureYmd, londonYmd } from "@/lib/match-reminders";

export function clubEditWindowOpen(date: string, now = new Date()) {
  const matchDay = fixtureYmd(date);
  if (!matchDay) return false;
  const today = londonYmd(now);
  return today >= addDays(matchDay, -7) && today <= addDays(matchDay, 7);
}

export function clubCanEnterMatch(club: ClubAccount, home: string, away: string) {
  if (isLeagueAdmin(club)) return true;
  if (!club.approved) return false;
  const names = teamNamesForLookup(club.teams);
  return names.some((team) => sameLeagueTeam(team, home) || sameLeagueTeam(team, away));
}

export function matchEntryHref(club: ClubAccount, key: string) {
  return isLeagueAdmin(club) ? `/record?game=${encodeURIComponent(key)}` : `/club/match?game=${encodeURIComponent(key)}`;
}

export async function findMatchSides(key: string) {
  if (key.startsWith("fixture|")) {
    const { fixtures } = await loadUpcomingFixtures();
    const fixture = fixtures.find((item) => fixtureRecordKey(item) === key);
    return fixture && !fixture.cancelled ? { home: fixture.home, away: fixture.away, fixture } : null;
  }
  const result = (await loadRecordedResults()).find((item) => item.key === key);
  if (result) return { home: result.home, away: result.away, result };
  const pending = await pendingMatch(key);
  return pending ? { home: pending.home, away: pending.away, pending } : null;
}

export async function pendingMatch(key: string) {
  const [lineups, upcoming] = await Promise.all([loadLineups(), loadUpcomingFixtures()]);
  const saved = lineups[key];
  if (!saved?.score || saved.confirmed !== false) return null;
  const fixture = upcoming.fixtures.find((item) => fixtureRecordKey(item) === key);
  if (!fixture || fixture.cancelled) return null;
  return pendingFromFixture(fixture, saved);
}

export async function pendingMatchesForTeams(teams: string[]) {
  const [lineups, upcoming, recorded] = await Promise.all([loadLineups(), loadUpcomingFixtures(), loadRecordedResults()]);
  const published = new Set(recorded.map((result) => result.key));
  const fixtures = fixturesForTeams(teams, upcoming.fixtures);
  return fixtures.flatMap((fixture) => {
    if (fixture.cancelled) return [];
    const key = fixtureRecordKey(fixture);
    const saved = lineups[key];
    if (!saved?.score || saved.confirmed !== false || published.has(key)) return [];
    return [pendingFromFixture(fixture, saved)];
  });
}

export async function pendingMatchesForAdmin() {
  const [lineups, upcoming] = await Promise.all([loadLineups(), loadUpcomingFixtures()]);
  return upcoming.fixtures.flatMap((fixture) => {
    if (fixture.cancelled) return [];
    const saved = lineups[fixtureRecordKey(fixture)];
    if (!saved?.score || saved.confirmed !== false) return [];
    return [pendingFromFixture(fixture, saved)];
  });
}

export function savedForMatch(lineups: Record<string, SavedLineup>, key: string, fixtureKey?: string) {
  return lineups[key] ?? (fixtureKey ? lineups[fixtureKey] : undefined);
}

function pendingFromFixture(fixture: Fixture, saved: SavedLineup) {
  return {
    key: fixtureRecordKey(fixture),
    division: fixture.ageGroup,
    home: fixture.home,
    away: fixture.away,
    homeScore: saved.score!.home,
    awayScore: saved.score!.away,
    displayDate: fixture.date,
    saved,
  };
}

export type PendingMatch = Awaited<ReturnType<typeof pendingMatchesForAdmin>>[number];
export type MatchResult = SheetResult;
