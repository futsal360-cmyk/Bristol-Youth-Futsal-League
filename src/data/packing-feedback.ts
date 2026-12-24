import { isLeaderboardGoalkeeper, type PackingTotals } from "@/data/senior-leaderboard";
import { minimumSideGames, type SeniorSide } from "@/data/senior-teams";

// Coaches can edit the wording for each stat. The report uses at most three
// ideas in a section and joins them into sentences for the player.
// A higher count is the stronger game, except where lowerIsBetter is set.
// Those stats are the negative actions on the packing sheet, so fewer is the stronger game.

export type PackingFeedback = {
  stat: string;
  title: string;
  standsOut: string;
  focus: string;
  positive: string;
  benefit: string;
  development: string;
  why: string;
  step: string;
  lowerIsBetter?: boolean;
  value: (row: PackingTotals) => number;
};

export const packingFeedbackLibrary: PackingFeedback[] = [
  {
    stat: "Positive Passes",
    title: "Forward passing",
    standsOut: "the way you play forward passes",
    focus: "playing the pass that breaks the line",
    positive: "You look to play forward and break the line, rather than keeping every pass safe.",
    benefit: "Forward passes move the team up the pitch and create chances before the other side can set.",
    development: "You can play more passes that break the line, instead of the safe one every time.",
    why: "Safe passes keep the ball, but they let the other team stay compact, so the attack never gets through.",
    step: "You can play more passes that break the line, instead of the safe one every time.",
    value: (row) => row.positivePasses,
  },
  {
    stat: "Negative Passes",
    title: "Looking after the ball",
    lowerIsBetter: true,
    standsOut: "the way you look after the ball",
    focus: "choosing a pass that keeps the attack alive",
    positive: "You look after the ball and keep it when a forward pass is not on.",
    benefit: "Keeping the ball when a forward pass is not on lets the team stay in control of the attack.",
    development: "You can look after the ball more, and cut out the dangerous passes that result in our team losing possession.",
    why: "A dangerous pass that loses the ball gives the other team possession in a good area.",
    step: "You can look after the ball more, and cut out the dangerous passes that result in our team losing possession.",
    value: (row) => row.negativePasses,
  },
  {
    stat: "Negative Dribbles",
    title: "Dribbling choices",
    lowerIsBetter: true,
    standsOut: "the choices you make when you dribble",
    focus: "releasing the ball before you run into pressure",
    positive: "You pick your dribbles well and you do not take the ball into trouble.",
    benefit: "Picking the right moment to dribble keeps you in control and gives the team a better next pass.",
    development: "You can let the ball go before a dribble takes you into pressure.",
    why: "Running into pressure loses the ball and leaves the team short when the other side break.",
    step: "In your next match, if two players are close, pass it. Dribble when you have space beside you.",
    value: (row) => row.negativeDribbles,
  },
  {
    stat: "Positive Dribbles",
    title: "Taking players on",
    standsOut: "the way you take players on",
    focus: "driving forward when you receive",
    positive: "You take players on and drive into space when the chance is there.",
    benefit: "Taking a player on opens space and forces the other team to commit, which frees a teammate.",
    development: "You can be braver to take a player on and drive when you receive.",
    why: "Playing safe when space is there lets the defence stay set and the attack stalls.",
    step: "In your next match, when you receive with space in front, take the first touch forward.",
    value: (row) => row.positiveDribbles,
  },
  {
    stat: "Positive Receives",
    title: "Finding space",
    standsOut: "the way you find space to receive",
    focus: "moving off the ball to give teammates a pass",
    positive: "You find space to receive, which gives teammates a passing option and helps the team move the ball on.",
    benefit: "Finding space gives teammates a pass and helps the team keep the ball moving.",
    development: "You can move off the ball to create a better angle, find space, and give teammates more passing options.",
    why: "Standing still makes you easy to mark, so teammates have fewer options and the ball stops.",
    step: "In your next match, move off the ball to find space and give a teammate a passing option.",
    value: (row) => row.positiveReceiving ?? 0,
  },
  {
    stat: "Positive Interceptions",
    title: "Reading the pass",
    standsOut: "the way you read the pass and step in",
    focus: "getting your body in the path of the pass",
    positive: "You read the pass early and step in to win it.",
    benefit: "Reading the pass early wins the ball back before the other team can attack.",
    development: "You can watch the pass sooner and get your body in the way so you intercept it.",
    why: "Waiting for the ball to arrive lets their pass find a teammate in space.",
    step: "In your next match, as the ball leaves their foot, take a step into the passing lane.",
    value: (row) => row.positiveInvolvement ?? 0,
  },
  {
    stat: "Negative Tackles",
    title: "Timing the tackle",
    lowerIsBetter: true,
    standsOut: "the way you time your tackles",
    focus: "staying on your feet until the ball is there to be won",
    positive: "You time your tackles and stay on your feet.",
    benefit: "Timing the tackle keeps you on your feet and in the game, so the team stays compact.",
    development: "You can stay on your feet and tackle only when you can win the ball.",
    why: "Diving in and missing leaves a gap the other team can run through.",
    step: "In your next match, delay the attacker and tackle when the ball is out of their feet.",
    value: (row) => row.negativeTackles ?? 0,
  },
  {
    stat: "Following Runners",
    title: "Tracking runners",
    lowerIsBetter: true,
    standsOut: "the way you track runners",
    focus: "staying with the runner so they cannot receive in behind",
    positive: "You track runners and stop them receiving in dangerous spots.",
    benefit: "Tracking runners stops them receiving in behind and protects the space in front of goal.",
    development: "You can stay with the runner so they cannot get in behind you.",
    why: "Losing the runner gives them a free receive close to goal.",
    step: "In your next match, when your team loses the ball, find the runner nearest you and go with them.",
    value: (row) => row.negativeRuns,
  },
];

