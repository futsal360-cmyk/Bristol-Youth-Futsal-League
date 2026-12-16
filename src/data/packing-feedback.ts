import { isLeaderboardGoalkeeper, type PackingTotals } from "@/data/senior-leaderboard";
import { minimumSideGames, type SeniorSide } from "@/data/senior-teams";
import type { GoalContext } from "@/data/senior-ratings";

// Coaches can edit the wording for each stat. The report uses at most three
// ideas in a section and joins them into sentences for the player.
// A higher count is the stronger game, except where lowerIsBetter is set.
// Those stats are the negative actions on the packing sheet, so fewer is the stronger game.

export type PackingFeedback = {
  stat: string;
  standsOut: string;
  focus: string;
  positive: string;
  development: string;
  step: string;
  lowerIsBetter?: boolean;
  value: (row: PackingTotals) => number;
};

export const packingFeedbackLibrary: PackingFeedback[] = [
  {
    stat: "Positive Passes",
    standsOut: "the way you play forward passes",
    focus: "playing the pass that breaks the line",
    positive: "You look to play forward and break the line, rather than keeping every pass safe.",
    development: "You can play more passes that break the line, instead of the safe one every time.",
    step: "In your next match, look up before you receive and play the pass that breaks the line.",
    value: (row) => row.positivePasses,
  },
  {
    stat: "Negative Passes",
    lowerIsBetter: true,
    standsOut: "the way you look after the ball",
    focus: "choosing a pass that keeps the attack alive",
    positive: "You look after the ball and keep it when a forward pass is not on.",
    development: "You can look after the ball more, and cut out the backwards or sideways pass that does not help.",
    step: "In your next match, check the forward pass first, and only go square or back when that pass is not on.",
    value: (row) => row.negativePasses,
  },
  {
    stat: "Negative Dribbles",
    lowerIsBetter: true,
    standsOut: "the choices you make when you dribble",
    focus: "releasing the ball before you run into pressure",
    positive: "You pick your dribbles well and you do not take the ball into trouble.",
    development: "You can let the ball go before a dribble takes you into pressure.",
    step: "In your next match, if two players are close, pass it. Dribble when you have space beside you.",
    value: (row) => row.negativeDribbles,
  },
  {
    stat: "Positive Dribbles",
    standsOut: "the way you take players on",
    focus: "driving forward when you receive",
    positive: "You take players on and drive into space when the chance is there.",
    development: "You can be braver to take a player on and drive when you receive.",
    step: "In your next match, when you receive with space in front, take the first touch forward.",
    value: (row) => row.positiveDribbles,
  },
  {
    stat: "Movement",
    standsOut: "the way you move to receive",
    focus: "showing for the ball and timing your run",
    positive: "You show for the ball and get into positions where a teammate can pass to you.",
    development: "You can check your shoulder, step off your marker, and time the run so the passer has a target.",
    step: "In your next match, check your shoulder and move off your marker before the pass is played.",
    value: (row) => row.positiveReceiving ?? 0,
  },
  {
    stat: "Positive Interceptions",
    standsOut: "the way you read the pass and step in",
    focus: "getting your body in the path of the pass",
    positive: "You read the pass early and step in to win it.",
    development: "You can watch the pass sooner and get your body in the way so you intercept it.",
    step: "In your next match, as the ball leaves their foot, take a step into the passing lane.",
    value: (row) => row.positiveInvolvement ?? 0,
  },
  {
    stat: "Negative Tackles",
    lowerIsBetter: true,
    standsOut: "the way you time your tackles",
    focus: "staying on your feet until the ball is there to be won",
    positive: "You time your tackles and stay on your feet.",
    development: "You can stay on your feet and tackle only when you can win the ball.",
    step: "In your next match, delay the attacker and tackle when the ball is out of their feet.",
    value: (row) => row.negativeTackles ?? 0,
  },
  {
    stat: "Following Runners",
    lowerIsBetter: true,
    standsOut: "the way you track runners",
    focus: "staying with the runner so they cannot receive in behind",
    positive: "You track runners and stop them receiving in dangerous spots.",
    development: "You can stay with the runner so they cannot get in behind you.",
    step: "In your next match, when your team loses the ball, find the runner nearest you and go with them.",
    value: (row) => row.negativeRuns,
  },
];

export type CoachFeedbackLine = {
  stat: string;
  tone: "positive" | "development";
  text: string;
  step: string;
  standsOut: string;
  focus: string;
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
  standsOut: "the way you get into scoring positions",
  focus: "arriving in the box and finishing the chance",
  positive: "You get into scoring positions and you take the chance to finish.",
  development: "You can get into the attacking areas more often and take the shot when it is there.",
  step: "In your next match, arrive in the box earlier and shoot when the goal is open.",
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
      step: item.step,
      standsOut: item.standsOut,
      focus: item.focus,
      gap: behind,
    };
  });
  const goal = goalsLine(goals);
  const all = goal ? [...lines, goal] : lines;
  const strengths = all.filter((line) => line.tone === "positive").sort((left, right) => left.gap - right.gap).slice(0, 3);
  const developing = all.filter((line) => line.tone === "development").sort((left, right) => right.gap - left.gap);
  const next = developing[0];
  const rest = developing.slice(1, 4);
  const group = keeper ? "goalkeepers" : "outfield players";
  const overview = [
    `This report is about your ${side} games, set next to the other ${group}.`,
    strengths[0] ? `What stands out is ${strengths[0].standsOut}.` : "Nothing in this packing sits ahead of the players around you yet.",
    next ? `The focus for the next match is ${next.focus}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
  return {
    overview,
    strength: strengths.length > 0 ? prose(strengths.map((line) => line.text)) : "Nothing in this packing sits ahead of the players around you yet.",
    development: rest.length > 0 ? prose(rest.map((line) => line.text)) : "The rest of this packing is level with the players around you.",
    nextStep: next?.step ?? "Keep this level, and choose one action in the next match to make sharper.",
  };
}

function prose(lines: string[]) {
  const picked = lines.slice(0, 3).map((line) => line.trim().replace(/\.$/, ""));
  if (picked.length === 0) return "";
  if (picked.length === 1) return `${picked[0]}.`;
  const second = lowerFirst(picked[1] ?? "");
  if (picked.length === 2) return `${picked[0]}. Alongside that, ${second}.`;
  return `${picked[0]}. Alongside that, ${second}, and ${lowerFirst(picked[2] ?? "")}.`;
}

function lowerFirst(line: string) {
  return line.charAt(0).toLowerCase() + line.slice(1);
}

function goalsLine(goals: GoalContext | null): CoachFeedbackLine | null {
  if (!goals) return null;
  const behind = goals.average - goals.total;
  const ahead = behind <= 0;
  return {
    stat: goalsFeedback.stat,
    tone: ahead ? "positive" : "development",
    text: ahead ? goalsFeedback.positive : goalsFeedback.development,
    step: goalsFeedback.step,
    standsOut: goalsFeedback.standsOut,
    focus: goalsFeedback.focus,
    gap: behind,
  };
}
