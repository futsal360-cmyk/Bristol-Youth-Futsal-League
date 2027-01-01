import { connection } from "next/server";
import { currentTeamName, leagueTables, teamNamesForLookup, type AgeGroup, type Fixture, type Standing } from "@/data/demo";
import { fixtureRecordKey, loadUpcomingFixtures, parseCsv, parseDivision, resolveTeam } from "@/data/fixture-sheet";
import { xpRates } from "@/data/player-xp";
import type { SavedLineup, SavedScore } from "@/lib/lineups";
import type { FormResult, PlayerProfile } from "@/data/players";
import type { WeeklyMvpAward } from "@/data/weekly-mvps";
import { lineupIsPublished, loadLineups, loadRemovedResults } from "@/lib/lineups";
import { weekOf } from "@/lib/team-of-the-week";
import { applyPlayerAwards, type MatchXpEvent } from "@/lib/player-awards";

const sheetCsvUrl =
  "https://docs.google.com/spreadsheets/d/1X7xeLpLZ-eKJFjPa1dc1aQXZUMz8x4scVkgcEuun-NY/export?format=csv&gid=1580840246";

export type Scorer = { name: string; goals: number };

export type SheetResult = {
  id: string;
  division: AgeGroup;
  home: string;
  away: string;
  homeScore: number;
  awayScore: number;
  homeScorers: Scorer[];
  awayScorers: Scorer[];
  mvp: string;
  at: Date;
  awardedAt: Date | null;
  displayDate: string;
  key: string;
  homeSquad: string[];
  awaySquad: string[];
  lineup: { home: string[]; away: string[] } | null;
  veo?: string;
};

export async function loadRecordedResults(): Promise<SheetResult[]> {
  await connection();
  const [lineups, removed, upcoming] = await Promise.all([loadLineups(), loadRemovedResults(), loadUpcomingFixtures()]);
  let sheetResults: SheetResult[] = [];
  try {
    const response = await fetch(sheetCsvUrl, { cache: "no-store" });
    if (response.ok) {
      const text = await response.text();
      if (text.toLowerCase().includes("team 1")) sheetResults = resultsFromSheet(text);
    }
  } catch {
    sheetResults = [];
  }
  return withAdminEdits(sheetResults, lineups, upcoming.fixtures, removed).filter((result) => result.displayDate !== "18 Dec 2026");
}

function withAdminEdits(sheetResults: SheetResult[], lineups: Record<string, SavedLineup>, fixtures: Fixture[], removed: Set<string>) {
  const used = new Set<string>();
  const results = sheetResults.filter((result) => !removed.has(result.key)).map((result) => {
    const pair = pairedFixture(fixtures, result);
    const fixtureSaved = pair ? lineups[fixtureRecordKey(pair.fixture)] : undefined;
    if (pair) used.add(fixtureRecordKey(pair.fixture));
    const own = lineups[result.key];
    const publishedOwn = own && own.confirmed !== false ? own : undefined;
    const publishedFixture = fixtureSaved && fixtureSaved.confirmed !== false ? fixtureSaved : undefined;
    const score = publishedOwn?.score ?? orientScore(publishedFixture?.score, pair?.swapped ?? false);
    const lineup = publishedOwn ? { home: publishedOwn.home, away: publishedOwn.away } : lineupPlayers(publishedFixture, pair?.swapped ?? false);
    const veo = publishedOwn?.veo ?? publishedFixture?.veo;
    return { ...applyScore(result, score), lineup, ...(veo ? { veo } : {}) };
  });
  for (const fixture of fixtures) {
    if (fixture.cancelled) continue;
    const key = fixtureRecordKey(fixture);
    const saved = lineups[key];
    if (used.has(key) || removed.has(key) || !lineupIsPublished(saved)) continue;
    results.push(resultFromFixture(fixture, saved));
  }
  return results.sort((a, b) => b.at.getTime() - a.at.getTime());
}

