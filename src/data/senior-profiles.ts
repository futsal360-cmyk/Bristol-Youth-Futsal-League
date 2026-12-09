export type SeniorAttribute = {
  label: string;
  player: number;
  average: number;
  lowerIsBetter?: boolean;
};

export type SeniorDifference = {
  label: string;
  value: number;
};

export type SeniorMatch = {
  opponent: string;
  values: number[];
};

export type SeniorDevelopmentRow = {
  label: string;
  first: number;
  latest: number;
  change: number;
  improved: boolean;
};

export type SeniorDevelopment = {
  firstLabel: string;
  latestLabel: string;
  firstMatches: string;
  latestMatches: string;
  rows: SeniorDevelopmentRow[];
  note: string;
};

export type SeniorProfile = {
  name: string;
  shortName: string;
  image: string;
  boots?: string;
  summary: string;
  attributes: SeniorAttribute[];
  differences: SeniorDifference[];
  differenceNote: string;
  matchColumns: string[];
  matches: SeniorMatch[];
  matchNote?: string;
  development?: SeniorDevelopment;
  context: string;
};

const henrique: SeniorProfile = {
  name: "Henrique Zangiacomi",
  shortName: "Henrique",
  image: "/seniors/henrique-zangiacomi.png",
  boots: "/seniors/henrique-boots.webp",
  summary: "Passing, dribbling, ball winning and defence compare favourably. Movement trails the average.",
  attributes: [
    { label: "Passing", player: 20.61, average: 5.76 },
    { label: "Dribbling", player: 0.64, average: -0.94 },
    { label: "Movement", player: 8.64, average: 17.54 },
    { label: "Ball winning", player: 9.24, average: 6.46 },
    { label: "Defence", player: 1.76, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 14.85 },
    { label: "Dribbling", value: 1.58 },
    { label: "Movement", value: -8.9 },
    { label: "Ball winning", value: 2.78 },
    { label: "Defence", value: 3.29 },
    { label: "Shots", value: 3.82 },
    { label: "Net weighting", value: 3.99 },
  ],
  differenceNote: "Passing is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Dorset", values: [14.8, 1.5, -7.5, -0.7, 3.2] },
    { opponent: "Cambridge", values: [13.0, 3.1, -7.0, 2.6, 1.6] },
    { opponent: "Braintree", values: [8.0, 0.1, -10.8, 5.2, 2.6] },
    { opponent: "Southend", values: [24.3, 1.8, -7.6, -3.0, 1.1] },
  ],
  context: "Points per 20 minutes, from four matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const jamie: SeniorProfile = {
  name: "Jamie Butcher",
  shortName: "Jamie",
  image: "",
  summary: "Movement is the largest gap. Passing and defence compare favourably.",
  attributes: [
    { label: "Passing", player: 6.95, average: 5.76 },
    { label: "Dribbling", player: -0.58, average: -0.94 },
    { label: "Movement", player: 7.33, average: 17.54 },
    { label: "Ball winning", player: 6.44, average: 6.46 },
    { label: "Defence", player: 4.47, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 1.18 },
    { label: "Dribbling", value: 0.37 },
    { label: "Movement", value: -10.21 },
    { label: "Ball winning", value: -0.02 },
    { label: "Defence", value: 0.58 },
    { label: "Shots", value: -3.05 },
    { label: "Net weighting", value: -3.18 },
  ],
  differenceNote: "Movement is 10.21 points below average. Ball winning is almost identical.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "London Int.", values: [3.2, 1.2, -11.0, -2.8, 2.4] },
    { opponent: "Sporting", values: [-1.3, -1.0, -12.2, -3.0, 0.8] },
    { opponent: "Maidenhead B", values: [0, 2.7, -19.1, -0.2, -1.8] },
    { opponent: "Aztecs 01", values: [-1.2, 0.8, -4.6, -0.7, -1.8] },
    { opponent: "Farnborough", values: [-8.1, 3.5, 0.4, -0.4, 0.8] },
    { opponent: "Aztecs 02", values: [-8.6, -4.7, -17.8, 6.2, 6.9] },
    { opponent: "Portsmouth", values: [10.4, 1.1, -8.0, -3.5, -5.2] },
  ],
  matchNote: "Movement trails teammates in six matches. Aztecs 02 stands out defensively.",
  development: {
    firstLabel: "First 3 matches",
    latestLabel: "Latest 4 matches",
    firstMatches: "London Int., Sporting, Maidenhead B",
    latestMatches: "Aztecs 01, Farnborough, Aztecs 02, Portsmouth",
    note: "Biggest improvement is movement, up 8.72. Defence and the overall weighting declined, even with more attacking involvement.",
    rows: [
      { label: "Passing", first: 5.44, latest: 8.08, change: 2.63, improved: true },
      { label: "Dribbling", first: 0, latest: -1.01, change: -1.01, improved: false },
      { label: "Movement", first: 2.35, latest: 11.07, change: 8.72, improved: true },
      { label: "Ball winning", first: 5.91, latest: 6.84, change: 0.93, improved: true },
      { label: "Defence ↓", first: 3.47, latest: 5.22, change: 1.75, improved: false },
      { label: "Shots", first: 1.62, latest: 2.54, change: 0.92, improved: true },
      { label: "Net weighting", first: 2, latest: -0.02, change: -2.02, improved: false },
    ],
  },
  context: "Points per 20 minutes, from seven matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const profiles: Record<string, SeniorProfile> = {
  "henrique-zangiacomi": henrique,
  "jamie-butcher": jamie,
};

export function seniorProfile(slug: string) {
  return profiles[slug] ?? null;
}
