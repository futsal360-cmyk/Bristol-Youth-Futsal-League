import type { SeniorProfile } from "@/data/senior-profiles";
import { ratingGroups, type GoalContext, type SeniorRatings } from "@/data/senior-ratings";
import type { PlayerOfTheMonth } from "@/data/senior-teams";
import type { FullTimeRecord } from "@/lib/fulltime";
import type { NationalLeagueRecord } from "@/lib/national-league";

export type CoachReport = {
  overview: string;
  improve: string;
  strengths: string;
  development: string | null;
};

const clearGap = 1;

const coaching: Record<string, { low: string; high: string }> = {
  Passing: {
    low: "Passes are going astray more often than the players around you. See the teammate before the ball arrives, and play the simple pass when you are closed down.",
    high: "You find teammates more reliably than the players around you. Keep playing the pass early, and use it to start the next move rather than holding the ball.",
  },
  Dribbling: {
    low: "Dribbles are being lost. Take a player on only when you have space beside you, and use a pass or a protecting touch when two defenders are close.",
    high: "You keep the ball and beat players more often than the group. Draw the defender, then give the pass. You do not need to take on a second player every time.",
  },
  Movement: {
    low: "You are not getting on the ball in useful spots as often as the others. Check your shoulder, step off your marker, and time the run so the passer has a target.",
    high: "You get into positions to receive more often than the group. Keep showing between defenders, and arrive late into the box when the cross or the through ball is coming.",
  },
  "Ball winning": {
    low: "You are not winning the ball back, or joining the attack, as often as the group. Close the space as soon as your team loses it, then get near the player who wins it so the attack can start.",
    high: "You win the ball and get involved in attacks more than the players around you. Stay connected to the press so a regain becomes the next pass forward.",
  },
  Defence: {
    low: "Defensive actions are giving the ball away. Stay on your feet, delay the attacker, and step in only when you can win the ball.",
    high: "Your defending is cleaner than the group. You give the ball away less when you step in. Keep that distance, and tackle when the ball is there to be won.",
  },
  Shots: {
    low: "You are shooting less than the players around you. When you arrive with a sight of goal, strike it. An extra touch is letting the chance go.",
    high: "You are getting shots away more often than the group. Keep choosing the moment the goal is open, and keep the shot low.",
  },
};

function setting(profile: SeniorProfile | null, side: string) {
  if (!profile?.context) return `This report is about your ${side} games.`;
  return `This report looks at your ${side} games, set against the other outfield players in the same side. A short appearance is judged the same way as a full game.`;
}