export function resultsFromSheet(text: string): SheetResult[] {
  const rows = parseCsv(text).filter((row) => row.some((cell) => cell.trim()));
  const headers = (rows[0] ?? []).map((cell) => cell.trim().toLowerCase());
  const divisionCol = headers.findIndex((header) => header.includes("division"));
  const team1ScorersCol = headers.findIndex((header) => header.includes("team 1") && header.includes("scorer"));
  const team1ScoreCol = headers.findIndex((header) => header.includes("team 1") && header.includes("score"));
  const team1Col = headers.findIndex((header) => header.includes("team 1") && !header.includes("score") && !header.includes("player"));
  const team2ScorersCol = headers.findIndex((header) => header.includes("team 2") && header.includes("scorer"));
  const team2ScoreCol = headers.findIndex((header) => header.includes("team 2") && header.includes("score"));
  const team2Col = headers.findIndex((header) => header.includes("team 2") && !header.includes("score") && !header.includes("player"));
  const mvpCol = headers.findIndex((header) => header.includes("mvp"));
  const timeCol = headers.findIndex((header) => header.includes("timestamp") || header === "time");
  const dateCol = headers.findIndex((header) => header === "date" || header === "match date");
  const team1PlayersCol = headers.findIndex((header) => header.includes("team 1") && header.includes("player"));
  const team2PlayersCol = headers.findIndex((header) => header.includes("team 2") && header.includes("player"));
  if (divisionCol < 0 || team1Col < 0 || team2Col < 0 || team1ScoreCol < 0 || team2ScoreCol < 0) return [];

  const results: SheetResult[] = [];
  rows.slice(1).forEach((row, index) => {
    const division = parseDivision(row[divisionCol] ?? "");
    const homeScore = parseScore(row[team1ScoreCol] ?? "");
    const awayScore = parseScore(row[team2ScoreCol] ?? "");
    if (!division || homeScore === null || awayScore === null) return;
    const home = resolveTeam(row[team1Col] ?? "", division);
    const away = resolveTeam(row[team2Col] ?? "", division);
    if (!home || !away) return;
    const stamp = (timeCol >= 0 ? row[timeCol] ?? "" : "").trim();
    const playedOn = dateCol >= 0 ? (row[dateCol] ?? "").trim() : "";
    const at = parseTimestamp(playedOn || stamp);
    const awardedAt = stamp ? parseTimestamp(stamp) : at;
    const homeScorers = parseScorers(team1ScorersCol >= 0 ? row[team1ScorersCol] ?? "" : "");
    const awayScorers = parseScorers(team2ScorersCol >= 0 ? row[team2ScorersCol] ?? "" : "");
    const mvp = (mvpCol >= 0 ? row[mvpCol] ?? "" : "").trim().replace(/\s+/g, " ");
    results.push({
      id: `form-${index}-${home}-${away}`,
      key: `${stamp}|${home}|${away}|${homeScore}-${awayScore}`,
      division,
      home,
      away,
      homeScore,
      awayScore,
      homeScorers,
      awayScorers,
      homeSquad: parseNames(team1PlayersCol >= 0 ? row[team1PlayersCol] ?? "" : ""),
      awaySquad: parseNames(team2PlayersCol >= 0 ? row[team2PlayersCol] ?? "" : ""),
      lineup: null,
      mvp,
      at,
      awardedAt,
      displayDate: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(at),
    });
  });
  return results.sort((a, b) => b.at.getTime() - a.at.getTime());
}

function pairedFixture(fixtures: Fixture[], result: SheetResult) {
  for (const fixture of fixtures) {
    if (fixture.date !== result.displayDate) continue;
    if (fixture.home === result.home && fixture.away === result.away) return { fixture, swapped: false };
    if (fixture.home === result.away && fixture.away === result.home) return { fixture, swapped: true };
  }
  return null;
}

function applyScore(result: SheetResult, score: SavedScore | undefined): SheetResult {
  if (!score) return result;
  return {
    ...result,
    homeScore: score.home,
    awayScore: score.away,
    homeScorers: parseScorers(score.homeScorers),
    awayScorers: parseScorers(score.awayScorers),
    mvp: score.mvp,
    awardedAt: score.awardedAt ? new Date(score.awardedAt) : result.awardedAt,
  };
}

function orientScore(score: SavedScore | undefined, swapped: boolean) {
  if (!score || !swapped) return score;
  return {
    home: score.away,
    away: score.home,
    mvp: score.mvp,
    homeScorers: score.awayScorers,
    awayScorers: score.homeScorers,
    awardedAt: score.awardedAt,
  };
}

function lineupPlayers(saved: SavedLineup | null | undefined, swapped: boolean) {
  if (!saved) return null;
  return swapped ? { home: saved.away, away: saved.home } : { home: saved.home, away: saved.away };
}