export type CoachFeedbackLine = {
  stat: string;
  title: string;
  tone: "positive" | "development";
  text: string;
  benefit: string;
  why: string;
  step: string;
  standsOut: string;
  focus: string;
  gap: number;
};

export type CoachStrength = {
  title: string;
  text: string;
  benefit: string;
};

export type CoachPriority = {
  title: string;
  issue: string;
  why: string;
  how: string;
};

export type PackingCoachReport = {
  overview: string;
  strength: string;
  development: string;
  nextStep: string;
  picture: string;
  strengths: CoachStrength[];
  priorities: CoachPriority[];
  challenge: string;
};

export function packingCoachReport(name: string, side: SeniorSide, totals: readonly PackingTotals[]): PackingCoachReport | null {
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
      title: item.title,
      tone: ahead ? ("positive" as const) : ("development" as const),
      text: ahead ? item.positive : item.development,
      benefit: item.benefit,
      why: item.why,
      step: item.step,
      standsOut: item.standsOut,
      focus: item.focus,
      gap: behind,
    };
  });
  const strengths = lines.filter((line) => line.tone === "positive").sort((left, right) => left.gap - right.gap).slice(0, 3);
  const developing = lines.filter((line) => line.tone === "development").sort((left, right) => right.gap - left.gap);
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
  const first = name.split(" ")[0] ?? name;
  const picture = [
    `${first}, this report is about your ${side} games.`,
    strengths[0] ? `What stands out is ${strengths[0].standsOut}.` : "Nothing in this packing sits ahead of the players around you yet.",
    next ? `The biggest development opportunity is ${next.focus}.` : "The next step is to keep this level and make one action sharper.",
  ].join(" ");
  const priorities = [next, ...rest].flatMap((line) =>
    line
      ? [
          {
            title: line.title,
            issue: line.text,
            why: line.why,
            how: line.step,
          },
        ]
      : [],
  );
  return {
    overview,
    strength: strengths.length > 0 ? prose(strengths.map((line) => line.text)) : "Nothing in this packing sits ahead of the players around you yet.",
    development: rest.length > 0 ? prose(rest.map((line) => line.text)) : "The rest of this packing is level with the players around you.",
    nextStep: next?.step ?? "Keep this level, and choose one action in the next match to make sharper.",
    picture,
    strengths: strengths.map((line) => ({
      title: line.title,
      text: line.text,
      benefit: line.benefit,
    })),
    priorities,
    challenge: next?.step ?? "Keep this level, and choose one action in the next match to make sharper.",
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
