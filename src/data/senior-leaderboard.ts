import { parseCsv } from "@/data/fixture-sheet";
import type { MatchResult } from "@/data/senior-profiles";
import { averagePackingRating, isSeniorGoalkeeper, ratedPackingMatches, sideFromSheet, type SeniorSide } from "@/data/senior-teams";
import { seniorPlayers, type SeniorPlayerName } from "@/data/seniors";
import { connection } from "next/server";

// The final workbook tab. Teams, fixtures, dates, and the action counts all come from here.
const packingSheetUrl =
  "https://docs.google.com/spreadsheets/d/1ioiv1DFhOgZFb3gtYdk8CjHa_jObkJaomXTV1kg6cuw/gviz/tq?tqx=out:csv&sheet=csv%20output";

const sheetPlayerNames: Record<string, SeniorPlayerName> = {
  jamie: "Jamie Butcher",
  troy: "Troy Carruthers",
  alfie: "Alfie Ball",
  jackson: "Jackson Morman",
  luke: "Luke Money",
  mckinley: "Mckinley Wood",
  william: "William Mazele",
  will: "William Mazele",
  paul: "Paul Michael",
  ky: "Kylesh Danhawoor",
  kylesh: "Kylesh Danhawoor",
  henrique: "Henrique Zangiacomi",
  lewis: "Lewis Watt",
  llorenc: "Llorenc Peirau",
  isaac: "Issac Spencer",
  thiago: "Thiago Cataldi",
  otto: "Otto Wolff-Donitz",
  "sam m": "Sam Malcolm",
  rudi: "Rudi Phillips",
  rory: "Rory Bonner",
  jude: "Jude O'Brien",
  leo: "Leo Young",
  oscar: "Oscar McNally",
  ewan: "Ewan Minter",
  ode: "Odysseas Barroqueiro",
  "harry h": "Harry Herbert",
  danial: "Danial Amiri",
  wojcech: "Wojciech Poplawski",
  liam: "Liam O'Donghue",
  remy: "Remy Ricketts",
  jono: "Jono Tyrrell",
  dylan: "Dylan Danhawoor",
  erfan: "Erfan Abbasi",
  pablo: "Pablo Benitez Dorado",
  kevin: "Kevin Arulson Rose Prakash",
  lucas: "Lucas Saviano Rodriguez",
  rauri: "Rauri O'Brien",
};