function resultFromFixture(fixture: Fixture, saved: SavedLineup): SheetResult {
  const score = saved.score!;
  return {
    id: fixtureRecordKey(fixture),
    key: fixtureRecordKey(fixture),
    division: fixture.ageGroup,
    home: fixture.home,
    away: fixture.away,
    homeScore: score.home,
    awayScore: score.away,
    homeScorers: parseScorers(score.homeScorers),
    awayScorers: parseScorers(score.awayScorers),
    mvp: score.mvp,
    at: dateFromDisplay(fixture.date),
    awardedAt: score.awardedAt ? new Date(score.awardedAt) : null,
    displayDate: fixture.date,
    homeSquad: [],
    awaySquad: [],
    lineup: { home: saved.home, away: saved.away },
    ...(saved.veo ? { veo: saved.veo } : {}),
  };
}

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function dateFromDisplay(display: string) {
  const match = display.trim().match(/^(\d{1,2}) ([A-Za-z]+) (\d{4})$/);
  const month = match ? monthNames.findIndex((name) => match[2].toLowerCase().startsWith(name.toLowerCase())) : -1;
  if (!match || month < 0) return new Date();
  return new Date(Date.UTC(Number(match[3]), month, Number(match[1]), 12, 0));
}

export function scorerText(scorers: Scorer[]) {
  return scorers.map((scorer) => `${scorer.name} ${scorer.goals}`).join(", ");
}

export function resultNote(result: SheetResult) {
  const parts: string[] = [];
  if (result.homeScorers.length) parts.push(`${result.home}: ${formatScorers(result.homeScorers)}`);
  if (result.awayScorers.length) parts.push(`${result.away}: ${formatScorers(result.awayScorers)}`);
  if (result.mvp) parts.push(`MVP ${result.mvp}`);
  return parts.join(" · ");
}

export function standingsWithResults(division: AgeGroup, results: SheetResult[]): Standing[] {
  const rows = leagueTables[division].map((row) => ({ ...row }));
  const byName = new Map(rows.map((row) => [row.team, row]));
  for (const result of results) {
    if (result.division !== division) continue;
    const home = byName.get(result.home);
    const away = byName.get(result.away);
    if (!home || !away) continue;
    home.played += 1;
    away.played += 1;
    home.goalsFor += result.homeScore;
    home.goalsAgainst += result.awayScore;
    away.goalsFor += result.awayScore;
    away.goalsAgainst += result.homeScore;
    if (result.homeScore > result.awayScore) {
      home.won += 1;
      away.lost += 1;
    } else if (result.homeScore < result.awayScore) {
      away.won += 1;
      home.lost += 1;
    } else {
      home.drawn += 1;
      away.drawn += 1;
    }
  }
  return rows;
}

export function playersOnTeam(players: PlayerProfile[], team: string) {
  const names = new Set(teamNamesForLookup([team]).map((name) => currentTeamName(name).toLowerCase()));
  return players.filter((player) => names.has(currentTeamName(player.team).toLowerCase()));
}

export function playersWithRecordedStats(players: PlayerProfile[], results: SheetResult[]): PlayerProfile[] {
  const goals = new Map<string, number>();
  const mvps = new Map<string, number>();
  const games = new Map<string, number>();
  const wins = new Map<string, number>();
  const cleanSheets = new Map<string, number>();
  const form = new Map<string, FormResult[]>();
  for (const result of results) {
    addScorers(players, result.home, result.homeScorers, goals);
    addScorers(players, result.away, result.awayScorers, goals);
    const mvp = mvpPlayer(players, result);
    if (mvp) mvps.set(mvp.id, (mvps.get(mvp.id) ?? 0) + 1);
    recordAppearances(
      playersInMatch(players, result.home, result.homeScorers, result.homeSquad, result.lineup?.home, result.mvp),
      result.homeScore,
      result.awayScore,
      games,
      wins,
      cleanSheets,
      form,
    );
    recordAppearances(
      playersInMatch(players, result.away, result.awayScorers, result.awaySquad, result.lineup?.away, result.mvp),
      result.awayScore,
      result.homeScore,
      games,
      wins,
      cleanSheets,
      form,
    );
  }
  const recentMvp = new Set<string>();
  const now = Date.now();
  const week = 7 * 24 * 60 * 60 * 1000;
  for (const result of results) {
    const awarded = (result.awardedAt ?? result.at).getTime();
    if (!Number.isFinite(awarded) || awarded > now + 60_000 || now - awarded > week) continue;
    const mvp = mvpPlayer(players, result);
    if (mvp) recentMvp.add(mvp.id);
  }
  return applyPlayerAwards(
    players.map((player) => ({
      ...player,
      goals: player.goals + (goals.get(player.id) ?? 0),
      mvp: player.mvp + (mvps.get(player.id) ?? 0),
      games: player.games + (games.get(player.id) ?? 0),
      wins: player.wins + (wins.get(player.id) ?? 0),
      cleanSheets: player.cleanSheets + (cleanSheets.get(player.id) ?? 0),
      form: form.get(player.id) ?? player.form,
      teamOfTheWeek: recentMvp.has(player.id),
    })),
    matchXpEvents(players, results),
  );
}

