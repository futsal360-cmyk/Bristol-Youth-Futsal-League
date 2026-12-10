import { connection } from "next/server";
import { leagueTables, teamNamesForLookup, type AgeGroup, type Standing } from "@/data/demo";
import { parseCsv, parseDivision, resolveTeam } from "@/data/fixture-sheet";
import type { PlayerProfile } from "@/data/players";
import type { WeeklyMvpAward } from "@/data/weekly-mvps";
import { weekOf } from "@/lib/team-of-the-week";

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
  displayDate: string;
};

export async function loadRecordedResults(): Promise<SheetResult[]> {
  await connection();
  try {
    const response = await fetch(sheetCsvUrl, { cache: "no-store" });
    if (!response.ok) return [];
    const text = await response.text();
    if (!text.toLowerCase().includes("team 1")) return [];
    return resultsFromSheet(text);
  } catch {
    return [];
  }
}

export function resultsFromSheet(text: string): SheetResult[] {
  const rows = parseCsv(text).filter((row) => row.some((cell) => cell.trim()));
  const headers = (rows[0] ?? []).map((cell) => cell.trim().toLowerCase());
  const divisionCol = headers.findIndex((header) => header.includes("division"));
  const team1ScorersCol = headers.findIndex((header) => header.includes("team 1") && header.includes("scorer"));
  const team1ScoreCol = headers.findIndex((header) => header.includes("team 1") && header.includes("score"));
  const team1Col = headers.findIndex((header, index) => header.includes("team 1") && index !== team1ScorersCol && index !== team1ScoreCol);
  const team2ScorersCol = headers.findIndex((header) => header.includes("team 2") && header.includes("scorer"));
  const team2ScoreCol = headers.findIndex((header) => header.includes("team 2") && header.includes("score"));
  const team2Col = headers.findIndex((header, index) => header.includes("team 2") && index !== team2ScorersCol && index !== team2ScoreCol);
  const mvpCol = headers.findIndex((header) => header.includes("mvp"));
  const timeCol = headers.findIndex((header) => header.includes("timestamp") || header === "time");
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
    const at = parseTimestamp(timeCol >= 0 ? row[timeCol] ?? "" : "");
    results.push({
      id: `form-${index}-${home}-${away}`,
      division,
      home,
      away,
      homeScore,
      awayScore,
      homeScorers: parseScorers(team1ScorersCol >= 0 ? row[team1ScorersCol] ?? "" : ""),
      awayScorers: parseScorers(team2ScorersCol >= 0 ? row[team2ScorersCol] ?? "" : ""),
      mvp: (mvpCol >= 0 ? row[mvpCol] ?? "" : "").trim().replace(/\s+/g, " "),
      at,
      displayDate: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(at),
    });
  });
  return results.sort((a, b) => b.at.getTime() - a.at.getTime());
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

export function playersWithRecordedStats(players: PlayerProfile[], results: SheetResult[]): PlayerProfile[] {
  const goals = new Map<string, number>();
  const mvps = new Map<string, number>();
  for (const result of results) {
    addScorers(players, result.home, result.homeScorers, goals);
    addScorers(players, result.away, result.awayScorers, goals);
    const mvp = mvpPlayer(players, result);
    if (mvp) mvps.set(mvp.id, (mvps.get(mvp.id) ?? 0) + 1);
  }
  return players.map((player) => ({
    ...player,
    goals: player.goals + (goals.get(player.id) ?? 0),
    mvp: player.mvp + (mvps.get(player.id) ?? 0),
  }));
}

export function mvpAwardsFromResults(players: PlayerProfile[], results: SheetResult[]): WeeklyMvpAward[] {
  return results.flatMap((result) => {
    const player = mvpPlayer(players, result);
    if (!player) return [];
    return [{ week: weekOf(result.at).id, playerId: player.id, awards: 1 }];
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
  const names = new Set(teamNamesForLookup([team]).map((name) => name.toLowerCase()));
  const hits = players.filter((player) => names.has(player.team.toLowerCase()) && player.name.trim().split(/\s+/)[0]?.toLowerCase() === first);
  return hits.length === 1 ? hits[0] : null;
}

function formatScorers(scorers: Scorer[]) {
  return scorers.map((scorer) => `${scorer.name} ${scorer.goals}`).join(", ");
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
