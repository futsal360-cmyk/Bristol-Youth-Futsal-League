import { seniorSlug } from "@/data/seniors";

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

export type MatchResult = "W" | "D" | "L";

export type SeniorMatch = {
  opponent: string;
  values: number[];
  rating?: number;
  teamRating?: number;
  result?: MatchResult;
  score?: string;
  date?: string;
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
  averageRating?: number | null;
  development?: SeniorDevelopment;
  youth?: boolean;
  context: string;
};

const p_ewan_minter: SeniorProfile = {
  name: "Ewan Minter",
  shortName: "Ewan",
  image: "",
  summary: "Passing, dribbling and defence compare favourably. Movement and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: 11.78, average: 5.76 },
    { label: "Dribbling", player: 0.00, average: -0.94 },
    { label: "Movement", player: 9.95, average: 17.54 },
    { label: "Ball winning", player: 5.78, average: 6.46 },
    { label: "Defence", player: 0.00, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 6.02 },
    { label: "Dribbling", value: 0.94 },
    { label: "Movement", value: -7.59 },
    { label: "Ball winning", value: -0.68 },
    { label: "Defence", value: 5.05 },
    { label: "Shots", value: -3.80 },
    { label: "Net weighting", value: 2.11 },
  ],
  differenceNote: "Passing is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Cambridge", values: [5.2, 1.1, -3.8, -1.7, 1.6] },
    { opponent: "Mavericks", values: [8.0, 2.7, -5.8, 1.4, 5.2] },
  ],
  matchNote: "Mavericks is the strongest match against the other outfield players. Cambridge is the weakest.",
  context: "Points per 20 minutes, from two matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_troy_carruthers: SeniorProfile = {
  name: "Troy Carruthers",
  shortName: "Troy",
  image: "/seniors/troy-carruthers.webp",
  summary: "Passing, ball winning and defence compare favourably. Dribbling and movement trail the average.",
  attributes: [
    { label: "Passing", player: 19.70, average: 5.76 },
    { label: "Dribbling", player: -1.36, average: -0.94 },
    { label: "Movement", player: 10.30, average: 17.54 },
    { label: "Ball winning", player: 11.74, average: 6.46 },
    { label: "Defence", player: 4.23, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 13.94 },
    { label: "Dribbling", value: -0.42 },
    { label: "Movement", value: -7.24 },
    { label: "Ball winning", value: 5.28 },
    { label: "Defence", value: 0.82 },
    { label: "Shots", value: 2.99 },
    { label: "Net weighting", value: 1.58 },
  ],
  differenceNote: "Passing is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "London Int.", values: [8.1, -5.0, -3.3, 2.0, -0.8] },
    { opponent: "Sporting", values: [1.3, -2.5, -15.3, 19.1, -3.1] },
    { opponent: "Maidenhead B", values: [13.1, -2.2, -8.1, 2.3, -0.6] },
    { opponent: "Aztecs 01", values: [21.2, 0.8, 1.8, 6.8, 5.7] },
    { opponent: "Farnborough", values: [9.8, 3.5, -3.8, 1.7, 1.8] },
    { opponent: "Aztecs 02", values: [39.8, -2.5, -8.6, 5.0, -0.2] },
    { opponent: "Portsmouth", values: [1.7, 5.6, -11.9, 0.5, 1.4] },
  ],
  matchNote: "Aztecs 01 is the strongest match against the other outfield players. Portsmouth is the weakest.",
  context: "Points per 20 minutes, from seven matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_liam_o_donghue: SeniorProfile = {
  name: "Liam O'Donghue",
  shortName: "Liam",
  image: "",
  summary: "Passing, movement and defence compare favourably. Dribbling and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: 6.90, average: 5.76 },
    { label: "Dribbling", player: -6.90, average: -0.94 },
    { label: "Movement", player: 27.59, average: 17.54 },
    { label: "Ball winning", player: 0.00, average: 6.46 },
    { label: "Defence", player: 0.00, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 1.14 },
    { label: "Dribbling", value: -5.96 },
    { label: "Movement", value: 10.05 },
    { label: "Ball winning", value: -6.46 },
    { label: "Defence", value: 5.05 },
    { label: "Shots", value: -5.19 },
    { label: "Net weighting", value: 9.77 },
  ],
  differenceNote: "Movement is the largest advantage. Ball winning is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Southend", values: [-2.1, -5.3, 9.3, -9.3, 5.1] },
  ],
  context: "Points per 20 minutes, from one match. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_paul_michael: SeniorProfile = {
  name: "Paul Michael",
  shortName: "Paul",
  image: "",
  summary: "Passing, dribbling and defence compare favourably. Movement and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: 12.60, average: 5.76 },
    { label: "Dribbling", player: 1.00, average: -0.94 },
    { label: "Movement", player: 1.00, average: 17.54 },
    { label: "Ball winning", player: 0.40, average: 6.46 },
    { label: "Defence", player: 0.00, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 6.84 },
    { label: "Dribbling", value: 1.94 },
    { label: "Movement", value: -16.54 },
    { label: "Ball winning", value: -6.06 },
    { label: "Defence", value: 5.05 },
    { label: "Shots", value: -3.89 },
    { label: "Net weighting", value: -1.82 },
  ],
  differenceNote: "Passing is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Dorset", values: [-2.4, 1.4, -13.2, -9.3, 4.5] },
    { opponent: "Cambridge", values: [19.6, 2.9, -16.0, -9.8, 1.4] },
    { opponent: "Mavericks", values: [8.2, 3.3, -7.2, -2.0, 4.4] },
    { opponent: "Southend", values: [-1.0, 1.6, -18.3, -9.3, 5.1] },
    { opponent: "Portsmouth", values: [7.9, 2.0, -11.7, -6.2, 6.5] },
  ],
  matchNote: "Mavericks is the strongest match against the other outfield players. Southend is the weakest.",
  context: "Points per 20 minutes, from five matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_henrique_zangiacomi: SeniorProfile = {
  name: "Henrique Zangiacomi",
  shortName: "Henrique",
  image: "/seniors/henrique-zangiacomi.webp",
  summary: "Passing, dribbling, ball winning and defence compare favourably. Movement trails the average.",
  attributes: [
    { label: "Passing", player: 20.57, average: 5.76 },
    { label: "Dribbling", player: 0.64, average: -0.94 },
    { label: "Movement", player: 8.61, average: 17.54 },
    { label: "Ball winning", player: 9.22, average: 6.46 },
    { label: "Defence", player: 1.76, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 14.81 },
    { label: "Dribbling", value: 1.58 },
    { label: "Movement", value: -8.93 },
    { label: "Ball winning", value: 2.76 },
    { label: "Defence", value: 3.29 },
    { label: "Shots", value: 3.80 },
    { label: "Net weighting", value: 3.96 },
  ],
  differenceNote: "Passing is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Dorset", values: [14.8, 1.5, -7.5, -0.7, 3.2] },
    { opponent: "Cambridge", values: [12.9, 3.1, -7.1, 2.6, 1.6] },
    { opponent: "Braintree", values: [7.9, 0.1, -10.8, 5.2, 2.6] },
    { opponent: "Southend", values: [24.3, 1.8, -7.6, -3.0, 1.1] },
  ],
  matchNote: "Southend is the strongest match against the other outfield players. Braintree is the weakest.",
  context: "Points per 20 minutes, from four matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_llorenc_peirau: SeniorProfile = {
  name: "Llorenc Peirau",
  shortName: "Llorenc",
  image: "/seniors/llorenc-peirau.webp",
  summary: "Passing, dribbling, movement, ball winning and defence all compare favourably.",
  attributes: [
    { label: "Passing", player: 9.17, average: 5.76 },
    { label: "Dribbling", player: 1.01, average: -0.94 },
    { label: "Movement", player: 20.61, average: 17.54 },
    { label: "Ball winning", player: 6.99, average: 6.46 },
    { label: "Defence", player: 2.51, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 3.41 },
    { label: "Dribbling", value: 1.95 },
    { label: "Movement", value: 3.07 },
    { label: "Ball winning", value: 0.53 },
    { label: "Defence", value: 2.54 },
    { label: "Shots", value: -0.14 },
    { label: "Net weighting", value: 6.66 },
  ],
  differenceNote: "Net weighting is the largest advantage. Shots are the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Cambridge", values: [15.5, 9.8, 1.6, 0.1, 0.7] },
    { opponent: "Mavericks", values: [-2.0, 1.4, 0.5, 3.3, 1.4] },
    { opponent: "Southend", values: [-6.1, -2.2, 15.3, -3.5, 1.7] },
  ],
  matchNote: "Cambridge is the strongest match against the other outfield players. Mavericks is the weakest.",
  context: "Points per 20 minutes, from three matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_luke_money: SeniorProfile = {
  name: "Luke Money",
  shortName: "Luke",
  image: "/seniors/luke-money.webp",
  summary: "Dribbling, ball winning and defence compare favourably. Passing and movement trail the average.",
  attributes: [
    { label: "Passing", player: 1.85, average: 5.76 },
    { label: "Dribbling", player: 0.68, average: -0.94 },
    { label: "Movement", player: 13.34, average: 17.54 },
    { label: "Ball winning", player: 7.04, average: 6.46 },
    { label: "Defence", player: 0.89, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -3.91 },
    { label: "Dribbling", value: 1.62 },
    { label: "Movement", value: -4.20 },
    { label: "Ball winning", value: 0.58 },
    { label: "Defence", value: 4.16 },
    { label: "Shots", value: -1.04 },
    { label: "Net weighting", value: 1.19 },
  ],
  differenceNote: "Defence is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "London Int.", values: [-7.3, 0.4, 2.1, -1.9, 3.1] },
    { opponent: "Dorset", values: [-10.2, 3.6, 9.7, -2.6, 4.1] },
    { opponent: "Cambridge", values: [-2.0, 0.4, -9.0, -0.3, 1.6] },
    { opponent: "Mavericks", values: [-5.7, 3.5, 1.7, -2.4, 5.2] },
    { opponent: "Braintree", values: [-2.9, 0.1, 3.9, -1.3, -0.4] },
    { opponent: "Southend", values: [-2.2, 4.1, -9.3, 8.7, 5.7] },
  ],
  matchNote: "Southend is the strongest match against the other outfield players. Cambridge is the weakest.",
  context: "Points per 20 minutes, from six matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_lewis_watt: SeniorProfile = {
  name: "Lewis Watt",
  shortName: "Lewis",
  image: "/seniors/lewis-watt.webp",
  summary: "Ball winning compares favourably. Passing, dribbling, movement and defence trail the average.",
  attributes: [
    { label: "Passing", player: 0.81, average: 5.76 },
    { label: "Dribbling", player: -2.84, average: -0.94 },
    { label: "Movement", player: 14.57, average: 17.54 },
    { label: "Ball winning", player: 8.19, average: 6.46 },
    { label: "Defence", player: 6.15, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -4.95 },
    { label: "Dribbling", value: -1.90 },
    { label: "Movement", value: -2.97 },
    { label: "Ball winning", value: 1.73 },
    { label: "Defence", value: -1.10 },
    { label: "Shots", value: -1.07 },
    { label: "Net weighting", value: -1.86 },
  ],
  differenceNote: "Ball winning is the largest advantage. Passing is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Maidenhead B", values: [-7.8, -8.4, -0.6, 8.5, -0.6] },
    { opponent: "Dorset", values: [-7.6, 0.5, 5.5, -0.1, -2.6] },
    { opponent: "Braintree", values: [-6.1, 1.1, -3.2, -2.6, -0.7] },
    { opponent: "Southend", values: [-2.0, -0.5, -4.3, -2.3, -4.7] },
  ],
  matchNote: "Dorset is the strongest match against the other outfield players. Southend is the weakest.",
  context: "Points per 20 minutes, from four matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_mckinley_wood: SeniorProfile = {
  name: "Mckinley Wood",
  shortName: "Mckinley",
  image: "/seniors/mckinley-wood.webp",
  summary: "Passing, movement, ball winning and defence compare favourably. Dribbling trails the average.",
  attributes: [
    { label: "Passing", player: 5.90, average: 5.76 },
    { label: "Dribbling", player: -1.40, average: -0.94 },
    { label: "Movement", player: 19.88, average: 17.54 },
    { label: "Ball winning", player: 7.98, average: 6.46 },
    { label: "Defence", player: 4.54, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 0.14 },
    { label: "Dribbling", value: -0.46 },
    { label: "Movement", value: 2.34 },
    { label: "Ball winning", value: 1.52 },
    { label: "Defence", value: 0.51 },
    { label: "Shots", value: 0.52 },
    { label: "Net weighting", value: 3.49 },
  ],
  differenceNote: "Net weighting is the largest advantage. Dribbling is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Sporting", values: [2.6, -1.0, 22.6, 4.6, 4.7] },
    { opponent: "Maidenhead B", values: [-4.0, 2.7, 7.0, -3.7, -0.9] },
    { opponent: "Aztecs 01", values: [-2.3, 1.8, -3.5, -0.7, -1.8] },
    { opponent: "Dorset", values: [8.6, -4.6, -8.2, -1.0, -0.0] },
    { opponent: "Cambridge", values: [-10.7, -2.9, -3.1, -0.7, -6.3] },
  ],
  matchNote: "Sporting is the strongest match against the other outfield players. Cambridge is the weakest.",
  context: "Points per 20 minutes, from five matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_thiago_cataldi: SeniorProfile = {
  name: "Thiago Cataldi",
  shortName: "Thiago",
  image: "/seniors/thiago-cataldi.webp",
  summary: "Dribbling, movement, ball winning and defence compare favourably. Passing trails the average.",
  attributes: [
    { label: "Passing", player: 0.37, average: 5.76 },
    { label: "Dribbling", player: 1.16, average: -0.94 },
    { label: "Movement", player: 30.89, average: 17.54 },
    { label: "Ball winning", player: 10.91, average: 6.46 },
    { label: "Defence", player: 0.76, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -5.39 },
    { label: "Dribbling", value: 2.10 },
    { label: "Movement", value: 13.35 },
    { label: "Ball winning", value: 4.45 },
    { label: "Defence", value: 4.29 },
    { label: "Shots", value: 0.26 },
    { label: "Net weighting", value: 3.38 },
  ],
  differenceNote: "Movement is the largest advantage. Passing is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Sporting", values: [-12.5, 3.8, 8.7, 2.2, 3.6] },
    { opponent: "Maidenhead B", values: [1.3, -0.0, 27.8, 3.1, 3.0] },
    { opponent: "Southend", values: [-8.3, 3.6, 6.6, 2.3, 5.7] },
  ],
  matchNote: "Maidenhead B is the strongest match against the other outfield players. Sporting is the weakest.",
  context: "Points per 20 minutes, from three matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_william_mazele: SeniorProfile = {
  name: "William Mazele",
  shortName: "William",
  image: "/seniors/william-mazele.webp",
  summary: "Passing, dribbling and defence compare favourably. Movement trails the average. Ball winning is level with the average.",
  attributes: [
    { label: "Passing", player: 10.44, average: 5.76 },
    { label: "Dribbling", player: 0.40, average: -0.94 },
    { label: "Movement", player: 16.24, average: 17.54 },
    { label: "Ball winning", player: 6.42, average: 6.46 },
    { label: "Defence", player: 4.71, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 4.68 },
    { label: "Dribbling", value: 1.34 },
    { label: "Movement", value: -1.30 },
    { label: "Ball winning", value: -0.04 },
    { label: "Defence", value: 0.34 },
    { label: "Shots", value: -1.70 },
    { label: "Net weighting", value: 0.92 },
  ],
  differenceNote: "Passing is the largest advantage. Shots are the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "London Int.", values: [-2.9, 6.9, 11.8, 8.4, 2.4] },
    { opponent: "Sporting", values: [10.3, 1.3, -5.4, -7.7, 1.4] },
    { opponent: "Dorset", values: [0.1, 3.1, -6.0, -9.0, -2.7] },
    { opponent: "Braintree", values: [4.6, 0.1, 8.8, 2.1, -0.2] },
    { opponent: "Southend", values: [11.4, -6.4, 2.6, -3.8, -4.2] },
  ],
  matchNote: "London Int. is the strongest match against the other outfield players. Dorset is the weakest.",
  context: "Points per 20 minutes, from five matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_rudi_phillips: SeniorProfile = {
  name: "Rudi Phillips",
  shortName: "Rudi",
  image: "/seniors/rudi-phillips.webp",
  summary: "Dribbling, ball winning and defence compare favourably. Passing and movement trail the average.",
  attributes: [
    { label: "Passing", player: 0.17, average: 5.76 },
    { label: "Dribbling", player: -0.69, average: -0.94 },
    { label: "Movement", player: 16.10, average: 17.54 },
    { label: "Ball winning", player: 11.27, average: 6.46 },
    { label: "Defence", player: 0.84, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -5.59 },
    { label: "Dribbling", value: 0.25 },
    { label: "Movement", value: -1.44 },
    { label: "Ball winning", value: 4.81 },
    { label: "Defence", value: 4.21 },
    { label: "Shots", value: -2.27 },
    { label: "Net weighting", value: 1.45 },
  ],
  differenceNote: "Ball winning is the largest advantage. Passing is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Sporting", values: [-13.1, -1.0, 9.8, 9.4, 3.1] },
    { opponent: "Maidenhead B", values: [6.2, 0.4, -8.9, -1.8, 3.2] },
    { opponent: "Cambridge", values: [-13.9, 1.1, -8.9, 0.5, 1.6] },
  ],
  matchNote: "Sporting is the strongest match against the other outfield players. Cambridge is the weakest.",
  context: "Points per 20 minutes, from three matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_sam_malcolm: SeniorProfile = {
  name: "Sam Malcolm",
  shortName: "Sam",
  image: "/seniors/sam-malcolm.webp",
  summary: "Passing, ball winning and defence compare favourably. Dribbling and movement trail the average.",
  attributes: [
    { label: "Passing", player: 9.74, average: 5.76 },
    { label: "Dribbling", player: -5.15, average: -0.94 },
    { label: "Movement", player: 16.11, average: 17.54 },
    { label: "Ball winning", player: 11.16, average: 6.46 },
    { label: "Defence", player: 3.25, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 3.98 },
    { label: "Dribbling", value: -4.21 },
    { label: "Movement", value: -1.43 },
    { label: "Ball winning", value: 4.70 },
    { label: "Defence", value: 1.80 },
    { label: "Shots", value: 3.40 },
    { label: "Net weighting", value: 4.61 },
  ],
  differenceNote: "Ball winning is the largest advantage. Dribbling is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "London Int.", values: [10.0, -5.4, -2.7, 6.0, -4.4] },
    { opponent: "Dorset", values: [3.3, -2.3, 9.1, 1.0, 4.2] },
    { opponent: "Cambridge", values: [-1.6, -7.1, -0.2, -0.3, -0.2] },
  ],
  matchNote: "Dorset is the strongest match against the other outfield players. Cambridge is the weakest.",
  context: "Points per 20 minutes, from three matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_alfie_ball: SeniorProfile = {
  name: "Alfie Ball",
  shortName: "Alfie",
  image: "/seniors/alfie-ball.webp",
  summary: "Passing, dribbling and defence compare favourably. Movement and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: 11.59, average: 5.76 },
    { label: "Dribbling", player: 0.17, average: -0.94 },
    { label: "Movement", player: 0.51, average: 17.54 },
    { label: "Ball winning", player: 0.93, average: 6.46 },
    { label: "Defence", player: 0.00, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 5.83 },
    { label: "Dribbling", value: 1.11 },
    { label: "Movement", value: -17.03 },
    { label: "Ball winning", value: -5.53 },
    { label: "Defence", value: 5.05 },
    { label: "Shots", value: -5.10 },
    { label: "Net weighting", value: -0.91 },
  ],
  differenceNote: "Passing is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Sporting", values: [2.2, -0.9, -17.0, -6.9, 4.3] },
    { opponent: "Maidenhead B", values: [11.3, 2.4, -17.4, -5.7, 3.9] },
    { opponent: "Aztecs 01", values: [5.2, 0.7, -16.6, -3.4, 5.0] },
    { opponent: "Dorset", values: [2.6, 0.4, -13.2, -11.3, 4.5] },
    { opponent: "Cambridge", values: [12.6, 1.9, -20.0, -9.8, 1.4] },
    { opponent: "Braintree", values: [-5.8, 0.1, -10.2, -1.4, 3.5] },
  ],
  matchNote: "Maidenhead B is the strongest match against the other outfield players. Sporting is the weakest.",
  context: "Points per 20 minutes, from six matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_rory_bonner: SeniorProfile = {
  name: "Rory Bonner",
  shortName: "Rory",
  image: "",
  summary: "Passing, dribbling and defence compare favourably. Movement and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: 10.91, average: 5.76 },
    { label: "Dribbling", player: -0.67, average: -0.94 },
    { label: "Movement", player: 0.00, average: 17.54 },
    { label: "Ball winning", player: 0.96, average: 6.46 },
    { label: "Defence", player: 0.19, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 5.15 },
    { label: "Dribbling", value: 0.27 },
    { label: "Movement", value: -17.54 },
    { label: "Ball winning", value: -5.50 },
    { label: "Defence", value: 4.86 },
    { label: "Shots", value: -4.99 },
    { label: "Net weighting", value: -2.20 },
  ],
  differenceNote: "Passing is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Farnborough", values: [-4.2, 3.1, -15.4, -5.2, 4.0] },
    { opponent: "Aztecs 02", values: [11.4, -0.1, -26.6, -8.2, 5.6] },
    { opponent: "Portsmouth", values: [-2.1, -1.0, -11.7, -6.2, 6.5] },
  ],
  matchNote: "Portsmouth is the strongest match against the other outfield players. Aztecs 02 is the weakest.",
  context: "Points per 20 minutes, from three matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_jamie_butcher: SeniorProfile = {
  name: "Jamie Butcher",
  shortName: "Jamie",
  image: "",
  summary: "Passing, dribbling and defence compare favourably. Movement trails the average. Ball winning is level with the average.",
  attributes: [
    { label: "Passing", player: 6.93, average: 5.76 },
    { label: "Dribbling", player: -0.58, average: -0.94 },
    { label: "Movement", player: 7.33, average: 17.54 },
    { label: "Ball winning", player: 6.45, average: 6.46 },
    { label: "Defence", player: 4.46, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 1.17 },
    { label: "Dribbling", value: 0.36 },
    { label: "Movement", value: -10.21 },
    { label: "Ball winning", value: -0.01 },
    { label: "Defence", value: 0.59 },
    { label: "Shots", value: -3.05 },
    { label: "Net weighting", value: -3.17 },
  ],
  differenceNote: "Passing is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "London Int.", values: [3.1, 1.2, -11.0, -2.8, 2.4] },
    { opponent: "Sporting", values: [-1.3, -1.0, -12.2, -3.0, 0.8] },
    { opponent: "Maidenhead B", values: [0.0, 2.7, -19.1, -0.2, -1.8] },
    { opponent: "Aztecs 01", values: [-1.2, 0.8, -4.6, -0.7, -1.8] },
    { opponent: "Farnborough", values: [-8.1, 3.5, 0.4, -0.4, 0.8] },
    { opponent: "Aztecs 02", values: [-8.5, -4.7, -17.7, 6.3, 6.9] },
    { opponent: "Portsmouth", values: [10.3, 1.1, -8.0, -3.5, -5.1] },
  ],
  matchNote: "Farnborough is the strongest match against the other outfield players. Maidenhead B is the weakest.",
  context: "Points per 20 minutes, from seven matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_kylesh_danhawoor: SeniorProfile = {
  name: "Kylesh Danhawoor",
  shortName: "Kylesh",
  image: "/seniors/kylesh-danhawoor.webp",
  summary: "Passing and defence compare favourably. Dribbling, movement and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: 6.05, average: 5.76 },
    { label: "Dribbling", player: -2.36, average: -0.94 },
    { label: "Movement", player: 12.17, average: 17.54 },
    { label: "Ball winning", player: 3.09, average: 6.46 },
    { label: "Defence", player: 1.07, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 0.29 },
    { label: "Dribbling", value: -1.42 },
    { label: "Movement", value: -5.37 },
    { label: "Ball winning", value: -3.37 },
    { label: "Defence", value: 3.98 },
    { label: "Shots", value: -2.93 },
    { label: "Net weighting", value: -2.90 },
  ],
  differenceNote: "Defence is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "London Int.", values: [-1.7, 0.2, 6.4, -5.2, 1.8] },
    { opponent: "Mavericks", values: [-0.5, -1.5, -9.5, -2.4, 5.2] },
    { opponent: "Braintree", values: [-1.1, -1.6, -5.1, -3.5, 2.3] },
    { opponent: "Aztecs 02", values: [-5.1, 0.7, 0.4, -2.5, 5.3] },
    { opponent: "Portsmouth", values: [5.4, -6.3, -0.7, 0.4, 6.6] },
  ],
  matchNote: "Portsmouth is the strongest match against the other outfield players. Braintree is the weakest.",
  context: "Points per 20 minutes, from five matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_dylan_danhawoor: SeniorProfile = {
  name: "Dylan Danhawoor",
  shortName: "Dylan",
  image: "/seniors/dylan-danhawoor.webp",
  summary: "Passing, movement and ball winning compare favourably. Dribbling and defence trail the average.",
  attributes: [
    { label: "Passing", player: 6.98, average: 5.76 },
    { label: "Dribbling", player: -2.33, average: -0.94 },
    { label: "Movement", player: 37.21, average: 17.54 },
    { label: "Ball winning", player: 6.98, average: 6.46 },
    { label: "Defence", player: 6.98, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 1.22 },
    { label: "Dribbling", value: -1.39 },
    { label: "Movement", value: 19.67 },
    { label: "Ball winning", value: 0.52 },
    { label: "Defence", value: -1.93 },
    { label: "Shots", value: 4.11 },
    { label: "Net weighting", value: 6.60 },
  ],
  differenceNote: "Movement is the largest advantage. Defence is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Aztecs 02", values: [-6.8, -2.7, 12.0, -2.6, -1.0] },
  ],
  context: "Points per 20 minutes, from one match. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_harry_herbert: SeniorProfile = {
  name: "Harry Herbert",
  shortName: "Harry",
  image: "",
  summary: "Movement compares favourably. Passing, dribbling, ball winning and defence trail the average.",
  attributes: [
    { label: "Passing", player: -1.67, average: 5.76 },
    { label: "Dribbling", player: -3.43, average: -0.94 },
    { label: "Movement", player: 22.16, average: 17.54 },
    { label: "Ball winning", player: 5.10, average: 6.46 },
    { label: "Defence", player: 8.43, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -7.43 },
    { label: "Dribbling", value: -2.49 },
    { label: "Movement", value: 4.62 },
    { label: "Ball winning", value: -1.36 },
    { label: "Defence", value: -3.38 },
    { label: "Shots", value: 1.97 },
    { label: "Net weighting", value: -4.60 },
  ],
  differenceNote: "Movement is the largest advantage. Passing is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Farnborough", values: [-12.0, -4.3, 18.3, -5.7, -6.7] },
    { opponent: "Portsmouth", values: [-8.5, 1.1, 1.4, 2.4, -0.7] },
  ],
  matchNote: "Portsmouth is the strongest match against the other outfield players. Farnborough is the weakest.",
  context: "Points per 20 minutes, from two matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_jackson_morman: SeniorProfile = {
  name: "Jackson Morman",
  shortName: "Jackson",
  image: "/seniors/jackson-morman.webp",
  summary: "Passing and defence compare favourably. Dribbling, movement and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: 11.96, average: 5.76 },
    { label: "Dribbling", player: -3.09, average: -0.94 },
    { label: "Movement", player: 13.84, average: 17.54 },
    { label: "Ball winning", player: 4.74, average: 6.46 },
    { label: "Defence", player: 2.52, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 6.20 },
    { label: "Dribbling", value: -2.15 },
    { label: "Movement", value: -3.70 },
    { label: "Ball winning", value: -1.72 },
    { label: "Defence", value: 2.53 },
    { label: "Shots", value: 1.14 },
    { label: "Net weighting", value: -0.63 },
  ],
  differenceNote: "Passing is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Sporting", values: [8.4, -1.0, 3.2, -3.9, 3.1] },
    { opponent: "Maidenhead B", values: [-19.5, 0.8, -11.4, -2.4, 2.4] },
    { opponent: "Aztecs 01", values: [2.9, -1.1, 1.8, -3.0, 1.0] },
    { opponent: "Farnborough", values: [15.5, -12.6, -7.3, -3.5, 0.2] },
    { opponent: "Aztecs 02", values: [19.4, -0.1, -16.6, -3.0, 2.4] },
    { opponent: "Portsmouth", values: [0.2, -0.1, 4.5, 0.1, 7.4] },
  ],
  matchNote: "Portsmouth is the strongest match against the other outfield players. Maidenhead B is the weakest.",
  context: "Points per 20 minutes, from six matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_erfan_abbasi: SeniorProfile = {
  name: "Erfan Abbasi",
  shortName: "Erfan",
  image: "",
  summary: "Dribbling, movement and ball winning compare favourably. Passing and defence trail the average.",
  attributes: [
    { label: "Passing", player: -6.78, average: 5.76 },
    { label: "Dribbling", player: 0.00, average: -0.94 },
    { label: "Movement", player: 20.34, average: 17.54 },
    { label: "Ball winning", player: 10.17, average: 6.46 },
    { label: "Defence", player: 15.25, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -12.54 },
    { label: "Dribbling", value: 0.94 },
    { label: "Movement", value: 2.80 },
    { label: "Ball winning", value: 3.71 },
    { label: "Defence", value: -10.20 },
    { label: "Shots", value: 6.67 },
    { label: "Net weighting", value: -9.27 },
  ],
  differenceNote: "Shots are the largest advantage. Passing is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Aztecs 02", values: [-22.3, -0.1, -7.0, 1.0, -10.3] },
  ],
  context: "Points per 20 minutes, from one match. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_jono_tyrrell: SeniorProfile = {
  name: "Jono Tyrrell",
  shortName: "Jono",
  image: "",
  summary: "Dribbling and movement compare favourably. Passing, ball winning and defence trail the average.",
  attributes: [
    { label: "Passing", player: 3.09, average: 5.76 },
    { label: "Dribbling", player: 0.00, average: -0.94 },
    { label: "Movement", player: 23.71, average: 17.54 },
    { label: "Ball winning", player: 2.06, average: 6.46 },
    { label: "Defence", player: 7.22, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -2.67 },
    { label: "Dribbling", value: 0.94 },
    { label: "Movement", value: 6.17 },
    { label: "Ball winning", value: -4.40 },
    { label: "Defence", value: -2.17 },
    { label: "Shots", value: 4.09 },
    { label: "Net weighting", value: 7.63 },
  ],
  differenceNote: "Net weighting is the largest advantage. Ball winning is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Maidenhead B", values: [-0.6, 2.7, 6.9, -4.0, -3.6] },
  ],
  context: "Points per 20 minutes, from one match. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_jude_o_brien: SeniorProfile = {
  name: "Jude O'Brien",
  shortName: "Jude",
  image: "/seniors/jude-o-brien.webp",
  summary: "Dribbling, movement and ball winning compare favourably. Passing and defence trail the average.",
  attributes: [
    { label: "Passing", player: 0.52, average: 5.76 },
    { label: "Dribbling", player: 3.71, average: -0.94 },
    { label: "Movement", player: 19.42, average: 17.54 },
    { label: "Ball winning", player: 11.77, average: 6.46 },
    { label: "Defence", player: 5.61, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -5.24 },
    { label: "Dribbling", value: 4.65 },
    { label: "Movement", value: 1.88 },
    { label: "Ball winning", value: 5.31 },
    { label: "Defence", value: -0.56 },
    { label: "Shots", value: 1.19 },
    { label: "Net weighting", value: 3.28 },
  ],
  differenceNote: "Ball winning is the largest advantage. Passing is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Farnborough", values: [-1.8, 2.5, -9.5, 8.3, 1.5] },
    { opponent: "Aztecs 02", values: [-17.8, 12.4, 15.4, 5.2, 2.2] },
    { opponent: "Portsmouth", values: [-9.9, 2.2, -0.9, 1.3, -4.0] },
  ],
  matchNote: "Aztecs 02 is the strongest match against the other outfield players. Portsmouth is the weakest.",
  context: "Points per 20 minutes, from three matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_odysseas_barroqueiro: SeniorProfile = {
  name: "Odysseas Barroqueiro",
  shortName: "Odysseas",
  image: "/seniors/odysseas-barroqueiro.webp",
  summary: "Passing and movement compare favourably. Dribbling, ball winning and defence trail the average.",
  attributes: [
    { label: "Passing", player: 7.04, average: 5.76 },
    { label: "Dribbling", player: -3.78, average: -0.94 },
    { label: "Movement", player: 22.61, average: 17.54 },
    { label: "Ball winning", player: 5.21, average: 6.46 },
    { label: "Defence", player: 8.57, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 1.28 },
    { label: "Dribbling", value: -2.84 },
    { label: "Movement", value: 5.07 },
    { label: "Ball winning", value: -1.25 },
    { label: "Defence", value: -3.52 },
    { label: "Shots", value: 3.53 },
    { label: "Net weighting", value: -3.08 },
  ],
  differenceNote: "Movement is the largest advantage. Defence is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Farnborough", values: [0.4, 3.5, -9.1, -3.7, 0.3] },
    { opponent: "Aztecs 02", values: [-9.9, -8.6, 12.6, -2.9, -8.2] },
  ],
  matchNote: "Farnborough is the strongest match against the other outfield players. Aztecs 02 is the weakest.",
  context: "Points per 20 minutes, from two matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_danial_amiri: SeniorProfile = {
  name: "Danial Amiri",
  shortName: "Danial",
  image: "",
  summary: "Movement and ball winning compare favourably. Passing, dribbling and defence trail the average.",
  attributes: [
    { label: "Passing", player: 4.70, average: 5.76 },
    { label: "Dribbling", player: -2.46, average: -0.94 },
    { label: "Movement", player: 23.17, average: 17.54 },
    { label: "Ball winning", player: 6.85, average: 6.46 },
    { label: "Defence", player: 8.84, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -1.06 },
    { label: "Dribbling", value: -1.52 },
    { label: "Movement", value: 5.63 },
    { label: "Ball winning", value: 0.39 },
    { label: "Defence", value: -3.79 },
    { label: "Shots", value: 2.45 },
    { label: "Net weighting", value: -0.09 },
  ],
  differenceNote: "Movement is the largest advantage. Defence is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Farnborough", values: [2.0, 5.5, 9.3, -1.0, -0.4] },
    { opponent: "Portsmouth", values: [-8.0, -6.5, 12.7, 1.7, -7.8] },
  ],
  matchNote: "Farnborough is the strongest match against the other outfield players. Portsmouth is the weakest.",
  context: "Points per 20 minutes, from two matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_issac_spencer: SeniorProfile = {
  name: "Issac Spencer",
  shortName: "Issac",
  image: "",
  summary: "Passing, dribbling and defence compare favourably. Movement and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: 7.00, average: 5.76 },
    { label: "Dribbling", player: 0.67, average: -0.94 },
    { label: "Movement", player: 0.00, average: 17.54 },
    { label: "Ball winning", player: 2.00, average: 6.46 },
    { label: "Defence", player: 0.00, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 1.24 },
    { label: "Dribbling", value: 1.61 },
    { label: "Movement", value: -17.54 },
    { label: "Ball winning", value: -4.46 },
    { label: "Defence", value: 5.05 },
    { label: "Shots", value: -4.19 },
    { label: "Net weighting", value: -2.22 },
  ],
  differenceNote: "Defence is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Sporting", values: [-0.8, 0.1, -18.0, -8.9, 4.3] },
    { opponent: "Maidenhead B", values: [5.3, 3.4, -17.4, -1.7, 3.9] },
    { opponent: "Southend", values: [-2.0, 1.6, -18.3, -9.3, 5.1] },
  ],
  matchNote: "Maidenhead B is the strongest match against the other outfield players. Sporting is the weakest.",
  context: "Points per 20 minutes, from three matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_otto_wolff_donitz: SeniorProfile = {
  name: "Otto Wolff-Donitz",
  shortName: "Otto",
  image: "/seniors/otto-wolff-donitz.webp",
  summary: "Passing and ball winning compare favourably. Dribbling, movement and defence trail the average.",
  attributes: [
    { label: "Passing", player: 11.27, average: 5.76 },
    { label: "Dribbling", player: -2.09, average: -0.94 },
    { label: "Movement", player: 16.04, average: 17.54 },
    { label: "Ball winning", player: 6.98, average: 6.46 },
    { label: "Defence", player: 8.11, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 5.51 },
    { label: "Dribbling", value: -1.15 },
    { label: "Movement", value: -1.50 },
    { label: "Ball winning", value: 0.52 },
    { label: "Defence", value: -3.06 },
    { label: "Shots", value: -1.15 },
    { label: "Net weighting", value: -3.67 },
  ],
  differenceNote: "Passing is the largest advantage. Net weighting is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Sporting", values: [5.4, 3.3, -1.7, 0.8, -1.7] },
    { opponent: "Maidenhead B", values: [18.0, -3.9, -1.5, -4.1, -2.3] },
    { opponent: "Southend", values: [-6.6, -2.9, -3.0, -2.2, -8.4] },
  ],
  matchNote: "Maidenhead B is the strongest match against the other outfield players. Southend is the weakest.",
  context: "Points per 20 minutes, from three matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_oscar_mcnally: SeniorProfile = {
  name: "Oscar McNally",
  shortName: "Oscar",
  image: "",
  summary: "Dribbling and movement compare favourably. Passing, ball winning and defence trail the average.",
  attributes: [
    { label: "Passing", player: 4.38, average: 5.76 },
    { label: "Dribbling", player: 0.00, average: -0.94 },
    { label: "Movement", player: 19.28, average: 17.54 },
    { label: "Ball winning", player: 5.96, average: 6.46 },
    { label: "Defence", player: 8.32, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -1.38 },
    { label: "Dribbling", value: 0.94 },
    { label: "Movement", value: 1.74 },
    { label: "Ball winning", value: -0.50 },
    { label: "Defence", value: -3.27 },
    { label: "Shots", value: -1.43 },
    { label: "Net weighting", value: -2.73 },
  ],
  differenceNote: "Movement is the largest advantage. Defence is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Sporting", values: [1.7, -1.0, 3.3, -9.4, -6.2] },
    { opponent: "Maidenhead B", values: [-2.6, 2.7, 0.2, 4.1, -3.1] },
  ],
  matchNote: "Maidenhead B is the strongest match against the other outfield players. Sporting is the weakest.",
  context: "Points per 20 minutes, from two matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_leo_young: SeniorProfile = {
  name: "Leo Young",
  shortName: "Leo",
  image: "/seniors/leo-young.webp",
  summary: "Movement and defence compare favourably. Passing, dribbling and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: 3.60, average: 5.76 },
    { label: "Dribbling", player: -1.35, average: -0.94 },
    { label: "Movement", player: 21.70, average: 17.54 },
    { label: "Ball winning", player: 2.49, average: 6.46 },
    { label: "Defence", player: 0.90, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -2.16 },
    { label: "Dribbling", value: -0.41 },
    { label: "Movement", value: 4.16 },
    { label: "Ball winning", value: -3.97 },
    { label: "Defence", value: 4.15 },
    { label: "Shots", value: -2.82 },
    { label: "Net weighting", value: -0.71 },
  ],
  differenceNote: "Movement is the largest advantage. Ball winning is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Maidenhead B", values: [-4.0, 2.7, 7.8, -1.8, 4.3] },
    { opponent: "Aztecs 01", values: [-4.7, -2.3, 2.1, -2.9, 3.6] },
  ],
  matchNote: "Maidenhead B is the strongest match against the other outfield players. Aztecs 01 is the weakest.",
  context: "Points per 20 minutes, from two matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_remy_ricketts: SeniorProfile = {
  name: "Remy Ricketts",
  shortName: "Remy",
  image: "/seniors/remy-ricketts.webp",
  summary: "Dribbling, movement and defence compare favourably. Passing and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: -2.08, average: 5.76 },
    { label: "Dribbling", player: 4.17, average: -0.94 },
    { label: "Movement", player: 18.75, average: 17.54 },
    { label: "Ball winning", player: 6.25, average: 6.46 },
    { label: "Defence", player: 2.08, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -7.84 },
    { label: "Dribbling", value: 5.11 },
    { label: "Movement", value: 1.21 },
    { label: "Ball winning", value: -0.21 },
    { label: "Defence", value: 2.97 },
    { label: "Shots", value: -3.11 },
    { label: "Net weighting", value: -2.35 },
  ],
  differenceNote: "Dribbling is the largest advantage. Passing is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Southend", values: [-12.4, 6.5, 0.5, -3.4, 3.4] },
  ],
  context: "Points per 20 minutes, from one match. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_wojciech_poplawski: SeniorProfile = {
  name: "Wojciech Poplawski",
  shortName: "Wojciech",
  image: "",
  summary: "Passing and defence compare favourably. Dribbling, movement and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: 15.84, average: 5.76 },
    { label: "Dribbling", player: -3.96, average: -0.94 },
    { label: "Movement", player: 10.89, average: 17.54 },
    { label: "Ball winning", player: 3.96, average: 6.46 },
    { label: "Defence", player: 3.96, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: 10.08 },
    { label: "Dribbling", value: -3.02 },
    { label: "Movement", value: -6.65 },
    { label: "Ball winning", value: -2.50 },
    { label: "Defence", value: 1.09 },
    { label: "Shots", value: -3.21 },
    { label: "Net weighting", value: 2.51 },
  ],
  differenceNote: "Passing is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Aztecs 01", values: [5.2, -3.8, -7.1, 0.6, 1.1] },
  ],
  context: "Points per 20 minutes, from one match. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_myloe_brown: SeniorProfile = {
  name: "Myloe Brown",
  shortName: "Myloe",
  image: "/seniors/myloe-brown.webp",
  summary: "Dribbling and defence compare favourably. Passing, movement and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: 4.76, average: 5.76 },
    { label: "Dribbling", player: 2.17, average: -0.94 },
    { label: "Movement", player: 8.48, average: 17.54 },
    { label: "Ball winning", player: 5.65, average: 6.46 },
    { label: "Defence", player: 4.38, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -1.00 },
    { label: "Dribbling", value: 3.11 },
    { label: "Movement", value: -9.06 },
    { label: "Ball winning", value: -0.81 },
    { label: "Defence", value: 0.67 },
    { label: "Shots", value: -2.58 },
    { label: "Net weighting", value: 3.00 },
  ],
  differenceNote: "Dribbling is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Portsmouth", values: [-9.8, -0.6, -7.8, -5.9, -1.2] },
    { opponent: "Peterborough", values: [0.9, 0.8, 0.0, 4.7, -2.1] },
    { opponent: "Wessex", values: [-3.0, -0.4, -2.0, 0.9, 0.8] },
  ],
  matchNote: "Peterborough is the strongest match against the other outfield players. Portsmouth is the weakest.",
  context: "Points per 20 minutes, from three matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_angelo_suleman: SeniorProfile = {
  name: "Angelo Suleman",
  shortName: "Angelo",
  image: "",
  summary: "Dribbling compares favourably. Passing, movement, ball winning and defence trail the average.",
  attributes: [
    { label: "Passing", player: 3.13, average: 5.76 },
    { label: "Dribbling", player: -0.15, average: -0.94 },
    { label: "Movement", player: 4.16, average: 17.54 },
    { label: "Ball winning", player: 4.16, average: 6.46 },
    { label: "Defence", player: 5.28, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -2.63 },
    { label: "Dribbling", value: 0.79 },
    { label: "Movement", value: -13.38 },
    { label: "Ball winning", value: -2.30 },
    { label: "Defence", value: -0.23 },
    { label: "Shots", value: -1.18 },
    { label: "Net weighting", value: -1.32 },
  ],
  differenceNote: "Dribbling is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Portsmouth", values: [-10.8, -4.8, -19.4, -1.4, 1.3] },
    { opponent: "Peterborough", values: [-4.1, -4.4, -4.9, -5.4, -4.3] },
    { opponent: "Wessex", values: [-2.6, 1.2, 0.0, 1.4, -2.5] },
  ],
  matchNote: "Wessex is the strongest match against the other outfield players. Portsmouth is the weakest.",
  context: "Points per 20 minutes, from three matches. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_freddie_morley: SeniorProfile = {
  name: "Freddie Morley",
  shortName: "Freddie",
  image: "/seniors/freddie-morley.webp",
  summary: "Dribbling and defence compare favourably. Passing, movement and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: 2.50, average: 5.76 },
    { label: "Dribbling", player: -0.50, average: -0.94 },
    { label: "Movement", player: 5.50, average: 17.54 },
    { label: "Ball winning", player: 2.50, average: 6.46 },
    { label: "Defence", player: 1.50, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -3.26 },
    { label: "Dribbling", value: 0.44 },
    { label: "Movement", value: -12.04 },
    { label: "Ball winning", value: -3.96 },
    { label: "Defence", value: 3.55 },
    { label: "Shots", value: -3.19 },
    { label: "Net weighting", value: -0.52 },
  ],
  differenceNote: "Defence is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Wessex", values: [0.3, -2.4, 0.9, -1.1, -0.4] },
  ],
  context: "Points per 20 minutes, from one match. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_adam_johnston: SeniorProfile = {
  name: "Adam Johnston",
  shortName: "Adam",
  image: "/seniors/adam-johnston.webp",
  summary: "Dribbling and defence compare favourably. Passing, movement and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: 2.00, average: 5.76 },
    { label: "Dribbling", player: 1.33, average: -0.94 },
    { label: "Movement", player: 3.33, average: 17.54 },
    { label: "Ball winning", player: 3.33, average: 6.46 },
    { label: "Defence", player: 0.67, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -3.76 },
    { label: "Dribbling", value: 2.27 },
    { label: "Movement", value: -14.21 },
    { label: "Ball winning", value: -3.13 },
    { label: "Defence", value: 4.38 },
    { label: "Shots", value: -5.19 },
    { label: "Net weighting", value: -1.55 },
  ],
  differenceNote: "Defence is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Wessex", values: [-0.3, -0.3, -1.6, -0.1, 0.5] },
  ],
  context: "Points per 20 minutes, from one match. Compared with 35 outfield players. Goalkeepers are not included.",
};