export function matchXpEvents(players: PlayerProfile[], results: SheetResult[]): MatchXpEvent[] {
  const events: MatchXpEvent[] = [];
  for (const result of results) {
    const awardedAt = result.awardedAt ?? result.at;
    addMatchXp(events, players, result, result.home, result.homeScorers, result.homeSquad, result.lineup?.home, result.homeScore, result.awayScore, awardedAt);
    addMatchXp(events, players, result, result.away, result.awayScorers, result.awaySquad, result.lineup?.away, result.awayScore, result.homeScore, awardedAt);
  }
  return events;
}

function addMatchXp(
  events: MatchXpEvent[],
  players: PlayerProfile[],
  result: SheetResult,
  team: string,
  scorers: Scorer[],
  squad: string[],
  lineup: string[] | undefined,
  scored: number,
  conceded: number,
  awardedAt: Date,
) {
  const month = monthFromDisplay(result.displayDate);
  const mvp = mvpPlayer(players, result);
  for (const player of playersInMatch(players, team, scorers, squad, lineup, result.mvp)) {
    const goals = scorers
      .filter((scorer) => matchedPlayer([player], team, scorer.name)?.id === player.id)
      .reduce((total, scorer) => total + scorer.goals, 0);
    const won = scored > conceded ? 1 : 0;
    const sheets = player.position === "Goalkeeper" && conceded === 0 ? 1 : 0;
    const mvpCount = mvp?.id === player.id ? 1 : 0;
    events.push({
      playerId: player.id,
      date: result.displayDate,
      month,
      xp:
        xpRates.appearance +
        goals * xpRates.goal +
        mvpCount * xpRates.mvp +
        won * xpRates.win +
        sheets * xpRates.cleanSheet,
      goals,
      mvp: mvpCount,
      awardedAt,
    });
  }
}

function monthFromDisplay(display: string) {
  const match = display.trim().match(/^(\d{1,2}) ([A-Za-z]+) (\d{4})$/);
  const month = match ? monthNames.findIndex((name) => match[2].toLowerCase().startsWith(name.toLowerCase())) : -1;
  if (!match || month < 0) return "";
  return `${match[3]}-${String(month + 1).padStart(2, "0")}`;
}

export function mvpAwardsFromResults(players: PlayerProfile[], results: SheetResult[]): WeeklyMvpAward[] {
  return results.flatMap((result) => {
    const player = mvpPlayer(players, result);
    if (!player) return [];
    return [{ week: weekOf(result.at).id, playerId: player.id, awards: 1 }];
  });
}

export function mvpCardAwards(players: PlayerProfile[], results: SheetResult[]) {
  return results.flatMap((result) => {
    const player = mvpPlayer(players, result);
    if (!player) return [];
    return [{ playerId: player.id, period: result.displayDate, awardedAt: result.awardedAt ?? result.at }];
  });
}

export function recordedScorers(results: SheetResult[]) {
  const totals = new Map<string, { name: string; team: string; division: string; goals: number }>();
  for (const result of results) {
    addNamed(totals, result.division, result.home, result.homeScorers);
    addNamed(totals, result.division, result.away, result.awayScorers);
  }
  return [...totals.values()].sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name, "en"));
}

function addNamed(totals: Map<string, { name: string; team: string; division: string; goals: number }>, division: string, team: string, scorers: Scorer[]) {
  for (const scorer of scorers) {
    const key = `${team}\u0000${scorer.name.toLowerCase()}`;
    const current = totals.get(key) ?? { name: scorer.name, team, division, goals: 0 };
    current.goals += scorer.goals;
    totals.set(key, current);
  }
}

