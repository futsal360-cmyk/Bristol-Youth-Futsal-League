import { parseCsv } from "@/data/fixture-sheet";
import type { MatchResult } from "@/data/senior-profiles";
import { averagePackingRating, ratedPackingMatches, sideFromSheet, type SeniorSide } from "@/data/senior-teams";
import type { SeniorPlayerName } from "@/data/seniors";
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
};

export function sheetPlayerName(raw: string) {
  return sheetPlayerNames[raw.trim().toLowerCase()] ?? null;
}

export const minimumLeaderboardMatches = 2;

const goalkeepers = new Set<SeniorPlayerName>(["Alfie Ball", "Paul Michael", "Issac Spencer", "Rory Bonner"]);

export type LeaderboardGroup = "outfield" | "goalkeepers";

export function isLeaderboardGoalkeeper(name: SeniorPlayerName) {
  return goalkeepers.has(name);
}

export function isLeaderboardOutfield(name: SeniorPlayerName) {
  return !goalkeepers.has(name);
}

function inGroup(name: SeniorPlayerName, group: LeaderboardGroup) {
  return group === "goalkeepers" ? goalkeepers.has(name) : !goalkeepers.has(name);
}

export type PackingTotals = {
  name: SeniorPlayerName;
  side?: SeniorSide;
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

// One row is one match for Seniors, Development, or Reserves.
// Youth teams are not included. Sheet names that are not on the squad are not included.
export const packingTotals: PackingTotals[] = [
  { name: "Jamie Butcher", matches: 7, time: 5.81, positivePasses: 70, negativePasses: 31, positiveDribbles: 1, negativeDribbles: 4, negativeRuns: 14, unweighted: 98, weighted: 106 },
  { name: "Troy Carruthers", matches: 7, time: 5.95, positivePasses: 161, negativePasses: 35, positiveDribbles: 13, negativeDribbles: 21, negativeRuns: 6, unweighted: 228, weighted: 266.3 },
  { name: "Alfie Ball", matches: 6, time: 7.91, positivePasses: 103, negativePasses: 16, positiveDribbles: 1, negativeDribbles: 0, negativeRuns: 0, unweighted: 100, weighted: 125.3 },
  { name: "Jackson Morman", matches: 6, time: 4.97, positivePasses: 115, negativePasses: 51, positiveDribbles: 2, negativeDribbles: 17, negativeRuns: 6, unweighted: 130, weighted: 150.6 },
  { name: "Luke Money", matches: 6, time: 8.19, positivePasses: 47, negativePasses: 31, positiveDribbles: 14, negativeDribbles: 10, negativeRuns: 1, unweighted: 172, weighted: 213.6 },
  { name: "Mckinley Wood", matches: 5, time: 3.76, positivePasses: 30, negativePasses: 6, positiveDribbles: 4, negativeDribbles: 9, negativeRuns: 9, unweighted: 103, weighted: 131.6 },
  { name: "William Mazele", matches: 5, time: 4.17, positivePasses: 51, negativePasses: 8, positiveDribbles: 16, negativeDribbles: 13, negativeRuns: 12, unweighted: 119, weighted: 141.8 },
  { name: "Paul Michael", matches: 5, time: 6, positivePasses: 77, negativePasses: 3, positiveDribbles: 6, negativeDribbles: 0, negativeRuns: 0, unweighted: 88, weighted: 102.1 },
  { name: "Kylesh Danhawoor", matches: 5, time: 5.55, positivePasses: 50, negativePasses: 13, positiveDribbles: 6, negativeDribbles: 20, negativeRuns: 0, unweighted: 116, weighted: 123.3 },
  { name: "Henrique Zangiacomi", matches: 4, time: 4.61, positivePasses: 112, negativePasses: 20, positiveDribbles: 5, negativeDribbles: 3, negativeRuns: 4, unweighted: 159, weighted: 188.6 },
  { name: "Lewis Watt", matches: 4, time: 3.97, positivePasses: 17, negativePasses: 13, positiveDribbles: 11, negativeDribbles: 21, negativeRuns: 19, unweighted: 56, weighted: 65.2 },
  { name: "Llorenc Peirau", matches: 3, time: 4.3, positivePasses: 62, negativePasses: 26, positiveDribbles: 12, negativeDribbles: 8, negativeRuns: 9, unweighted: 138, weighted: 177 },
  { name: "Issac Spencer", matches: 3, time: 3, positivePasses: 28, negativePasses: 7, positiveDribbles: 2, negativeDribbles: 0, negativeRuns: 0, unweighted: 29, weighted: 34.4 },
  { name: "Thiago Cataldi", matches: 3, time: 2.37, positivePasses: 15, negativePasses: 15, positiveDribbles: 7, negativeDribbles: 4, negativeRuns: 1, unweighted: 101, weighted: 117.5 },
  { name: "Otto Wolff-Donitz", matches: 3, time: 2.99, positivePasses: 72, negativePasses: 38, positiveDribbles: 10, negativeDribbles: 16, negativeRuns: 11, unweighted: 73, weighted: 75.1 },
  { name: "Sam Malcolm", matches: 3, time: 3.85, positivePasses: 48, negativePasses: 10, positiveDribbles: 9, negativeDribbles: 29, negativeRuns: 12, unweighted: 109, weighted: 142.1 },
  { name: "Rudi Phillips", matches: 3, time: 2.71, positivePasses: 16, negativePasses: 14, positiveDribbles: 1, negativeDribbles: 3, negativeRuns: 1, unweighted: 66, weighted: 80.3 },
  { name: "Rory Bonner", matches: 3, time: 4.5, positivePasses: 61, negativePasses: 5, positiveDribbles: 0, negativeDribbles: 2, negativeRuns: 0, unweighted: 58, weighted: 67.3 },
  { name: "Jude O'Brien", matches: 3, time: 2.95, positivePasses: 11, negativePasses: 8, positiveDribbles: 14, negativeDribbles: 6, negativeRuns: 10, unweighted: 77, weighted: 93.5 },
  { name: "Leo Young", matches: 2, time: 1.6, positivePasses: 10, negativePasses: 2, positiveDribbles: 2, negativeDribbles: 5, negativeRuns: 0, unweighted: 39, weighted: 44.7 },
  { name: "Oscar McNally", matches: 2, time: 1.55, positivePasses: 20, negativePasses: 13, positiveDribbles: 2, negativeDribbles: 2, negativeRuns: 11, unweighted: 33, weighted: 35.1 },
  { name: "Ewan Minter", matches: 2, time: 0.98, positivePasses: 13, negativePasses: 2, positiveDribbles: 0, negativeDribbles: 0, negativeRuns: 0, unweighted: 24, weighted: 29 },
  { name: "Odysseas Barroqueiro", matches: 2, time: 2, positivePasses: 23, negativePasses: 10, positiveDribbles: 18, negativeDribbles: 27, negativeRuns: 16, unweighted: 47, weighted: 47.5 },
  { name: "Harry Herbert", matches: 2, time: 1.87, positivePasses: 6, negativePasses: 9, positiveDribbles: 4, negativeDribbles: 11, negativeRuns: 7, unweighted: 26, weighted: 25 },
  { name: "Danial Amiri", matches: 2, time: 2.2, positivePasses: 19, negativePasses: 8, positiveDribbles: 14, negativeDribbles: 19, negativeRuns: 9, unweighted: 53, weighted: 62.8 },
  { name: "Wojciech Poplawski", matches: 1, time: 1.01, positivePasses: 16, negativePasses: 0, positiveDribbles: 3, negativeDribbles: 7, negativeRuns: 1, unweighted: 23, weighted: 29.6 },
  { name: "Liam O'Donghue", matches: 1, time: 0.29, positivePasses: 6, negativePasses: 4, positiveDribbles: 0, negativeDribbles: 2, negativeRuns: 0, unweighted: 8, weighted: 12 },
  { name: "Remy Ricketts", matches: 1, time: 0.48, positivePasses: 0, negativePasses: 1, positiveDribbles: 2, negativeDribbles: 0, negativeRuns: 0, unweighted: 12, weighted: 12.8 },
  { name: "Jono Tyrrell", matches: 1, time: 0.97, positivePasses: 3, negativePasses: 0, positiveDribbles: 1, negativeDribbles: 1, negativeRuns: 5, unweighted: 21, weighted: 32.3 },
  { name: "Dylan Danhawoor", matches: 1, time: 1.29, positivePasses: 21, negativePasses: 12, positiveDribbles: 3, negativeDribbles: 6, negativeRuns: 4, unweighted: 54, weighted: 67.7 },
  { name: "Erfan Abbasi", matches: 1, time: 0.59, positivePasses: 2, negativePasses: 6, positiveDribbles: 0, negativeDribbles: 0, negativeRuns: 4, unweighted: 5, weighted: 1.9 },
];

export type BalanceRow = {
  name: SeniorPlayerName;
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
  name: SeniorPlayerName;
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
  name: SeniorPlayerName;
  matches: number;
  gap: number;
};

export function consistencyLeaderboard(matches: PackingMatch[], side: SeniorSide, group: LeaderboardGroup = "outfield") {
  const names = [...new Set(matches.filter((match) => match.side === side).map((match) => match.name))];
  return names
    .flatMap((name) => {
      if (!inGroup(name, group)) return [];
      const ratings = ratedPackingMatches(name, side, matches).flatMap((match) => (match.rating == null ? [] : [match.rating]));
      if (ratings.length < minimumLeaderboardMatches) return [];
      const gap = Math.round((Math.max(...ratings) - Math.min(...ratings)) * 10) / 10;
      return [{ name, matches: ratings.length, gap }];
    })
    .sort((left, right) => left.gap - right.gap || right.matches - left.matches || left.name.localeCompare(right.name, "en"));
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
  name: SeniorPlayerName;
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
  name: SeniorPlayerName;
  side?: SeniorSide;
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
};

// One adult match. Positive is passes, dribbles, receiving, and ball winning.
// Negative is negative passes, dribbles, runs, and tackles. Time is in 20-minute halves.
export const packingMatches: PackingMatch[] = [
  { name: "Mckinley Wood", date: "2026-01-25", time: 1.07, positive: 31.0, negative: 9.0 },
  { name: "Wojciech Poplawski", date: "2026-01-25", time: 1.01, positive: 34.0, negative: 11.0 },
  { name: "Alfie Ball", date: "2026-01-25", time: 2.0, positive: 37.0, negative: 3.0 },
  { name: "Jamie Butcher", date: "2026-01-25", time: 1.07, positive: 30.0, negative: 9.0 },
  { name: "Jackson Morman", date: "2026-01-25", time: 1.23, positive: 52.0, negative: 18.0 },
  { name: "Troy Carruthers", date: "2026-01-25", time: 1.07, positive: 71.0, negative: 9.0 },
  { name: "Leo Young", date: "2026-01-25", time: 1.11, positive: 32.0, negative: 7.0 },
  { name: "William Mazele", date: "2026-04-26", time: 0.68, positive: 33.0, negative: 13.0 },
  { name: "Llorenc Peirau", date: "2026-04-26", time: 1.13, positive: 56.0, negative: 17.0 },
  { name: "Luke Money", date: "2026-04-26", time: 1.0, positive: 42.0, negative: 6.0 },
  { name: "Henrique Zangiacomi", date: "2026-04-26", time: 1.21, positive: 63.0, negative: 9.0 },
  { name: "Issac Spencer", date: "2026-04-26", time: 1.0, positive: 7.0, negative: 0.0 },
  { name: "Lewis Watt", date: "2026-04-26", time: 0.97, positive: 30.0, negative: 13.0 },
  { name: "Thiago Cataldi", date: "2026-04-26", time: 0.62, positive: 29.0, negative: 5.0 },
  { name: "Liam O'Donghue", date: "2026-04-26", time: 0.29, positive: 14.0, negative: 6.0 },
  { name: "Otto Wolff-Donitz", date: "2026-04-26", time: 0.96, positive: 45.0, negative: 36.0 },
  { name: "Remy Ricketts", date: "2026-04-26", time: 0.48, positive: 14.0, negative: 2.0 },
  { name: "Paul Michael", date: "2026-04-26", time: 1.0, positive: 8.0, negative: 0.0 },
  { name: "Sam Malcolm", date: "2025-09-28", time: 1.36, positive: 50.0, negative: 23.0 },
  { name: "Luke Money", date: "2025-09-28", time: 1.46, positive: 34.0, negative: 14.0 },
  { name: "Kylesh Danhawoor", date: "2025-09-28", time: 1.1, positive: 26.0, negative: 6.0 },
  { name: "Jamie Butcher", date: "2025-09-28", time: 0.76, positive: 12.0, negative: 4.0 },
  { name: "Troy Carruthers", date: "2025-09-28", time: 0.73, positive: 25.0, negative: 12.0 },
  { name: "William Mazele", date: "2025-09-28", time: 0.79, positive: 38.0, negative: 6.0 },
  { name: "William Mazele", date: "2026-03-29", time: 0.83, positive: 32.0, negative: 6.0 },
  { name: "Luke Money", date: "2026-03-29", time: 1.59, positive: 34.0, negative: 6.0 },
  { name: "Henrique Zangiacomi", date: "2026-03-29", time: 1.61, positive: 46.0, negative: 10.0 },
  { name: "Alfie Ball", date: "2026-03-29", time: 1.91, positive: 15.0, negative: 7.0 },
  { name: "Lewis Watt", date: "2026-03-29", time: 1.22, positive: 17.0, negative: 7.0 },
  { name: "Kylesh Danhawoor", date: "2026-03-29", time: 0.68, positive: 9.0, negative: 2.0 },
  { name: "Oscar McNally", date: "2025-12-07", time: 0.74, positive: 31.0, negative: 15.0 },
  { name: "Thiago Cataldi", date: "2025-12-08", time: 0.82, positive: 50.0, negative: 7.0 },
  { name: "Lewis Watt", date: "2025-12-09", time: 0.89, positive: 35.0, negative: 24.0 },
  { name: "Jamie Butcher", date: "2025-12-10", time: 0.54, positive: 9.0, negative: 7.0 },
  { name: "Troy Carruthers", date: "2025-12-10", time: 0.9, positive: 38.0, negative: 16.0 },
  { name: "Jono Tyrrell", date: "2025-12-10", time: 0.97, positive: 29.0, negative: 8.0 },
  { name: "Rudi Phillips", date: "2025-12-10", time: 0.97, positive: 24.0, negative: 5.0 },
  { name: "Alfie Ball", date: "2025-12-10", time: 1.0, positive: 20.0, negative: 5.0 },
  { name: "Otto Wolff-Donitz", date: "2025-12-10", time: 1.0, positive: 49.0, negative: 23.0 },
  { name: "Leo Young", date: "2025-12-10", time: 0.49, positive: 16.0, negative: 2.0 },
  { name: "Jackson Morman", date: "2025-12-10", time: 0.57, positive: 16.0, negative: 20.0 },
  { name: "Mckinley Wood", date: "2025-12-10", time: 0.42, positive: 11.0, negative: 2.0 },
  { name: "Issac Spencer", date: "2025-12-10", time: 1.0, positive: 21.0, negative: 7.0 },
  { name: "Troy Carruthers", date: "2025-11-02", time: 0.71, positive: 35.0, negative: 13.0 },
  { name: "Thiago Cataldi", date: "2025-11-02", time: 0.93, positive: 43.0, negative: 9.0 },
  { name: "Oscar McNally", date: "2025-11-02", time: 0.81, positive: 30.0, negative: 13.0 },
  { name: "Jamie Butcher", date: "2025-11-02", time: 0.85, positive: 20.0, negative: 6.0 },
  { name: "Otto Wolff-Donitz", date: "2025-11-02", time: 1.03, positive: 57.0, negative: 19.0 },
  { name: "Rudi Phillips", date: "2025-11-02", time: 0.67, positive: 34.0, negative: 8.0 },
  { name: "William Mazele", date: "2025-11-02", time: 0.99, positive: 40.0, negative: 9.0 },
  { name: "Jackson Morman", date: "2025-11-02", time: 0.67, positive: 31.0, negative: 4.0 },
  { name: "Mckinley Wood", date: "2025-11-02", time: 0.73, positive: 46.0, negative: 1.0 },
  { name: "Issac Spencer", date: "2025-11-02", time: 1.0, positive: 8.0, negative: 0.0 },
  { name: "Alfie Ball", date: "2025-11-02", time: 1.0, positive: 13.0, negative: 0.0 },
  { name: "Luke Money", date: "2026-03-08", time: 1.46, positive: 16.0, negative: 4.0 },
  { name: "Llorenc Peirau", date: "2026-03-08", time: 1.86, positive: 38.0, negative: 19.0 },
  { name: "Paul Michael", date: "2026-03-08", time: 2.0, positive: 26.0, negative: 0.0 },
  { name: "Ewan Minter", date: "2026-03-08", time: 0.62, positive: 10.0, negative: 0.0 },
  { name: "Kylesh Danhawoor", date: "2026-03-08", time: 0.83, positive: 2.0, negative: 3.0 },
  { name: "Llorenc Peirau", date: "2026-03-01", time: 1.31, positive: 89.0, negative: 9.0 },
  { name: "Sam Malcolm", date: "2026-03-01", time: 1.26, positive: 57.0, negative: 21.0 },
  { name: "Luke Money", date: "2026-03-01", time: 1.57, positive: 53.0, negative: 8.0 },
  { name: "Alfie Ball", date: "2026-03-01", time: 1.0, positive: 23.0, negative: 0.0 },
  { name: "Rudi Phillips", date: "2026-03-01", time: 1.07, positive: 27.0, negative: 6.0 },
  { name: "Henrique Zangiacomi", date: "2026-03-01", time: 0.58, positive: 32.0, negative: 4.0 },
  { name: "Mckinley Wood", date: "2026-03-01", time: 0.87, positive: 29.0, negative: 15.0 },
  { name: "Paul Michael", date: "2026-03-01", time: 1.0, positive: 35.0, negative: 0.0 },
  { name: "Ewan Minter", date: "2026-03-01", time: 0.36, positive: 16.0, negative: 2.0 },
  { name: "Luke Money", date: "2026-02-22", time: 1.11, positive: 42.0, negative: 11.0 },
  { name: "Henrique Zangiacomi", date: "2026-02-22", time: 1.21, positive: 50.0, negative: 9.0 },
  { name: "Sam Malcolm", date: "2026-02-22", time: 1.23, positive: 54.0, negative: 8.0 },
  { name: "William Mazele", date: "2026-02-22", time: 0.88, positive: 16.0, negative: 6.0 },
  { name: "Mckinley Wood", date: "2026-02-22", time: 0.67, positive: 19.0, negative: 6.0 },
  { name: "Lewis Watt", date: "2026-02-22", time: 0.89, positive: 32.0, negative: 14.0 },
  { name: "Alfie Ball", date: "2026-02-22", time: 1.0, positive: 8.0, negative: 1.0 },
  { name: "Paul Michael", date: "2026-02-22", time: 1.0, positive: 6.0, negative: 1.0 },
  { name: "Odysseas Barroqueiro", date: "2026-09-20", time: 0.81, positive: 26.0, negative: 12.0 },
  { name: "Rory Bonner", date: "2026-09-20", time: 1.7, positive: 14.0, negative: 2.0 },
  { name: "Harry Herbert", date: "2026-09-20", time: 1.02, positive: 39.0, negative: 23.0 },
  { name: "Jamie Butcher", date: "2026-09-20", time: 1.21, positive: 40.0, negative: 14.0 },
  { name: "Jackson Morman", date: "2026-09-20", time: 0.78, positive: 35.0, negative: 21.0 },
  { name: "Troy Carruthers", date: "2026-09-20", time: 0.83, positive: 35.0, negative: 5.0 },
  { name: "Danial Amiri", date: "2026-09-20", time: 1.15, positive: 58.0, negative: 14.0 },
  { name: "Jude O'Brien", date: "2026-09-20", time: 1.13, positive: 35.0, negative: 6.0 },
  { name: "Jamie Butcher", date: "2026-10-04", time: 0.64, positive: 18.0, negative: 11.0 },
  { name: "Kylesh Danhawoor", date: "2026-10-04", time: 1.53, positive: 47.0, negative: 16.0 },
  { name: "Jude O'Brien", date: "2026-10-04", time: 1.1, positive: 25.0, negative: 19.0 },
  { name: "Jackson Morman", date: "2026-10-04", time: 0.96, positive: 33.0, negative: 8.0 },
  { name: "Troy Carruthers", date: "2026-10-04", time: 0.76, positive: 21.0, negative: 11.0 },
  { name: "Harry Herbert", date: "2026-10-04", time: 0.85, positive: 23.0, negative: 13.0 },
  { name: "Danial Amiri", date: "2026-10-04", time: 1.05, positive: 41.0, negative: 32.0 },
  { name: "Rory Bonner", date: "2026-10-04", time: 1.0, positive: 3.0, negative: 2.0 },
  { name: "Paul Michael", date: "2026-10-04", time: 1.0, positive: 16.0, negative: 2.0 },
  { name: "Rory Bonner", date: "2026-09-27", time: 1.8, positive: 49.0, negative: 4.0 },
  { name: "Kylesh Danhawoor", date: "2026-09-27", time: 1.41, positive: 71.0, negative: 12.0 },
  { name: "Dylan Danhawoor", date: "2026-09-27", time: 1.29, positive: 81.0, negative: 27.0 },
  { name: "Odysseas Barroqueiro", date: "2026-09-27", time: 1.19, positive: 77.0, negative: 44.0 },
  { name: "Jamie Butcher", date: "2026-09-27", time: 0.74, positive: 29.0, negative: 9.0 },
  { name: "Jackson Morman", date: "2026-09-27", time: 0.76, positive: 44.0, negative: 10.0 },
  { name: "Erfan Abbasi", date: "2026-09-27", time: 0.59, positive: 20.0, negative: 15.0 },
  { name: "Jude O'Brien", date: "2026-09-27", time: 0.72, positive: 48.0, negative: 6.0 },
  { name: "Troy Carruthers", date: "2026-09-27", time: 0.95, positive: 83.0, negative: 14.0 },
];

export type ImprovementRow = {
  name: SeniorPlayerName;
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
  const byName = new Map<SeniorPlayerName, PackingMatch[]>();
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
  name: SeniorPlayerName;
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
    const name = sheetPlayerNames[(row[playerCol] ?? "").trim().toLowerCase()];
    const date = isoDate(row[dateCol] ?? "");
    if (!name || !date) continue;
    const opponent = opponentCol >= 0 ? (row[opponentCol] ?? "").trim() : "";
    const side = sideFromSheet(row[teamCol] ?? "", leagueCol >= 0 ? (row[leagueCol] ?? "") : "", name, date, opponent);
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
  const saved = { totals: packingTotals, matches: packingMatches, recentMatches: packingMatches, fresh: false };
  try {
    const response = await fetch(packingSheetUrl, { cache: "no-store" });
    if (!response.ok) return saved;
    const parsed = packingFromSheet(await response.text());
    if (!parsed) return saved;
    return { ...parsed, recentMatches: parsed.matches, fresh: true };
  } catch {
    return saved;
  }
}
