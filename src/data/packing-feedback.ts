import { isLeaderboardGoalkeeper, type PackingTotals } from "@/data/senior-leaderboard";
import { minimumSideGames, type SeniorSide } from "@/data/senior-teams";

// Coaches can edit the wording for each stat. The report uses at most three
// ideas in a section and joins them into sentences for the player.
// A higher count is the stronger game, except where lowerIsBetter is set.
// Those stats are the negative actions on the packing sheet, so fewer is the stronger game.
// impact is a coaching weight for how much the action changes a futsal game.
// Ranking still uses the player's own rates and match consistency. It does not use raw event counts.
// If two development scores are close, a negative packing stat ranks above a missing positive one.

export type PackingReportMatch = {
  name: string;
  side?: string;
  time: number;
  positivePasses?: number;
  negativePasses?: number;
  positiveDribbles?: number;
  negativeDribbles?: number;
  positiveReceiving?: number;
  positiveInvolvement?: number;
  negativeTackles?: number;
  negativeRuns?: number;
};

type PlayingLevel = "youth" | "development" | "senior";

type LevelCopy = {
  youth: string;
  development: string;
  senior: string;
};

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
  action: LevelCopy;
  impact: number;
  lowerIsBetter?: boolean;
  value: (row: PackingTotals) => number;
  matchValue: (row: PackingReportMatch) => number;
};