const p_ruben_crosby: SeniorProfile = {
  name: "Ruben Crosby",
  shortName: "Ruben",
  image: "",
  summary: "Dribbling and defence compare favourably. Passing, movement and ball winning trail the average.",
  attributes: [
    { label: "Passing", player: 1.29, average: 5.76 },
    { label: "Dribbling", player: 1.94, average: -0.94 },
    { label: "Movement", player: 2.58, average: 17.54 },
    { label: "Ball winning", player: 3.23, average: 6.46 },
    { label: "Defence", player: 0.00, average: 5.05, lowerIsBetter: true },
  ],
  differences: [
    { label: "Passing", value: -4.47 },
    { label: "Dribbling", value: 2.88 },
    { label: "Movement", value: -14.96 },
    { label: "Ball winning", value: -3.23 },
    { label: "Defence", value: 5.05 },
    { label: "Shots", value: -4.54 },
    { label: "Net weighting", value: -3.31 },
  ],
  differenceNote: "Defence is the largest advantage. Movement is the largest gap.",
  matchColumns: ["Passing", "Dribbling", "Movement", "Ball winning", "Defence"],
  matches: [
    { opponent: "Wessex", values: [-1.1, 0.4, -2.4, -0.2, 1.3] },
  ],
  context: "Points per 20 minutes, from one match. Compared with 35 outfield players. Goalkeepers are not included.",
};

