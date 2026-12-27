import { seniorProfile, type SeniorProfile } from "@/data/senior-profiles";
import { isSeniorGoalkeeper, officialSideRecord, type SeniorSide } from "@/data/senior-teams";
import { seniorPlayers, seniorSlug, type SeniorPlayerName } from "@/data/seniors";
import { fullTimeRecord, type FullTimeSquad } from "@/lib/fulltime";
import { leagueTotal, nationalLeagueRecord, type NationalLeagueSquad } from "@/lib/national-league";

export type SeniorRatings = {
  passing: number;
  dribbling: number;
  shooting: number;
  movement: number;
  ballWinning: number;
  defence: number;
  decisionMaking: number | null;
  overall: number;
  basis: "comparison" | "series" | "estimate";
};

export type GoalContext = {
  total: number;
  average: number;
};

const averageScore = 75;
const youthAverageScore = 82;
const pointsPerGoal = 0.5;
const spread = 1.5;

function clamp(value: number, floor = 40) {
  return Math.min(99, Math.max(floor, value));
}

function spreadFromAverage(value: number) {
  return clamp(Math.round(averageScore + (value - averageScore) * spread));
}

function finish(
  passing: number,
  dribbling: number,
  shooting: number,
  movement: number,
  ballWinning: number,
  defence: number,
  decisionMaking: number | null,
  basis: SeniorRatings["basis"],
): SeniorRatings {
  const scores = [passing, dribbling, shooting, movement, ballWinning, defence, decisionMaking].filter((value) => value != null);
  const overall = Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length);
  return { passing, dribbling, shooting, movement, ballWinning, defence, decisionMaking, overall, basis };
}

function rate(
  passing: number,
  dribbling: number,
  movement: number,
  ballWinning: number,
  defence: number,
  basis: SeniorRatings["basis"],
  decisionMaking = averageScore,
): SeniorRatings {
  return finish(
    spreadFromAverage(passing),
    spreadFromAverage(dribbling),
    averageScore,
    spreadFromAverage(movement),
    spreadFromAverage(ballWinning),
    spreadFromAverage(defence),
    spreadFromAverage(decisionMaking),
    basis,
  );
}

function againstAverage(advantage: number, youth = false) {
  const average = youth ? youthAverageScore : averageScore;
  return clamp(Math.round(average + advantage * spread), youth ? 55 : 40);
}

export function ratingAverageScore(youth = false) {
  return youth ? youthAverageScore : averageScore;
}

const sheets: Partial<Record<SeniorPlayerName, SeniorRatings>> = {
  "Sam Malcolm": rate(76, 80, 84, 60, 55, "series"),
  "Luke Money": rate(73, 75, 77, 62, 58, "series"),
  "Rudi Phillips": rate(71, 74, 76, 63, 59, "series"),
  "Lewis Watt": rate(72, 67, 69, 73, 71, "series"),
  "Alfie Ball": rate(71, 63, 65, 75, 77, "series"),
  "Llorenc Peirau": rate(69, 72, 70, 65, 58, "series"),
  "Mckinley Wood": rate(63, 61, 64, 68, 70, "series"),
  "Thiago Cataldi": rate(67, 69, 71, 57, 54, "series"),
  "Paul Michael": rate(65, 59, 61, 67, 69, "series"),
  "William Mazele": rate(64, 62, 66, 61, 63, "series"),
  "Cosmo Browne": rate(66, 72, 75, 54, 50, "series"),
  "Wojciech Poplawski": rate(62, 65, 67, 56, 53, "series"),
  "Kylesh Danhawoor": rate(59, 61, 63, 58, 57, "series"),
  "Troy Carruthers": rate(72, 68, 66, 74, 76, "estimate"),
  "Ewan Minter": rate(70, 66, 68, 72, 74, "estimate"),
  "Sam Andrews": rate(70, 66, 67, 69, 71, "estimate"),
  "Rory Bonner": rate(67, 64, 65, 71, 73, "estimate"),
  "Liam O'Donghue": rate(68, 70, 72, 64, 60, "estimate"),
  "Jono Tyrrell": rate(67, 65, 66, 70, 72, "estimate"),
  "Angelo Suleman": rate(68, 65, 66, 70, 72, "estimate"),
  "Odysseas Barroqueiro": rate(71, 73, 74, 62, 59, "estimate"),
  "Mo Al Ghanim": rate(66, 64, 65, 69, 71, "estimate"),
  "Erfan Abbasi": rate(69, 71, 68, 63, 60, "estimate"),
  "Adam Johnston": rate(65, 63, 64, 68, 70, "estimate"),
  "Otto Wolff-Donitz": rate(67, 69, 70, 62, 59, "estimate"),
  "Danial Amiri": rate(65, 68, 66, 64, 63, "estimate"),
  "Sam Opeseitan": rate(68, 70, 71, 60, 57, "estimate"),
  "Remy Ricketts": rate(66, 68, 67, 63, 61, "estimate"),
  "Mashal Zurmaty": rate(64, 62, 63, 66, 68, "estimate"),
  "Oscar McNally": rate(63, 61, 64, 67, 69, "estimate"),
  "Harry Herbert": rate(66, 64, 67, 63, 62, "estimate"),
  "Jackson Morman": rate(64, 67, 69, 61, 58, "estimate"),
  "Ruben Crosby": rate(64, 66, 69, 61, 58, "estimate"),
  "Jude O'Brien": rate(63, 66, 70, 60, 57, "estimate"),
  "Issac Spencer": rate(62, 65, 68, 59, 56, "estimate"),
  "Freddie Morley": rate(62, 64, 66, 60, 59, "estimate"),
  "Myloe Brown": rate(61, 64, 66, 60, 58, "estimate"),
  "Dylan Danhawoor": rate(60, 63, 65, 58, 56, "estimate"),
  "Leo Young": rate(60, 63, 65, 58, 55, "estimate"),
};