export function sheetPlayerName(raw: string): string | null {
  const key = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (!key) return null;
  const alias = sheetPlayerNames[key];
  if (alias) return alias;
  const full = seniorPlayers.find((player) => player.toLowerCase() === key);
  if (full) return full;
  const first = seniorPlayers.filter((player) => player.split(" ")[0]?.toLowerCase() === key);
  if (first.length === 1) return first[0];
  return key.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

export const minimumLeaderboardMatches = 2;

export type LeaderboardGroup = "outfield" | "goalkeepers";

export function isLeaderboardGoalkeeper(name: string) {
  return isSeniorGoalkeeper(name);
}

export function isLeaderboardOutfield(name: string) {
  return !isSeniorGoalkeeper(name);
}

function inGroup(name: string, group: LeaderboardGroup) {
  return group === "goalkeepers" ? isLeaderboardGoalkeeper(name) : isLeaderboardOutfield(name);
}

export type PackingTotals = {
  name: string;
  side?: string;
  matches: number;
  // Court time in halves. Each half counts as 1, which is the sheet's per-20-minute unit.
  time: number;
  positivePasses: number;
  negativePasses: number;
  positiveDribbles: number;
  negativeDribbles: number;
  negativeRuns: number;
  // Kept per side so a comparison can ignore games played for another team.
  positiveReceiving?: number;
  positiveInvolvement?: number;
  negativeTackles?: number;
  shots?: number;
  // Net packing: positive actions minus negative actions. Weighted uses the sheet's W columns.
  unweighted: number;
  weighted: number;
};

export type BalanceRow = {
  name: string;
  matches: number;
  positive: number;
  negative: number;
  balance: number;
};

function byBalance(left: BalanceRow, right: BalanceRow) {
  return right.balance - left.balance || left.negative - right.negative || right.positive - left.positive || left.name.localeCompare(right.name, "en");
}

function perTwenty(count: number, time: number) {
  return count / time;
}

function balanceRows(
  totals: PackingTotals[],
  group: LeaderboardGroup,
  positive: (row: PackingTotals) => number,
  negative: (row: PackingTotals) => number,
) {
  return totals
    .filter((row) => row.matches >= minimumLeaderboardMatches && row.time > 0 && inGroup(row.name, group))
    .map((row) => {
      const plus = perTwenty(positive(row), row.time);
      const minus = perTwenty(negative(row), row.time);
      return { name: row.name, matches: row.matches, positive: plus, negative: minus, balance: plus - minus };
    })
    .sort(byBalance);
}

export type RatingRow = {
  name: string;
  matches: number;
  average: number;
};

export function averageRatingLeaderboard(matches: PackingMatch[], side: SeniorSide, group: LeaderboardGroup = "outfield") {
  const names = [...new Set(matches.filter((match) => match.side === side).map((match) => match.name))];
  return names
    .flatMap((name) => {
      if (!inGroup(name, group)) return [];
      const played = matches.filter((match) => match.name === name && match.side === side);
      if (played.length < minimumLeaderboardMatches) return [];
      const average = averagePackingRating(name, side, matches);
      if (average == null) return [];
      return [{ name, matches: played.length, average }];
    })
    .sort((left, right) => right.average - left.average || right.matches - left.matches || left.name.localeCompare(right.name, "en"));
}

export type ConsistencyRow = {
  name: string;
  matches: number;
  gap: number;
};

export const minimumConsistencyMatches = 4;

// Sample standard deviation. A smaller spread is a steadier player, so the sort is ascending.
function sampleDeviation(values: number[]) {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

export function consistencyLeaderboard(matches: PackingMatch[], side: SeniorSide, group: LeaderboardGroup = "outfield") {
  const names = [...new Set(matches.filter((match) => match.side === side).map((match) => match.name))];
  return names
    .flatMap((name) => {
      if (!inGroup(name, group)) return [];
      const ratings = ratedPackingMatches(name, side, matches).flatMap((match) => (match.rating == null ? [] : [match.rating]));
      if (ratings.length < minimumConsistencyMatches) return [];
      const gap = Math.round(sampleDeviation(ratings) * 100) / 100;
      return [{ name, matches: ratings.length, gap }];
    })
    .sort((left, right) => left.gap - right.gap || left.name.localeCompare(right.name, "en"));
}

export function passingLeaderboard(totals: PackingTotals[], group: LeaderboardGroup = "outfield") {
  return balanceRows(
    totals,
    group,
    (row) => row.positivePasses,
    (row) => row.negativePasses,
  );
}

export function dribblingLeaderboard(totals: PackingTotals[], group: LeaderboardGroup = "outfield") {
  return balanceRows(
    totals,
    group,
    (row) => row.positiveDribbles,
    (row) => row.negativeDribbles,
  );
}

export type NegativeRow = {
  name: string;
  matches: number;
  negativePasses: number;
  negativeDribbles: number;
  negativeRuns: number;
  total: number;
};

export function fewestNegativesLeaderboard(totals: PackingTotals[], group: LeaderboardGroup = "outfield") {
  return totals
    .filter((row) => row.matches >= minimumLeaderboardMatches && row.time > 0 && inGroup(row.name, group))
    .map((row) => ({
      name: row.name,
      matches: row.matches,
      negativePasses: perTwenty(row.negativePasses, row.time),
      negativeDribbles: perTwenty(row.negativeDribbles, row.time),
      negativeRuns: perTwenty(row.negativeRuns, row.time),
      total: perTwenty(row.negativePasses + row.negativeDribbles + row.negativeRuns, row.time),
    }))
    .sort((left, right) => left.total - right.total || left.negativePasses - right.negativePasses || left.name.localeCompare(right.name, "en"));
}

export type PackingMatch = {
  name: string;
  side?: string;
  date: string;
  opponent?: string;
  result?: MatchResult;
  score?: string;
  order?: number;
  time: number;
  positive: number;
  negative: number;
  positivePasses?: number;
  negativePasses?: number;
  positiveDribbles?: number;
  negativeDribbles?: number;
  positiveReceiving?: number;
  positiveInvolvement?: number;
  negativeTackles?: number;
  negativeRuns?: number;
  shots?: number;
  // Competition code from the csv output league column, such as T2S.
  league?: string;
  // Weighted net for this match: the sheet's W columns, positive minus negative.
  weighted?: number;
};

export type ImprovementRow = {
  name: string;
  recent: number;
  earlier: number;
  improvement: number;
};

function windowRate(matches: PackingMatch[]) {
  const time = matches.reduce((sum, match) => sum + match.time, 0);
  if (time <= 0) return null;
  const net = matches.reduce((sum, match) => sum + match.positive - match.negative, 0);
  return net / time;
}

export function mostImprovedLeaderboard(matches: PackingMatch[], group: LeaderboardGroup = "outfield") {
  const byName = new Map<string, PackingMatch[]>();
  for (const match of matches) {
    const rows = byName.get(match.name) ?? [];
    rows.push(match);
    byName.set(match.name, rows);
  }
  const ranked: ImprovementRow[] = [];
  for (const [name, matches] of byName) {
    if (!inGroup(name, group) || matches.length < 6) continue;
    const ordered = [...matches].sort((left, right) => right.date.localeCompare(left.date));
    const recent = windowRate(ordered.slice(0, 3));
    const earlier = windowRate(ordered.slice(3, 6));
    if (recent === null || earlier === null) continue;
    ranked.push({ name, recent, earlier, improvement: recent - earlier });
  }
  return ranked.sort((left, right) => right.improvement - left.improvement || right.recent - left.recent || left.name.localeCompare(right.name, "en"));
}

export type TechniciaRow = {
  name: string;
  weighted: number;
  unweighted: number;
  quality: number;
};

export function techniciaLeaderboard(totals: PackingTotals[], group: LeaderboardGroup = "outfield") {
  return totals
    .filter((row) => row.matches >= minimumLeaderboardMatches && row.time > 0 && inGroup(row.name, group))
    .map((row) => ({
      name: row.name,
      weighted: perTwenty(row.weighted, row.time),
      unweighted: perTwenty(row.unweighted, row.time),
      quality: perTwenty(row.weighted - row.unweighted, row.time),
    }))
    .sort((left, right) => right.quality - left.quality || right.weighted - left.weighted || left.name.localeCompare(right.name, "en"));
}

function sheetResult(value: string): MatchResult | undefined {
  const text = value.trim().toUpperCase();
  if (text === "W" || text === "WIN") return "W";
  if (text === "D" || text === "DRAW") return "D";
  if (text === "L" || text === "LOSS") return "L";
  return undefined;
}

function sheetScore(scored: string, conceded: string) {
  if (scored.trim() === "" || conceded.trim() === "") return undefined;
  const home = Number(scored);
  const away = Number(conceded);
  if (!Number.isFinite(home) || !Number.isFinite(away)) return undefined;
  return `${home}–${away}`;
}

function sheetNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isoDate(value: string) {
  const match = value.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!match) return "";
  return `${match[1]}-${match[2].padStart(2, "0")}-${match[3].padStart(2, "0")}`;
}

export function packingFromSheet(text: string): { totals: PackingTotals[]; matches: PackingMatch[] } | null {
  const rows = parseCsv(text);
  if (rows.length < 2) return null;
  const header = rows[0].map((cell) => cell.trim().toLowerCase());
  const column = (name: string) => header.indexOf(name);
  const teamCol = column("team");
  const leagueCol = column("league");
  const dateCol = column("date");
  const playerCol = column("player");
  const timeCol = column("time");
  const statCols = ["pp", "pd", "pr", "pi", "np", "nd", "nr", "nt"].map(column);
  const weightedCols = ["ppw", "pdw", "prw", "piw", "npw", "ndw", "nrw", "ntw"].map(column);
  const shotCol = column("shot");
  const opponentCol = column("opponent");
  const resultCol = column("result");
  const scoredCol = column("scored");
  const concededCol = column("conceded");
  if ([teamCol, dateCol, playerCol, timeCol, ...statCols, ...weightedCols].some((index) => index < 0)) return null;

  const byName = new Map<string, PackingTotals>();
  const matches: PackingMatch[] = [];
  for (const row of rows.slice(1)) {
    const name = sheetPlayerName(row[playerCol] ?? "");
    const date = isoDate(row[dateCol] ?? "");
    if (!name || !date) continue;
    const opponent = opponentCol >= 0 ? (row[opponentCol] ?? "").trim() : "";
    const league = leagueCol >= 0 ? (row[leagueCol] ?? "").trim() : "";
    const side = sideFromSheet(row[teamCol] ?? "", league, name, date, opponent);
    if (!side) continue;
    const [pp, pd, pr, pi, np, nd, nr, nt] = statCols.map((index) => sheetNumber(row[index] ?? ""));
    const [ppW, pdW, prW, piW, npW, ndW, nrW, ntW] = weightedCols.map((index) => sheetNumber(row[index] ?? ""));
    const shots = shotCol >= 0 ? sheetNumber(row[shotCol] ?? "") : 0;
    const result = resultCol >= 0 ? sheetResult(row[resultCol] ?? "") : undefined;
    const score = scoredCol >= 0 && concededCol >= 0 ? sheetScore(row[scoredCol] ?? "", row[concededCol] ?? "") : undefined;
    const time = sheetNumber(row[timeCol] ?? "");
    matches.push({
      name,
      side,
      date,
      opponent,
      result,
      score,
      time,
      positive: pp + pd + pr + pi,
      negative: np + nd + nr + nt,
      positivePasses: pp,
      negativePasses: np,
      positiveDribbles: pd,
      negativeDribbles: nd,
      positiveReceiving: pr,
      positiveInvolvement: pi,
      negativeTackles: nt,
      negativeRuns: nr,
      shots,
      league: league || undefined,
      weighted: ppW + pdW + prW + piW - (npW + ndW + nrW + ntW),
    });
    const key = `${side}\u0000${name}`;
    const current = byName.get(key) ?? {
      name,
      side,
      matches: 0,
      time: 0,
      positivePasses: 0,
      negativePasses: 0,
      positiveDribbles: 0,
      negativeDribbles: 0,
      negativeRuns: 0,
      positiveReceiving: 0,
      positiveInvolvement: 0,
      negativeTackles: 0,
      shots: 0,
      unweighted: 0,
      weighted: 0,
    };
    current.matches += 1;
    current.time += time;
    current.positivePasses += pp;
    current.negativePasses += np;
    current.positiveDribbles += pd;
    current.negativeDribbles += nd;
    current.negativeRuns += nr;
    current.positiveReceiving = (current.positiveReceiving ?? 0) + pr;
    current.positiveInvolvement = (current.positiveInvolvement ?? 0) + pi;
    current.negativeTackles = (current.negativeTackles ?? 0) + nt;
    current.shots = (current.shots ?? 0) + shots;
    current.unweighted += pp + pd + pr + pi - (np + nd + nr + nt);
    current.weighted += ppW + pdW + prW + piW - (npW + ndW + nrW + ntW);
    byName.set(key, current);
  }
  if (matches.length === 0) return null;
  return { totals: [...byName.values()], matches };
}

export async function loadPackingRecords(): Promise<{
  totals: PackingTotals[];
  matches: PackingMatch[];
  recentMatches: PackingMatch[];
  fresh: boolean;
}> {
  await connection();
  const empty = { totals: [], matches: [], recentMatches: [], fresh: false };
  try {
    const response = await fetch(packingSheetUrl, { cache: "no-store" });
    if (!response.ok) return empty;
    const parsed = packingFromSheet(await response.text());
    if (!parsed) return empty;
    return { ...parsed, recentMatches: parsed.matches, fresh: true };
  } catch {
    return empty;
  }
}