export const packingFeedbackLibrary: PackingFeedback[] = [
  {
    stat: "Positive Passes",
    title: "Forward passing",
    standsOut: "the way you play forward passes",
    focus: "playing the pass that breaks the line",
    positive: "You look to play forward and break the line, rather than keeping every pass safe.",
    benefit: "That moves the team up the pitch and creates chances before the other side can set.",
    development: "You can play more passes that break the line, instead of choosing the safe pass every time.",
    why: "If every pass stays safe, the other team can stay compact and the attack does not get through.",
    step: "You can play more passes that break the line, instead of the safe one every time.",
    action: {
      youth: "Look up before you pass. If a teammate is free in front of you, pass to them. If a defender is in the way, pass to a teammate beside you and move again.",
      development: "Scan before you receive. If a teammate is past the first defender, play that forward pass. If the lane is closed, pass sideways and show again on a new angle.",
      senior: "Scan over your shoulder before the ball arrives. If the pivot or a runner is free past the first defender, play that line-breaking pass. If the lane is shut, bounce it to the free teammate beside you and rotate into a new angle.",
    },
    impact: 1.15,
    value: (row) => row.positivePasses,
    matchValue: (row) => row.positivePasses ?? 0,
  },
  {
    stat: "Negative Passes",
    title: "Looking after the ball",
    lowerIsBetter: true,
    standsOut: "the way you look after the ball",
    focus: "choosing a pass that keeps the attack alive",
    positive: "You look after the ball and keep it when a forward pass is not on.",
    benefit: "That lets the team stay in control of the attack instead of giving the ball away.",
    development: "You can cut out the risky passes that give the ball away.",
    why: "A pass that is easy to intercept gives the other team the ball in a good area to attack.",
    step: "You can look after the ball more, and cut out the dangerous passes that result in our team losing possession.",
    action: {
      youth: "Look at the nearest opponent before you pass. If they can stop the pass, keep the ball or pass to a teammate who is free beside you.",
      development: "Check the nearest presser before you pass. If they can cut the lane, keep the ball or play to a free teammate beside you. Only play through a tight gap when the receiver can take it facing forward.",
      senior: "Check the nearest presser's cover shadow before you pass. If they can intercept, keep the ball with a sole roll or play to the free teammate on your side. Play through a tight lane only when the receiver can take it on the half-turn.",
    },
    impact: 1.3,
    value: (row) => row.negativePasses,
    matchValue: (row) => row.negativePasses ?? 0,
  },
  {
    stat: "Negative Dribbles",
    title: "Dribbling choices",
    lowerIsBetter: true,
    standsOut: "the choices you make when you dribble",
    focus: "releasing the ball before you run into pressure",
    positive: "You pick your dribbles well and you do not take the ball into trouble.",
    benefit: "That keeps you in control and gives the team a better next pass.",
    development: "You can release the ball before a dribble takes you into pressure.",
    why: "If you run into two defenders, you often lose the ball and the team is left short.",
    step: "In your next match, if two players are close, pass it. Dribble when you have space beside you.",
    action: {
      youth: "If two players come close, pass before your second touch. Dribble only when you have space beside you.",
      development: "If two defenders close the space, release the ball before your second touch. Take the player on only when you have a clear lane beside you.",
      senior: "If two defenders close the space, release the ball before your second touch. Take the player on only when you have a clear lane beside you and a teammate is ready for the next pass.",
    },
    impact: 1.1,
    value: (row) => row.negativeDribbles,
    matchValue: (row) => row.negativeDribbles ?? 0,
  },
  {
    stat: "Positive Dribbles",
    title: "Taking players on",
    standsOut: "the way you take players on",
    focus: "driving forward when you receive",
    positive: "You take players on and drive into space when the chance is there.",
    benefit: "That opens space, makes a defender commit, and frees a teammate.",
    development: "You can be braver and drive forward when you receive with space in front.",
    why: "If you play safe when the space is there, the defence stays set and the attack slows down.",
    step: "In your next match, when you receive with space in front, take the first touch forward.",
    action: {
      youth: "When you have space in front, take your first touch forward and run at the defender.",
      development: "When you receive with space in front, take your first touch forward and drive at the defender. Pass or shoot before the second defender arrives.",
      senior: "When you receive with space in front, take your first touch forward and drive at the defender's front foot. Commit them, then pass or shoot before the second defender arrives.",
    },
    impact: 0.95,
    value: (row) => row.positiveDribbles,
    matchValue: (row) => row.positiveDribbles ?? 0,
  },
  {
    stat: "Positive Receives",
    title: "Finding space",
    standsOut: "the way you find space to receive",
    focus: "moving off the ball to give teammates a pass",
    positive: "You find space to receive and show for the ball.",
    benefit: "That gives teammates a passing option and helps the team move the ball on.",
    development: "You can move off the ball earlier to give teammates a clearer passing angle.",
    why: "If you stand still, you are easy to mark, teammates have fewer options, and the ball stops.",
    step: "In your next match, move off the ball to find space and give a teammate a passing option.",
    action: {
      youth: "Move away from your marker before the ball comes, so your teammate can see you and pass to you.",
      development: "As the ball travels, leave your marker and show on a new passing angle so you can receive facing forward.",
      senior: "As the ball travels, leave your marker and show on a new passing angle. Arrive on the half-turn so you can play forward with your first or second touch.",
    },
    impact: 1.2,
    value: (row) => row.positiveReceiving ?? 0,
    matchValue: (row) => row.positiveReceiving ?? 0,
  },
  {
    stat: "Positive Interceptions",
    title: "Reading the pass",
    standsOut: "the way you read the pass and step in",
    focus: "getting your body in the path of the pass",
    positive: "You read the pass early and step in to win it.",
    benefit: "That wins the ball back before the other team can attack.",
    development: "You can watch the passer sooner and step in before the ball arrives.",
    why: "If you wait for the ball to arrive, their pass can find a teammate in space.",
    step: "In your next match, as the ball leaves their foot, take a step into the passing lane.",
    action: {
      youth: "Watch the player with the ball. When they pass, step into the path of the ball and win it.",
      development: "Watch the passer's standing foot. As the ball leaves, step into the passing lane and win it.",
      senior: "Watch the passer's eyes and standing foot. As the ball leaves, step into the passing lane with your body side-on, so you can intercept and play the next pass.",
    },
    impact: 1.05,
    value: (row) => row.positiveInvolvement ?? 0,
    matchValue: (row) => row.positiveInvolvement ?? 0,
  },
  {
    stat: "Negative Tackles",
    title: "Timing the tackle",
    lowerIsBetter: true,
    standsOut: "the way you time your tackles",
    focus: "staying on your feet until the ball is there to be won",
    positive: "You time your tackles and stay on your feet.",
    benefit: "That keeps you in the game and helps the team stay compact.",
    development: "You can stay on your feet and wait until the ball is there to be won.",
    why: "If you dive in and miss, you leave a gap the other team can run through.",
    step: "In your next match, delay the attacker and tackle when the ball is out of their feet.",
    action: {
      youth: "Stay on your feet and slow the attacker down. Try to win the ball only when it is away from their feet.",
      development: "Stay on your feet and slow the attacker down. Tackle only when the ball is away from their feet.",
      senior: "Stay on your feet, show the attacker onto their weaker side, and tackle only when the ball leaves their feet. If you miss, recover into the cover position.",
    },
    impact: 1,
    value: (row) => row.negativeTackles ?? 0,
    matchValue: (row) => row.negativeTackles ?? 0,
  },
  {
    stat: "Following Runners",
    title: "Tracking runners",
    lowerIsBetter: true,
    standsOut: "the way you track runners",
    focus: "staying with the runner so they cannot receive in behind",
    positive: "You track runners and stop them receiving in dangerous spots.",
    benefit: "That stops them receiving in behind and protects the space in front of goal.",
    development: "You can stay with the runner nearest you when the other team break.",
    why: "If the runner gets away, they can receive freely close to goal.",
    step: "In your next match, when your team loses the ball, find the runner nearest you and go with them.",
    action: {
      youth: "When your team loses the ball, find the runner nearest you and stay with them so they cannot get free near the goal.",
      development: "When your team loses the ball, find the runner nearest you and stay with them until the danger has passed.",
      senior: "On the turnover, find the runner nearest you and stay goal-side of them. Keep them in front of you until the ball is won back or the danger has passed.",
    },
    impact: 1.25,
    value: (row) => row.negativeRuns,
    matchValue: (row) => row.negativeRuns ?? 0,
  },
];

