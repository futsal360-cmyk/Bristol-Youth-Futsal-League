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

export type SeniorProfile = {
  name: string;
  shortName: string;
  image: string;
  summary: string;
  attributes: SeniorAttribute[];
  differences: SeniorDifference[];
  matchColumns: string[];
  matches: SeniorMatch[];
  context: string;
};

const henrique: SeniorProfile = {
  name: "Henrique Zangiacomi",
  shortName: "Henrique",
  image: "/seniors/henrique-zangiacomi.png",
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
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Dorset", values: [14.8, 1.5, -7.5, -0.7, 3.2] },
    { opponent: "Cambridge", values: [13.0, 3.1, -7.0, 2.6, 1.6] },
    { opponent: "Braintree", values: [8.0, 0.1, -10.8, 5.2, 2.6] },
    { opponent: "Southend", values: [24.3, 1.8, -7.6, -3.0, 1.1] },
  ],
  context: "Points per 20 minutes, from four matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const profiles: Record<string, SeniorProfile> = {
  "henrique-zangiacomi": henrique,
};

export function seniorProfile(slug: string) {
  return profiles[slug] ?? null;
}
