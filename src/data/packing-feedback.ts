import { isLeaderboardGoalkeeper, type PackingTotals } from "@/data/senior-leaderboard";
import { minimumSideGames, type SeniorSide } from "@/data/senior-teams";
import type { GoalContext } from "@/data/senior-ratings";

// Coaches can edit the two sentences for each stat. The report picks one.
// A higher count is the stronger game, except where lowerIsBetter is set.
// Those stats are the negative actions on the packing sheet, so fewer is the stronger game.

export type PackingFeedback = {
  stat: string;
  positive: string;
  development: string;
  lowerIsBetter?: boolean;
  value: (row: PackingTotals) => number;
};

export const packingFeedbackLibrary: PackingFeedback[] = [
  {
    stat: "Positive Passes",
    positive: "Consistently looks to play forward and break opposition lines with progressive passing.",
    development: "Look to play more forward passes and take opportunities to break opposition lines rather than always playing safely.",
    value: (row) => row.positivePasses,
  },
  {
    stat: "Negative Passes",
    lowerIsBetter: true,
    positive: "Shows good awareness of retaining possession and recycling the ball when forward options are not available.",
    development: "Improve decision-making in possession by looking after the ball and avoiding unnecessary backwards or sideways passes.",
    value: (row) => row.negativePasses,
  },
  {
    stat: "Negative Dribbles",
    lowerIsBetter: true,
    positive: "Makes sensible decisions when dribbling and avoids taking unnecessary risks in possession.",
    development: "Improve ball retention by recognising when to release the ball rather than dribbling into pressure and losing possession.",
    value: (row) => row.negativeDribbles,
  },
  {
    stat: "Positive Dribbles",
    positive: "Shows confidence and ability to beat opponents when driving forward with the ball.",
    development: "Look to be more positive when receiving possession, taking on opponents and driving into attacking spaces.",
    value: (row) => row.positiveDribbles,
  },
  {
    stat: "Positive Interceptions",
    positive: "Reads the game well, anticipates opposition passes and regularly wins possession through interceptions.",
    development: "Improve defensive awareness by anticipating passing options and positioning yourself to intercept the ball.",
    value: (row) => row.positiveInvolvement ?? 0,
  },
  {
    stat: "Negative Tackles",
    lowerIsBetter: true,
    positive: "Shows good defensive discipline, timing challenges well and avoiding unnecessary fouls or missed tackles.",
    development: "Improve tackling technique and timing, staying on your feet and choosing the right moment to challenge.",
    value: (row) => row.negativeTackles ?? 0,
  },
  {
    stat: "Following Runners",
    lowerIsBetter: true,
    positive: "Shows excellent defensive awareness by tracking opponents' movements and preventing them from receiving in dangerous areas.",
    development: "Improve awareness away from the ball by tracking opposition runners and preventing them from getting in behind.",
    value: (row) => row.negativeRuns,
  },
];

export type CoachFeedbackLine = {
  stat: string;
  tone: "positive" | "development";
  text: string;
  gap: number;
};

export type PackingCoachReport = {
  overview: string;
  strength: string;
  development: string;
  nextStep: string;
};

export const goalsFeedback = {
  stat: "Goals",
  positive: "Shows a good attacking instinct, getting into goalscoring positions and taking opportunities to finish.",
  development: "Look to be more involved in attacking areas, make more forward runs and take opportunities to get shots away.",
};

export function packingCoachReport(
  name: string,
  side: SeniorSide,
  totals: readonly PackingTotals[],
  goals: GoalContext | null,
): PackingCoachReport | null {
  const keeper = isLeaderboardGoalkeeper(name);
  const squad = totals.filter(
    (row) => row.side === side && row.matches >= minimumSideGames && row.time > 0 && isLeaderboardGoalkeeper(row.name) === keeper,
  );
  const player = squad.find((row) => row.name === name);
  if (!player || squad.length < 2) return null;
  const lines = packingFeedbackLibrary.map((item) => {
    const rate = (row: PackingTotals) => item.value(row) / row.time;
    const playerRate = rate(player);
    const average = squad.reduce((sum, row) => sum + rate(row), 0) / squad.length;
    const behind = item.lowerIsBetter ? playerRate - average : average - playerRate;
    const ahead = behind <= 0;
    return {
      stat: item.stat,
      tone: ahead ? ("positive" as const) : ("development" as const),
      text: ahead ? item.positive : item.development,
      gap: behind / Math.max(Math.abs(average), 0.25),
    };
  });
  const goal = goalsLine(goals);
  const all = goal ? [...lines, goal] : lines;
  const strengths = all.filter((line) => line.tone === "positive").sort((left, right) => left.gap - right.gap);
  const developing = all.filter((line) => line.tone === "development").sort((left, right) => right.gap - left.gap);
  const next = developing[0];
  const rest = developing.slice(1);
  const leadStrength = strengths[0]?.stat.toLowerCase();
  const overview = [
    `This report looks at your ${side} games, set against the other ${keeper ? "goalkeepers" : "outfield players"} on that side.`,
    leadStrength ? `The strongest part of this packing is ${leadStrength}.` : "None of these packing areas sit ahead of the group yet.",
    next ? `The next step is ${next.stat.toLowerCase()}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
  return {
    overview,
    strength: strengths.length > 0 ? strengths.map((line) => line.text).join(" ") : "None of these packing areas sit ahead of the group yet.",
    development:
      rest.length > 0
        ? rest.map((line) => line.text).join(" ")
        : next
          ? "The area to develop is the next step."
          : "Nothing in these packing areas sits behind the group.",
    nextStep: next?.text ?? "Hold this level, and pick one action in the next match to make sharper.",
  };
}

function goalsLine(goals: GoalContext | null): CoachFeedbackLine | null {
  if (!goals) return null;
  const behind = goals.average - goals.total;
  const ahead = behind <= 0;
  return {
    stat: goalsFeedback.stat,
    tone: ahead ? "positive" : "development",
    text: ahead ? goalsFeedback.positive : goalsFeedback.development,
    gap: ahead ? 0 : behind / Math.max(goals.average, 1),
  };
}