const pairedNotes = [
  {
    strength: "Forward passing",
    priority: "Looking after the ball",
    note: "You already play forward often. This is about choosing the forward pass that stays on, not stopping the forward pass.",
  },
  {
    strength: "Looking after the ball",
    priority: "Forward passing",
    note: "You already keep the ball well. This is about using that security to play forward when the lane is on, not giving the ball away.",
  },
  {
    strength: "Taking players on",
    priority: "Dribbling choices",
    note: "You already take players on. This is about releasing the ball when two defenders close you, not stopping the dribble when the space is there.",
  },
  {
    strength: "Dribbling choices",
    priority: "Taking players on",
    note: "You already look after the ball when you dribble. This is about driving forward when you have space, not running into pressure.",
  },
] as const;

export type CoachFeedbackLine = {
  stat: string;
  title: string;
  tone: "positive" | "development";
  text: string;
  benefit: string;
  why: string;
  step: string;
  action: string;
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

export type PackingMission = {
  title: string | null;
  text: string;
};

type AssessedLine = CoachFeedbackLine & {
  listed: "strength" | "development" | "neutral";
  lowerIsBetter: boolean;
  relative: number;
  consistency: number;
  importance: number;
};

const closePriorityGap = 0.15;

export function packingMission(
  name: string,
  side: SeniorSide,
  totals: readonly PackingTotals[],
  matches: readonly PackingReportMatch[] = [],
): PackingMission | null {
  const report = packingCoachReport(name, side, totals, matches);
  if (!report) return null;
  return {
    title: report.priorities[0]?.title ?? null,
    text: report.priorities[0]?.how ?? report.challenge,
  };
}

export function packingCoachReport(
  name: string,
  side: SeniorSide,
  totals: readonly PackingTotals[],
  matches: readonly PackingReportMatch[] = [],
): PackingCoachReport | null {
  const keeper = isLeaderboardGoalkeeper(name);
  const squad = totals.filter(
    (row) => row.side === side && row.matches >= minimumSideGames && row.time > 0 && isLeaderboardGoalkeeper(row.name) === keeper,
  );
  const player = squad.find((row) => row.name === name);
  if (!player || squad.length < 2) return null;
  const played = matches.filter((match) => match.name === name && match.side === side && match.time > 0);
  const level = playingLevel(side);
  const lines = packingFeedbackLibrary.map((item) => assessLine(item, player, squad, played, level));
  const strengths = lines
    .filter((line) => line.listed === "strength")
    .sort((left, right) => right.consistency - left.consistency || right.relative - left.relative || left.title.localeCompare(right.title, "en"))
    .slice(0, 3);
  const developing = preferCloseNegatives(
    lines
      .filter((line) => line.listed === "development")
      .sort((left, right) => right.importance - left.importance || right.consistency - left.consistency || right.relative - left.relative || left.title.localeCompare(right.title, "en")),
  );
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
    strengths[0] ? `Your main strength is ${strengths[0].title.toLowerCase()}.` : "Nothing in this packing sits ahead of the players around you yet.",
    next ? `Your main development priority is ${next.title.toLowerCase()}.` : "The next step is to keep this level and make one action sharper.",
  ].join(" ");
  const strengthTitles = new Set(strengths.map((line) => line.title));
  const priorities = [next, ...rest].flatMap((line) =>
    line
      ? [
          {
            title: line.title,
            issue: line.text,
            why: explainedWhy(line.title, line.why, strengthTitles),
            how: line.action,
          },
        ]
      : [],
  );
  const mission = next?.action ?? "Keep this level, and choose one action in the next match to make sharper.";
  return {
    overview,
    strength: strengths.length > 0 ? prose(strengths.map((line) => line.text)) : "Nothing in this packing sits ahead of the players around you yet.",
    development: rest.length > 0 ? prose(rest.map((line) => line.text)) : "The rest of this packing is level with the players around you.",
    nextStep: mission,
    picture,
    strengths: strengths.map((line) => ({
      title: line.title,
      text: line.text,
      benefit: line.benefit,
    })),
    priorities,
    challenge: mission,
  };
}