const profiles: Record<string, SeniorProfile> = {
  "ewan-minter": p_ewan_minter,
  "troy-carruthers": p_troy_carruthers,
  "liam-o-donghue": p_liam_o_donghue,
  "paul-michael": p_paul_michael,
  "henrique-zangiacomi": p_henrique_zangiacomi,
  "llorenc-peirau": p_llorenc_peirau,
  "luke-money": p_luke_money,
  "lewis-watt": p_lewis_watt,
  "mckinley-wood": p_mckinley_wood,
  "thiago-cataldi": p_thiago_cataldi,
  "william-mazele": p_william_mazele,
  "rudi-phillips": p_rudi_phillips,
  "sam-malcolm": p_sam_malcolm,
  "alfie-ball": p_alfie_ball,
  "rory-bonner": p_rory_bonner,
  "jamie-butcher": p_jamie_butcher,
  "kylesh-danhawoor": p_kylesh_danhawoor,
  "dylan-danhawoor": p_dylan_danhawoor,
  "harry-herbert": p_harry_herbert,
  "jackson-morman": p_jackson_morman,
  "erfan-abbasi": p_erfan_abbasi,
  "jono-tyrrell": p_jono_tyrrell,
  "jude-o-brien": p_jude_o_brien,
  "odysseas-barroqueiro": p_odysseas_barroqueiro,
  "danial-amiri": p_danial_amiri,
  "issac-spencer": p_issac_spencer,
  "myloe-brown": p_myloe_brown,
  "otto-wolff-donitz": p_otto_wolff_donitz,
  "oscar-mcnally": p_oscar_mcnally,
  "leo-young": p_leo_young,
  "remy-ricketts": p_remy_ricketts,
  "ruben-crosby": p_ruben_crosby,
  "angelo-suleman": p_angelo_suleman,
  "wojciech-poplawski": p_wojciech_poplawski,
  "freddie-morley": p_freddie_morley,
  "adam-johnston": p_adam_johnston,
};

const portraitsWithoutProfile: Record<string, string> = {
  "cosmo-browne": "/seniors/cosmo-browne.webp",
};

export function seniorProfile(slug: string) {
  return profiles[slug] ?? null;
}

export function seniorPortrait(name: string) {
  const slug = name.includes(" ") ? seniorSlug(name) : name;
  return seniorProfile(slug)?.image || portraitsWithoutProfile[slug] || "";
}