function ratingSentence(value: number) {
  if (value >= 8) return "Your match rating is at a high level. Keep the habits from those games.";
  if (value >= 7) return "Your match rating is at a good level across these games.";
  if (value >= 6) return "Your match rating gives you a base. The notes below are where the next gains are.";
  return "Your match rating is below where it can be. The work below is how you climb.";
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
  const overviewParts = [setting(profile, side)];
  if (matchRating != null) overviewParts.push(ratingSentence(matchRating));
  if (ratings && teamAverage) {
    const gap = ratings.overall - teamAverage.overall;
    const place = gap >= 3 ? "ahead of" : gap <= -3 ? "behind" : "close to";
    overviewParts.push(`Your all-round game is ${place} the ${averageLabel.toLowerCase()}.`);
  } else if (ratings) {
    overviewParts.push("Your all-round game is on the record for these matches.");
  }

  const competition: string[] = [];
  if (!recordUnavailable && record && record.appearances > 0) {
    competition.push(record.goals > 0 ? "You have been scoring in the National Futsal Series." : "You have been playing in the National Futsal Series.");
  }
  if (!leagueUnavailable && league) {
    const lines = league.lines.filter((line) => line.appearances > 0 || line.goals > 0);
    const appearances = lines.reduce((sum, line) => sum + line.appearances, 0);
    const scored = lines.reduce((sum, line) => sum + line.goals, 0);
    if (appearances > 0 || scored > 0) {
      competition.push(scored > 0 ? "You have been scoring in the National Futsal League." : "You have been playing in the National Futsal League.");
    }
  }
  if (competition.length > 0) overviewParts.push(competition.join(" "));

  const behindGoals = Boolean(goals && goals.total + 0.05 < goals.average);
  const aheadGoals = Boolean(goals && goals.total > goals.average + 0.05);
  const weak = selectDifferences(profile?.differences ?? [], "low");
  const strong = selectDifferences(profile?.differences ?? [], "high");
  if (!profile && ratings && teamAverage) {
    for (const group of ratingGroups) {
      const gap = ratings[group.key] - teamAverage[group.key];
      if (gap <= -5) weak.push({ label: group.label, value: gap, mark: true, player: ratings[group.key], average: teamAverage[group.key] });
      if (gap >= 5) strong.push({ label: group.label, value: gap, mark: true, player: ratings[group.key], average: teamAverage[group.key] });
    }
  }

  const improve = writeParagraph(
    "improve",
    weak,
    behindGoals && !weak.some((row) => row.label === "Shots")
      ? "The goals are the other piece. You are behind the players around you. Arrive in the box earlier, and finish the first chance."
      : behindGoals
        ? "The goal return follows that. You are behind the players around you."
        : "",
    disciplineSentence(record, recordUnavailable, league, leagueUnavailable, weak.some((row) => row.label === "Defence")),
  );
  const awardSentence =
    awards.length === 0
      ? ""
      : `You were player of the month for ${awards.map((award) => award.label.replace(/\s+\d{4}$/, "")).join(" and ")}. Take the same decisions into the next games.`;
  const strengths = writeParagraph(
    "keep",
    strong,
    aheadGoals && !strong.some((row) => row.label === "Shots")
      ? "The goals back that up. You are ahead of the players around you. Keep attacking the spaces those goals came from."
      : aheadGoals
        ? "Those shots are counting. You are ahead of the players around you."
        : "",
    awardSentence,
  );

  return { overview: overviewParts.join(" "), improve, strengths, development: recentDevelopment(profile) };
}

type Gap = { label: string; value: number; mark?: boolean; player?: number; average?: number };

function selectDifferences(rows: { label: string; value: number }[], direction: "low" | "high"): Gap[] {
  const clear = rows.filter((row) => (direction === "low" ? row.value <= -clearGap : row.value >= clearGap));
  const chosen = clear.length > 0 ? clear : nearestDifference(rows, direction);
  return [...chosen].sort((left, right) => (direction === "low" ? left.value - right.value : right.value - left.value));
}

function nearestDifference(rows: { label: string; value: number }[], direction: "low" | "high"): Gap[] {
  const sorted = [...rows].sort((left, right) => (direction === "low" ? left.value - right.value : right.value - left.value));
  const nearest = sorted[0];
  if (!nearest) return [];
  if (direction === "low" && nearest.value < 0) return [nearest];
  if (direction === "high" && nearest.value > 0) return [nearest];
  return [];
}

function writeParagraph(kind: "improve" | "keep", gaps: Gap[], extra: string, closing: string) {
  const sentences = gaps.map((gap, index) => gapSentence(kind, gap, index === 0));
  if (extra) sentences.push(extra);
  if (closing) sentences.push(closing);
  if (sentences.length === 0) {
    return kind === "improve"
      ? "Nothing in these games sits clearly behind the group. Hold that level, and pick one action each match to make sharper."
      : "Nothing in these games sits clearly ahead of the group yet. Pick one area from your recent matches and turn it into a habit.";
  }
  return sentences.join(" ");
}