export const ratingGroups = [
  { key: "passing", label: "Passing", short: "PAS" },
  { key: "dribbling", label: "Dribbling", short: "DRI" },
  { key: "shooting", label: "Shooting", short: "SHO" },
  { key: "movement", label: "Movement", short: "MOV" },
  { key: "ballWinning", label: "Ball winning", short: "WIN" },
  { key: "defence", label: "Defence", short: "DEF" },
  { key: "decisionMaking", label: "Decision making", short: "DEC" },
] as const;

function comparisonRatings(name: string, override?: SeniorProfile | null, useStored = true): SeniorRatings | null {
  const profile = override ?? (useStored ? seniorProfile(seniorSlug(name)) : null);
  if (!profile?.attributes.some((row) => row.label === "Passing")) return null;
  const youth = Boolean(profile.youth);
  const advantage = (label: string) => {
    const diff = profile.differences.find((row) => row.label === label);
    if (diff) return diff.value;
    const row = profile.attributes.find((item) => item.label === label);
    if (!row) return 0;
    return row.lowerIsBetter ? row.average - row.player : row.player - row.average;
  };
  return finish(
    againstAverage(advantage("Passing"), youth),
    againstAverage(advantage("Dribbling"), youth),
    againstAverage(advantage("Shots"), youth),
    againstAverage(advantage("Movement"), youth),
    againstAverage(advantage("Ball winning"), youth),
    againstAverage(advantage("Defence"), youth),
    profile.attributes.some((row) => row.label === "Decision making") && !isSeniorGoalkeeper(profile.name)
      ? againstAverage(advantage("Decision making"), youth)
      : null,
    "comparison",
  );
}

export function averageSeniorRatings(rows: SeniorRatings[]): SeniorRatings | null {
  if (rows.length === 0) return null;
  const mean = (key: (typeof ratingGroups)[number]["key"]) => {
    const values = rows.flatMap((row) => {
      const value = row[key];
      return value == null ? [] : [value];
    });
    if (values.length === 0) return null;
    return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
  };
  const score = (key: Exclude<(typeof ratingGroups)[number]["key"], "decisionMaking">) => mean(key) ?? averageScore;
  return finish(score("passing"), score("dribbling"), score("shooting"), score("movement"), score("ballWinning"), score("defence"), mean("decisionMaking"), "comparison");
}

export function compareSnapshot(name: string, goals: GoalContext | null = null, profile?: SeniorProfile | null, useStored = true) {
  const ratings = seniorRatings(name, goals, profile, useStored);
  if (!ratings) return null;
  return {
    name,
    overall: ratings.overall,
    marks: ratingGroups.flatMap((group) => {
      const value = ratings[group.key];
      return value == null ? [] : [{ key: group.key, label: group.label, short: group.short, value }];
    }),
  };
}

export function seniorRatings(
  name: string,
  goals: GoalContext | null = null,
  profile?: SeniorProfile | null,
  useStored = true,
): SeniorRatings | null {
  const base = comparisonRatings(name, profile, useStored) ?? (useStored ? (sheets[name as SeniorPlayerName] ?? null) : null);
  if (!base || !goals) return base;
  const shooting = clamp(Math.round((base.shooting + (goals.total - goals.average) * pointsPerGoal) * 10) / 10);
  return finish(base.passing, base.dribbling, shooting, base.movement, base.ballWinning, base.defence, base.decisionMaking, base.basis);
}

function goalTotal(squad: FullTimeSquad | null, leagueSquad: NationalLeagueSquad | null, name: string, side?: SeniorSide) {
  if (side) {
    const record = officialSideRecord(name, side, squad, leagueSquad);
    return record ? record.goals : null;
  }
  const series = fullTimeRecord(squad, name);
  const league = nationalLeagueRecord(leagueSquad, name);
  if (!series && !league) return null;
  return (series?.goals ?? 0) + (league ? leagueTotal(league).goals : 0);
}

export function seniorGoalContext(
  squad: FullTimeSquad | null,
  leagueSquad: NationalLeagueSquad | null,
  name: string,
  peers: readonly string[] = seniorPlayers,
  side?: SeniorSide,
): GoalContext | null {
  const totals = peers.flatMap((player) => {
    const total = goalTotal(squad, leagueSquad, player, side);
    return total === null ? [] : [total];
  });
  const total = goalTotal(squad, leagueSquad, name, side);
  if (total === null || totals.length === 0) return null;
  return { total, average: totals.reduce((sum, value) => sum + value, 0) / totals.length };
}

export function ratingBand(value: number) {
  if (value >= 85) return "#3ddc6a";
  if (value >= 78) return "#8fd14f";
  if (value >= 72) return "#e6c15a";
  if (value >= 60) return "#e08a3c";
  return "#e05a4f";
}

export function matchRatingColor(value: number) {
  if (value >= 8) return "#3ddc6a";
  if (value >= 7) return "#8fd14f";
  if (value >= 6) return "#e6c15a";
  if (value >= 5) return "#e08a3c";
  return "#e05a4f";
}

export function matchRatingText(value: number) {
  return value.toFixed(1);
}

export function attributeRatingText(value: number) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}