export function namedPlayerIds(players: PlayerProfile[], team: string, names: string[]) {
  const squad = playersOnTeam(players, team);
  return names.flatMap((name) => {
    const player = matchedPlayer(squad, team, name);
    return player ? [player.id] : [];
  });
}

function playersInMatch(players: PlayerProfile[], team: string, scorers: Scorer[], named: string[], picked: string[] | undefined, mvp: string) {
  const squad = playersOnTeam(players, team);
  const ids = new Set<string>();
  for (const id of picked ?? []) {
    if (squad.some((player) => player.id === id)) ids.add(id);
  }
  for (const name of [...named, ...scorers.map((scorer) => scorer.name), mvp]) {
    const player = matchedPlayer(squad, team, name);
    if (player) ids.add(player.id);
  }
  return squad.filter((player) => ids.has(player.id));
}

function recordAppearances(
  players: PlayerProfile[],
  scored: number,
  conceded: number,
  games: Map<string, number>,
  wins: Map<string, number>,
  cleanSheets: Map<string, number>,
  form: Map<string, FormResult[]>,
) {
  const outcome: FormResult = scored > conceded ? "W" : scored < conceded ? "L" : "D";
  for (const player of players) {
    games.set(player.id, (games.get(player.id) ?? 0) + 1);
    if (outcome === "W") wins.set(player.id, (wins.get(player.id) ?? 0) + 1);
    if (player.position === "Goalkeeper" && conceded === 0) cleanSheets.set(player.id, (cleanSheets.get(player.id) ?? 0) + 1);
    const recent = form.get(player.id) ?? [];
    if (recent.length < 5) recent.push(outcome);
    form.set(player.id, recent);
  }
}

function addScorers(players: PlayerProfile[], team: string, scorers: Scorer[], goals: Map<string, number>) {
  for (const scorer of scorers) {
    const player = matchedPlayer(players, team, scorer.name);
    if (!player) continue;
    goals.set(player.id, (goals.get(player.id) ?? 0) + scorer.goals);
  }
}

function mvpPlayer(players: PlayerProfile[], result: SheetResult) {
  if (!result.mvp) return null;
  const home = matchedPlayer(players, result.home, result.mvp);
  const away = matchedPlayer(players, result.away, result.mvp);
  if (home && away && home.id !== away.id) return null;
  return home ?? away;
}

function matchedPlayer(players: PlayerProfile[], team: string, raw: string) {
  const first = raw.trim().split(/\s+/)[0]?.toLowerCase();
  if (!first) return null;
  const names = new Set(teamNamesForLookup([team]).map((name) => currentTeamName(name).toLowerCase()));
  const hits = players.filter((player) => names.has(currentTeamName(player.team).toLowerCase()) && player.name.trim().split(/\s+/)[0]?.toLowerCase() === first);
  return hits.length === 1 ? hits[0] : null;
}

function parseNames(raw: string) {
  return raw
    .split(/[,;/]|\band\b/i)
    .map((name) => name.trim().replace(/\s+/g, " "))
    .filter(Boolean);
}

function formatScorers(scorers: Scorer[]) {
  return scorerText(scorers);
}

function parseScorers(raw: string): Scorer[] {
  return raw
    .split(/[,;/]|\band\b/i)
    .flatMap((part) => {
      const text = part.trim().replace(/\s+/g, " ");
      if (!text) return [];
      const numbered = text.match(/^(.*?)(?:\s+|x)(\d+)$/i);
      if (numbered?.[1]?.trim()) return [{ name: numbered[1].trim(), goals: Number(numbered[2]) }];
      return [{ name: text, goals: 1 }];
    })
    .filter((scorer) => scorer.name && scorer.goals > 0);
}

function parseScore(raw: string) {
  const value = Number.parseInt(raw.trim(), 10);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function parseTimestamp(raw: string) {
  const match = raw.trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (!match) return new Date();
  let month = Number(match[1]);
  let day = Number(match[2]);
  let year = Number(match[3]);
  if (year < 100) year += 2000;
  if (month > 12) {
    const swap = day;
    day = month;
    month = swap;
  }
  return new Date(Date.UTC(year, month - 1, day, Number(match[4] ?? 12), Number(match[5] ?? 0)));
}
