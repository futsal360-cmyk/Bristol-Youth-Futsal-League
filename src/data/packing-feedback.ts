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
};

export const goalsFeedback = {
  stat: "Goals",
  positive: "Shows a good attacking instinct, getting into goalscoring positions and taking opportunities to finish.",
  development: "Look to be more involved in attacking areas, make more forward runs and take opportunities to get shots away.",
};

export function packingCoachFeedback(
  name: string,
  side: SeniorSide,
  totals: readonly PackingTotals[],
  goals: GoalContext | null,
): CoachFeedbackLine[] {
  const keeper = isLeaderboardGoalkeeper(name);
  const squad = totals.filter(
    (row) => row.side === side && row.matches >= minimumSideGames && row.time > 0 && isLeaderboardGoalkeeper(row.name) === keeper,
  );
  const player = squad.find((row) => row.name === name);
  if (!player || squad.length < 2) return goalsLine(goals);
  const lines = packingFeedbackLibrary.map((item) => {
    const rate = (row: PackingTotals) => item.value(row) / row.time;
    const playerRate = rate(player);
    const average = squad.reduce((sum, row) => sum + rate(row), 0) / squad.length;
    const ahead = item.lowerIsBetter ? playerRate <= average : playerRate >= average;
    return {
      stat: item.stat,
      tone: ahead ? ("positive" as const) : ("development" as const),
      text: ahead ? item.positive : item.development,
    };
  });
  return [...lines, ...goalsLine(goals)];
}

function goalsLine(goals: GoalContext | null): CoachFeedbackLine[] {
  if (!goals) return [];
  const ahead = goals.total >= goals.average;
  return [
    {
      stat: goalsFeedback.stat,
      tone: ahead ? "positive" : "development",
      text: ahead ? goalsFeedback.positive : goalsFeedback.development,
    },
  ];
}
