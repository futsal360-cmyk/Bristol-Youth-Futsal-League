import type { SeniorProfile } from "@/data/senior-profiles";
import { ratingGroups, type GoalContext, type SeniorRatings } from "@/data/senior-ratings";
import type { PlayerOfTheMonth } from "@/data/senior-teams";
import type { FullTimeRecord } from "@/lib/fulltime";
import type { NationalLeagueRecord } from "@/lib/national-league";

export type CoachPoint = {
  title: string;
  detail: string;
};

export type CoachReport = {
  overview: string;
  improve: CoachPoint[];
  strengths: CoachPoint[];
};

const clearGap = 1;

function points(value: number) {
  return Math.abs(value).toFixed(2);
}

function packingSentence(label: string, value: number, side: string) {
  const direction = value >= 0 ? "above" : "below";
  return `Your ${label.toLowerCase()} is ${points(value)} per 20 minutes ${direction} the ${side} outfield average.`;
}

export function coachReport({
  profile,
  ratings,
  teamAverage,
  averageLabel,
  record,
  recordUnavailable,
  league,
  leagueUnavailable,
  goals,
  side,
  matchRating,
  awards,
}: {
  profile: SeniorProfile | null;
  ratings: SeniorRatings | null;
  teamAverage: SeniorRatings | null;
  averageLabel: string;
  record: FullTimeRecord | null;
  recordUnavailable: boolean;
  league: NationalLeagueRecord | null;
  leagueUnavailable: boolean;
  goals: GoalContext | null;
  side: string;
  matchRating: number | null;
  awards: PlayerOfTheMonth[];
}): CoachReport {
  const overview: string[] = [];
  if (profile?.context) overview.push(profile.context);
  if (profile?.differenceNote) overview.push(profile.differenceNote);
  if (matchRating != null) overview.push(`Match rating averages ${matchRating.toFixed(1)}.`);
  if (ratings && teamAverage) {
    overview.push(`The overall attribute mark is ${ratings.overall}, against ${averageLabel.toLowerCase()} of ${teamAverage.overall}.`);
  } else if (ratings) {
    overview.push(`The overall attribute mark is ${ratings.overall}.`);
  }
  if (!recordUnavailable && record && record.appearances > 0) {
    const assists = record.assists > 0 ? `, ${record.assists} assists` : "";
    overview.push(`National Futsal Series: ${record.appearances} appearances, ${record.goals} goals${assists}.`);
  }
  if (!leagueUnavailable && league) {
    const lines = league.lines.filter((line) => line.appearances > 0 || line.goals > 0);
    const appearances = lines.reduce((sum, line) => sum + line.appearances, 0);
    const scored = lines.reduce((sum, line) => sum + line.goals, 0);
    if (appearances > 0 || scored > 0) overview.push(`National Futsal League: ${appearances} appearances, ${scored} goals.`);
  }
  if (goals) overview.push(`${goals.total} official goals, against a group average of ${goals.average.toFixed(1)}.`);
  if (awards.length > 0) {
    overview.push(`Player of the month: ${awards.map((award) => award.label).join(", ")}.`);
  }
  if (profile?.development?.note) overview.push(profile.development.note);
  if (overview.length === 0) {
    overview.push(`There is not enough recorded packing or competition data for ${side} to write an overview yet.`);
  }

  const improve: CoachPoint[] = [];
  const strengths: CoachPoint[] = [];
  const differences = profile?.differences ?? [];
  for (const row of [...differences].sort((left, right) => left.value - right.value)) {
    if (row.value <= -clearGap) improve.push({ title: row.label, detail: packingSentence(row.label, row.value, side) });
  }
  for (const row of [...differences].sort((left, right) => right.value - left.value)) {
    if (row.value >= clearGap) strengths.push({ title: row.label, detail: packingSentence(row.label, row.value, side) });
  }
  if (differences.length > 0 && improve.length === 0 && strengths.length === 0) {
    const lowest = [...differences].sort((left, right) => left.value - right.value)[0];
    const highest = [...differences].sort((left, right) => right.value - left.value)[0];
    if (lowest && lowest.value < 0) improve.push({ title: lowest.label, detail: packingSentence(lowest.label, lowest.value, side) });
    if (highest && highest.value > 0) strengths.push({ title: highest.label, detail: packingSentence(highest.label, highest.value, side) });
  }

  if (!profile && ratings && teamAverage) {
    for (const group of ratingGroups) {
      const gap = ratings[group.key] - teamAverage[group.key];
      const detail = `Your ${group.label.toLowerCase()} mark is ${ratings[group.key]}, against ${averageLabel.toLowerCase()} of ${teamAverage[group.key]}.`;
      if (gap <= -5) improve.push({ title: group.label, detail });
      if (gap >= 5) strengths.push({ title: group.label, detail });
    }
  }

  if (profile?.development) {
    for (const row of profile.development.rows) {
      const detail = `${row.label} moved from ${row.first.toFixed(2)} to ${row.latest.toFixed(2)}.`;
      if (row.improved) strengths.push({ title: row.label, detail });
      else improve.push({ title: row.label, detail });
    }
  }

  if (goals && goals.total + 0.05 < goals.average) {
    improve.push({
      title: "Goals",
      detail: `${goals.total} official goals, below the group average of ${goals.average.toFixed(1)}.`,
    });
  }
  if (goals && goals.total > goals.average + 0.05) {
    strengths.push({
      title: "Goals",
      detail: `${goals.total} official goals, above the group average of ${goals.average.toFixed(1)}.`,
    });
  }

  const cards = { yellow: 0, red: 0 };
  if (!recordUnavailable && record) {
    cards.yellow += record.yellow;
    cards.red += record.red;
  }
  if (!leagueUnavailable && league) {
    for (const line of league.lines) {
      cards.yellow += line.yellowCards;
      cards.red += line.secondYellows + line.straightReds;
    }
  }
  if (cards.yellow >= 2 || cards.red > 0) {
    improve.push({
      title: "Discipline",
      detail: `Official records show ${cards.yellow} yellow cards and ${cards.red} red cards.`,
    });
  }

  for (const award of awards) {
    strengths.push({
      title: award.label,
      detail: `Player of the month from ${award.games} games, with a match rating of ${award.average.toFixed(1)}.`,
    });
  }

  if (improve.length === 0) {
    improve.push({
      title: "No clear gap",
      detail: "Nothing in the recorded packing or official figures sits clearly below the comparison.",
    });
  }
  if (strengths.length === 0) {
    strengths.push({
      title: "No clear lead",
      detail: "Nothing in the recorded packing or official figures sits clearly above the comparison.",
    });
  }

  return { overview: overview.join(" "), improve, strengths };
}
