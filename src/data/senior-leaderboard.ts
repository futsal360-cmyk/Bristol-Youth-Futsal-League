import type { SeniorPlayerName } from "@/data/seniors";

export const minimumLeaderboardMatches = 3;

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
  matches: number;
  // Court time in halves. Each half counts as 1, which is the sheet's per-20-minute unit.
  time: number;
  positivePasses: number;
  negativePasses: number;
  positiveDribbles: number;
  negativeDribbles: number;
  negativeRuns: number;
};

// Adult matches from the event sheet (T2S, T3S, T3.2). One row is one match.
// Youth leagues are not included. Sheet names that are not on the squad are not included.
export const packingTotals: PackingTotals[] = [
  { name: "Jamie Butcher", matches: 7, time: 5.81, positivePasses: 70, negativePasses: 31, positiveDribbles: 1, negativeDribbles: 4, negativeRuns: 14 },
  { name: "Troy Carruthers", matches: 7, time: 5.95, positivePasses: 161, negativePasses: 35, positiveDribbles: 13, negativeDribbles: 21, negativeRuns: 6 },
  { name: "Alfie Ball", matches: 6, time: 7.91, positivePasses: 103, negativePasses: 16, positiveDribbles: 1, negativeDribbles: 0, negativeRuns: 0 },
  { name: "Jackson Morman", matches: 6, time: 4.97, positivePasses: 115, negativePasses: 51, positiveDribbles: 2, negativeDribbles: 17, negativeRuns: 6 },
  { name: "Luke Money", matches: 6, time: 8.19, positivePasses: 47, negativePasses: 31, positiveDribbles: 14, negativeDribbles: 10, negativeRuns: 1 },
  { name: "Mckinley Wood", matches: 5, time: 3.76, positivePasses: 30, negativePasses: 6, positiveDribbles: 4, negativeDribbles: 9, negativeRuns: 9 },
  { name: "William Mazele", matches: 5, time: 4.17, positivePasses: 51, negativePasses: 8, positiveDribbles: 16, negativeDribbles: 13, negativeRuns: 12 },
  { name: "Paul Michael", matches: 5, time: 6, positivePasses: 77, negativePasses: 3, positiveDribbles: 6, negativeDribbles: 0, negativeRuns: 0 },
  { name: "Kylesh Danhawoor", matches: 5, time: 5.55, positivePasses: 50, negativePasses: 13, positiveDribbles: 6, negativeDribbles: 20, negativeRuns: 0 },
  { name: "Henrique Zangiacomi", matches: 4, time: 4.61, positivePasses: 112, negativePasses: 20, positiveDribbles: 5, negativeDribbles: 3, negativeRuns: 4 },
  { name: "Lewis Watt", matches: 4, time: 3.97, positivePasses: 17, negativePasses: 13, positiveDribbles: 11, negativeDribbles: 21, negativeRuns: 19 },
  { name: "Llorenc Peirau", matches: 3, time: 4.3, positivePasses: 62, negativePasses: 26, positiveDribbles: 12, negativeDribbles: 8, negativeRuns: 9 },
  { name: "Issac Spencer", matches: 3, time: 3, positivePasses: 28, negativePasses: 7, positiveDribbles: 2, negativeDribbles: 0, negativeRuns: 0 },
  { name: "Thiago Cataldi", matches: 3, time: 2.37, positivePasses: 15, negativePasses: 15, positiveDribbles: 7, negativeDribbles: 4, negativeRuns: 1 },
  { name: "Otto Wolff-Donitz", matches: 3, time: 2.99, positivePasses: 72, negativePasses: 38, positiveDribbles: 10, negativeDribbles: 16, negativeRuns: 11 },
  { name: "Sam Malcolm", matches: 3, time: 3.85, positivePasses: 48, negativePasses: 10, positiveDribbles: 9, negativeDribbles: 29, negativeRuns: 12 },
  { name: "Rudi Phillips", matches: 3, time: 2.71, positivePasses: 16, negativePasses: 14, positiveDribbles: 1, negativeDribbles: 3, negativeRuns: 1 },
  { name: "Rory Bonner", matches: 3, time: 4.5, positivePasses: 61, negativePasses: 5, positiveDribbles: 0, negativeDribbles: 2, negativeRuns: 0 },
  { name: "Jude O'Brien", matches: 3, time: 2.95, positivePasses: 11, negativePasses: 8, positiveDribbles: 14, negativeDribbles: 6, negativeRuns: 10 },
  { name: "Leo Young", matches: 2, time: 1.6, positivePasses: 10, negativePasses: 2, positiveDribbles: 2, negativeDribbles: 5, negativeRuns: 0 },
  { name: "Oscar McNally", matches: 2, time: 1.55, positivePasses: 20, negativePasses: 13, positiveDribbles: 2, negativeDribbles: 2, negativeRuns: 11 },
  { name: "Ewan Minter", matches: 2, time: 0.98, positivePasses: 13, negativePasses: 2, positiveDribbles: 0, negativeDribbles: 0, negativeRuns: 0 },
  { name: "Odysseas Barroqueiro", matches: 2, time: 2, positivePasses: 23, negativePasses: 10, positiveDribbles: 18, negativeDribbles: 27, negativeRuns: 16 },
  { name: "Harry Herbert", matches: 2, time: 1.87, positivePasses: 6, negativePasses: 9, positiveDribbles: 4, negativeDribbles: 11, negativeRuns: 7 },
  { name: "Danial Amiri", matches: 2, time: 2.2, positivePasses: 19, negativePasses: 8, positiveDribbles: 14, negativeDribbles: 19, negativeRuns: 9 },
  { name: "Wojciech Poplawski", matches: 1, time: 1.01, positivePasses: 16, negativePasses: 0, positiveDribbles: 3, negativeDribbles: 7, negativeRuns: 1 },
  { name: "Liam O'Donghue", matches: 1, time: 0.29, positivePasses: 6, negativePasses: 4, positiveDribbles: 0, negativeDribbles: 2, negativeRuns: 0 },
  { name: "Remy Ricketts", matches: 1, time: 0.48, positivePasses: 0, negativePasses: 1, positiveDribbles: 2, negativeDribbles: 0, negativeRuns: 0 },
  { name: "Jono Tyrrell", matches: 1, time: 0.97, positivePasses: 3, negativePasses: 0, positiveDribbles: 1, negativeDribbles: 1, negativeRuns: 5 },
  { name: "Dylan Danhawoor", matches: 1, time: 1.29, positivePasses: 21, negativePasses: 12, positiveDribbles: 3, negativeDribbles: 6, negativeRuns: 4 },
  { name: "Erfan Abbasi", matches: 1, time: 0.59, positivePasses: 2, negativePasses: 6, positiveDribbles: 0, negativeDribbles: 0, negativeRuns: 4 },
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
  group: LeaderboardGroup,
  positive: (row: PackingTotals) => number,
  negative: (row: PackingTotals) => number,
) {
  return packingTotals
    .filter((row) => row.matches >= minimumLeaderboardMatches && row.time > 0 && inGroup(row.name, group))
    .map((row) => {
      const plus = perTwenty(positive(row), row.time);
      const minus = perTwenty(negative(row), row.time);
      return { name: row.name, matches: row.matches, positive: plus, negative: minus, balance: plus - minus };
    })
    .sort(byBalance);
}

export function passingLeaderboard(group: LeaderboardGroup = "outfield") {
  return balanceRows(
    group,
    (row) => row.positivePasses,
    (row) => row.negativePasses,
  );
}

export function dribblingLeaderboard(group: LeaderboardGroup = "outfield") {
  return balanceRows(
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

export function fewestNegativesLeaderboard(group: LeaderboardGroup = "outfield") {
  return packingTotals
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