function assessLine(
  item: PackingFeedback,
  player: PackingTotals,
  squad: readonly PackingTotals[],
  played: readonly PackingReportMatch[],
  level: PlayingLevel,
): AssessedLine {
  const rate = (row: PackingTotals) => item.value(row) / row.time;
  const playerRate = rate(player);
  const squadRates = squad.map(rate);
  const average = squadRates.reduce((sum, value) => sum + value, 0) / squadRates.length;
  const behind = item.lowerIsBetter ? playerRate - average : average - playerRate;
  const variance = squadRates.reduce((sum, value) => sum + (value - average) ** 2, 0) / squadRates.length;
  const scale = Math.max(Math.sqrt(variance), 0.25);
  const relative = Math.abs(behind) / scale;
  const matchRates = played.map((match) => item.matchValue(match) / match.time);
  const aheadMatches = matchRates.filter((matchRate) => (item.lowerIsBetter ? matchRate < average : matchRate > average)).length;
  const behindMatches = matchRates.filter((matchRate) => (item.lowerIsBetter ? matchRate > average : matchRate < average)).length;
  const sample = matchRates.length;
  const aheadShare = sample > 0 ? aheadMatches / sample : behind < 0 ? 1 : 0;
  const behindShare = sample > 0 ? behindMatches / sample : behind > 0 ? 1 : 0;
  const listedStrength = behind < 0 && (sample === 0 || aheadShare > 0.5);
  const listed = listedStrength ? ("strength" as const) : behind > 0 ? ("development" as const) : ("neutral" as const);
  return {
    stat: item.stat,
    title: item.title,
    tone: listed === "development" ? "development" : "positive",
    text: listedStrength ? item.positive : item.development,
    benefit: item.benefit,
    why: item.why,
    step: item.step,
    action: item.action[level],
    standsOut: item.standsOut,
    focus: item.focus,
    gap: behind,
    listed,
    lowerIsBetter: Boolean(item.lowerIsBetter),
    relative,
    consistency: listedStrength ? aheadShare : behindShare,
    importance: relative * (0.4 + 0.6 * behindShare) * item.impact,
  };
}

function preferCloseNegatives(lines: AssessedLine[]) {
  const ranked = [...lines];
  for (let pass = 0; pass < ranked.length; pass += 1) {
    for (let index = 0; index < ranked.length - 1; index += 1) {
      const higher = ranked[index];
      const lower = ranked[index + 1];
      if (!higher || !lower) continue;
      if (higher.lowerIsBetter || !lower.lowerIsBetter) continue;
      if (Math.abs(higher.importance - lower.importance) > closePriorityGap) continue;
      ranked[index] = lower;
      ranked[index + 1] = higher;
    }
  }
  return ranked;
}

function playingLevel(side: string): PlayingLevel {
  if (side === "Development") return "development";
  if (side === "Seniors" || side === "Reserves") return "senior";
  return "youth";
}

function explainedWhy(title: string, why: string, strengths: ReadonlySet<string>) {
  const pair = pairedNotes.find((item) => item.priority === title && strengths.has(item.strength));
  return pair ? `${why} ${pair.note}` : why;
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