function gapSentence(kind: "improve" | "keep", gap: Gap, first: boolean) {
  const behind = gap.value < 0;
  const advice = coaching[gap.label];
  const body = advice ? (behind ? advice.low : advice.high) : behind ? "This part of your game is behind the players around you." : "This part of your game is ahead of the players around you.";
  const lead = first ? "" : kind === "improve" ? `Also look at your ${gap.label.toLowerCase()}. ` : gap.label === "Shots" ? "Shots are another strength. " : `Your ${gap.label.toLowerCase()} is another strength. `;
  return `${lead}${body}`;
}

const recentKeep: Record<string, string> = {
  Passing: "Keep playing the pass early, the way you did in those games.",
  Dribbling: "Take the dribble on when the space is there, as you did in those games.",
  Movement: "Keep making the runs that got you on the ball in those games.",
  "Ball winning": "Keep arriving to win the ball and join the attack, as you did in those games.",
  Defence: "Keep the cleaner defending from those games.",
  Shots: "Keep taking the shot when the goal is open, as you did in those games.",
};

function recentDevelopment(profile: SeniorProfile | null) {
  if (!profile) return null;
  const columns = profile.matchColumns;
  const played = profile.matches.filter((match) => match.values.length === columns.length);
  const ordered = played.every((match) => match.date)
    ? [...played].sort((left, right) => (left.date ?? "").localeCompare(right.date ?? "") || left.opponent.localeCompare(right.opponent))
    : played;
  if (ordered.length < 3) return null;
  const recent = ordered.slice(-2);
  const earlier = ordered.slice(0, -2);
  const mean = (rows: typeof ordered, index: number) => rows.reduce((sum, row) => sum + (row.values[index] ?? 0), 0) / rows.length;
  const improved = columns.flatMap((label, index) => {
    const change = mean(recent, index) - mean(earlier, index);
    return change >= 0.5 ? [{ label, change }] : [];
  });
  improved.sort((left, right) => right.change - left.change);
  const recentRatings = recent.flatMap((match) => (match.rating == null ? [] : [match.rating]));
  const earlierRatings = earlier.flatMap((match) => (match.rating == null ? [] : [match.rating]));
  const ratingUp =
    recentRatings.length === recent.length &&
    earlierRatings.length > 0 &&
    recentRatings.reduce((sum, value) => sum + value, 0) / recentRatings.length - earlierRatings.reduce((sum, value) => sum + value, 0) / earlierRatings.length >= 0.3;
  if (improved.length === 0 && !ratingUp) return null;
  const opponents = recent.map((match) => match.opponent).join(" and ");
  const sentences: string[] = [];
  if (improved.length > 0) {
    const names = improved.map((row) => row.label.toLowerCase());
    const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
    const verb = improved.length === 1 ? "is" : "are";
    sentences.push(`In your last two games, against ${opponents}, your ${list} ${verb} up on the games before them.`);
    const lead = improved[0];
    if (lead && improved.length > 1) sentences.push(`${lead.label} is the clearest step.`);
    for (const row of improved) {
      if ((profile.differences ?? []).some((difference) => difference.label === row.label && difference.value >= clearGap)) continue;
      const keep = recentKeep[row.label];
      if (keep) sentences.push(keep);
    }
  }
  if (ratingUp) {
    sentences.push(
      improved.length > 0
        ? "Your match rating in those two games is higher as well."
        : `In your last two games, against ${opponents}, your match rating is up on the games before them. Keep the decisions from those matches.`,
    );
  }
  return sentences.join(" ");
}

function disciplineSentence(
  record: FullTimeRecord | null,
  recordUnavailable: boolean,
  league: NationalLeagueRecord | null,
  leagueUnavailable: boolean,
  defenceAlreadyCovered: boolean,
) {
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
  if (cards.yellow < 2 && cards.red === 0) return "";
  const shown = cards.red > 0 ? "Yellow and red cards are showing up in the official record." : "Yellow cards are showing up in the official record.";
  if (defenceAlreadyCovered) return `${shown} Those defensive moments need to stay clean.`;
  return `${shown} Stay on your feet in the tackle, and keep your arms down when you are tight to an opponent.`;
}
