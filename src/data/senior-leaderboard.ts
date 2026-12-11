import type { SeniorPlayerName } from "@/data/seniors";

export const minimumLeaderboardMatches = 4;

export type PackingTotals = {
  name: SeniorPlayerName;
  matches: number;
  positivePasses: number;
  negativePasses: number;
  positiveDribbles: number;
  negativeDribbles: number;
};

// Adult matches from the event sheet (T2S, T3S, T3.2). One row is one match.
// Youth leagues are not included. Sheet names that are not on the squad are not included.
export const packingTotals: PackingTotals[] = [
  { name: "Jamie Butcher", matches: 7, positivePasses: 70, negativePasses: 31, positiveDribbles: 1, negativeDribbles: 4 },
  { name: "Troy Carruthers", matches: 7, positivePasses: 161, negativePasses: 35, positiveDribbles: 13, negativeDribbles: 21 },
  { name: "Alfie Ball", matches: 6, positivePasses: 103, negativePasses: 16, positiveDribbles: 1, negativeDribbles: 0 },
  { name: "Jackson Morman", matches: 6, positivePasses: 115, negativePasses: 51, positiveDribbles: 2, negativeDribbles: 17 },
  { name: "Luke Money", matches: 6, positivePasses: 47, negativePasses: 31, positiveDribbles: 14, negativeDribbles: 10 },
  { name: "Mckinley Wood", matches: 5, positivePasses: 30, negativePasses: 6, positiveDribbles: 4, negativeDribbles: 9 },
  { name: "William Mazele", matches: 5, positivePasses: 51, negativePasses: 8, positiveDribbles: 16, negativeDribbles: 13 },
  { name: "Paul Michael", matches: 5, positivePasses: 77, negativePasses: 3, positiveDribbles: 6, negativeDribbles: 0 },
  { name: "Kylesh Danhawoor", matches: 5, positivePasses: 50, negativePasses: 13, positiveDribbles: 6, negativeDribbles: 20 },
  { name: "Henrique Zangiacomi", matches: 4, positivePasses: 112, negativePasses: 20, positiveDribbles: 5, negativeDribbles: 3 },
  { name: "Lewis Watt", matches: 4, positivePasses: 17, negativePasses: 13, positiveDribbles: 11, negativeDribbles: 21 },
  { name: "Llorenc Peirau", matches: 3, positivePasses: 62, negativePasses: 26, positiveDribbles: 12, negativeDribbles: 8 },
  { name: "Issac Spencer", matches: 3, positivePasses: 28, negativePasses: 7, positiveDribbles: 2, negativeDribbles: 0 },
  { name: "Thiago Cataldi", matches: 3, positivePasses: 15, negativePasses: 15, positiveDribbles: 7, negativeDribbles: 4 },
  { name: "Otto Wolff-Donitz", matches: 3, positivePasses: 72, negativePasses: 38, positiveDribbles: 10, negativeDribbles: 16 },
  { name: "Sam Malcolm", matches: 3, positivePasses: 48, negativePasses: 10, positiveDribbles: 9, negativeDribbles: 29 },
  { name: "Rudi Phillips", matches: 3, positivePasses: 16, negativePasses: 14, positiveDribbles: 1, negativeDribbles: 3 },
  { name: "Rory Bonner", matches: 3, positivePasses: 61, negativePasses: 5, positiveDribbles: 0, negativeDribbles: 2 },
  { name: "Jude O'Brien", matches: 3, positivePasses: 11, negativePasses: 8, positiveDribbles: 14, negativeDribbles: 6 },
  { name: "Leo Young", matches: 2, positivePasses: 10, negativePasses: 2, positiveDribbles: 2, negativeDribbles: 5 },
  { name: "Oscar McNally", matches: 2, positivePasses: 20, negativePasses: 13, positiveDribbles: 2, negativeDribbles: 2 },
  { name: "Ewan Minter", matches: 2, positivePasses: 13, negativePasses: 2, positiveDribbles: 0, negativeDribbles: 0 },
  { name: "Odysseas Barroqueiro", matches: 2, positivePasses: 23, negativePasses: 10, positiveDribbles: 18, negativeDribbles: 27 },
  { name: "Harry Herbert", matches: 2, positivePasses: 6, negativePasses: 9, positiveDribbles: 4, negativeDribbles: 11 },
  { name: "Danial Amiri", matches: 2, positivePasses: 19, negativePasses: 8, positiveDribbles: 14, negativeDribbles: 19 },
  { name: "Wojciech Poplawski", matches: 1, positivePasses: 16, negativePasses: 0, positiveDribbles: 3, negativeDribbles: 7 },
  { name: "Liam O'Donghue", matches: 1, positivePasses: 6, negativePasses: 4, positiveDribbles: 0, negativeDribbles: 2 },
  { name: "Remy Ricketts", matches: 1, positivePasses: 0, negativePasses: 1, positiveDribbles: 2, negativeDribbles: 0 },
  { name: "Jono Tyrrell", matches: 1, positivePasses: 3, negativePasses: 0, positiveDribbles: 1, negativeDribbles: 1 },
  { name: "Dylan Danhawoor", matches: 1, positivePasses: 21, negativePasses: 12, positiveDribbles: 3, negativeDribbles: 6 },
  { name: "Erfan Abbasi", matches: 1, positivePasses: 2, negativePasses: 6, positiveDribbles: 0, negativeDribbles: 0 },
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

function balanceRows(positive: (row: PackingTotals) => number, negative: (row: PackingTotals) => number) {
  return packingTotals
    .filter((row) => row.matches >= minimumLeaderboardMatches)
    .map((row) => {
      const plus = positive(row);
      const minus = negative(row);
      return { name: row.name, matches: row.matches, positive: plus, negative: minus, balance: plus - minus };
    })
    .sort(byBalance);
}

export function passingLeaderboard() {
  return balanceRows(
    (row) => row.positivePasses,
    (row) => row.negativePasses,
  );
}

export function dribblingLeaderboard() {
  return balanceRows(
    (row) => row.positiveDribbles,
    (row) => row.negativeDribbles,
  );
}
