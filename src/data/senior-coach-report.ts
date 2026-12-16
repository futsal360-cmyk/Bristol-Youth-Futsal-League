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
  overview: string[];
  improve: CoachPoint[];
  strengths: CoachPoint[];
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

function points(value: number) {
  return Math.abs(value).toFixed(2);
}

function packingSentence(label: string, value: number, side: string) {
  const behind = value < 0;
  const advice = coaching[label];
  const body = advice
    ? behind
      ? advice.low
      : advice.high
    : behind
      ? "This part of your game is behind the players around you."
      : "This part of your game is ahead of the players around you.";
  const place = behind ? "behind" : "ahead of";
  return `${body} That is ${points(value)} per 20 minutes ${place} the other ${side} outfield players.`;
}

function setting(profile: SeniorProfile | null, side: string) {
  if (!profile?.context) return `This report is about your ${side} games.`;
  const games = profile.context.match(/from (\d+)/);
  const peers = profile.context.match(/Compared with (\d+)/);
  const gameText = games ? `your ${games[1]} ${side} games` : `your ${side} games`;
  const peerText = peers ? `${peers[1]} other outfield players` : "the other outfield players";
  return `This report looks at ${gameText}, set against ${peerText} in the same side. A short appearance is judged the same way as a full game, per 20 minutes.`;
}

function focus(note: string) {
  const advantage = note.match(/^(.*) is the largest advantage/i);
  const gap = note.match(/\. (.*) is the largest gap/i);
  if (!advantage?.[1] || !gap?.[1]) return null;
  return `The strongest part of your game is your ${advantage[1].toLowerCase()}. The part to work on first is your ${gap[1].toLowerCase()}.`;
}

function ratingSentence(value: number) {
  const mark = value.toFixed(1);
  if (value >= 8) return `Your match rating averages ${mark}. That is a high level. Keep the habits from those games.`;
  if (value >= 7) return `Your match rating averages ${mark}. That is a good level across these games.`;
  if (value >= 6) return `Your match rating averages ${mark}. There is a base here. The notes below are where the next gains are.`;
  return `Your match rating averages ${mark}. These games are below where they can be. The work below is how you climb.`;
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
  const overview: string[] = [setting(profile, side)];
  const lead = profile?.differenceNote ? focus(profile.differenceNote) : null;
  if (lead) overview.push(lead);
  if (matchRating != null) overview.push(ratingSentence(matchRating));
  if (ratings && teamAverage) {
    const gap = ratings.overall - teamAverage.overall;
    const place = gap >= 3 ? "ahead of" : gap <= -3 ? "behind" : "close to";
    overview.push(
      `Your all-round mark is ${ratings.overall}, ${place} the ${averageLabel.toLowerCase()} of ${teamAverage.overall}.`,
    );
  } else if (ratings) {
    overview.push(`Your all-round mark is ${ratings.overall}.`);
  }

  const competition: string[] = [];
  if (!recordUnavailable && record && record.appearances > 0) {
    const assists = record.assists > 0 ? ` and ${record.assists} assists` : "";
    competition.push(`In the National Futsal Series you have played ${record.appearances} times, with ${record.goals} goals${assists}.`);
  }
  if (!leagueUnavailable && league) {
    const lines = league.lines.filter((line) => line.appearances > 0 || line.goals > 0);
    const appearances = lines.reduce((sum, line) => sum + line.appearances, 0);
    const scored = lines.reduce((sum, line) => sum + line.goals, 0);
    if (appearances > 0 || scored > 0) {
      competition.push(`In the National Futsal League you have played ${appearances} times and scored ${scored}.`);
    }
  }
  if (competition.length > 0) overview.push(competition.join(" "));
  if (goals && goals.average > 0) {
    const place = goals.total > goals.average + 0.05 ? "ahead of" : goals.total + 0.05 < goals.average ? "behind" : "level with";
    overview.push(`You have scored ${goals.total} in the official games counted here, ${place} the group average of ${goals.average.toFixed(1)}.`);
  }
  if (awards.length > 0) {
    const months = awards.map((award) => award.label).join(" and ");
    overview.push(`You were player of the month for ${months}. That is the level to take into the next games.`);
  }
  if (profile?.development?.note) overview.push(profile.development.note);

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
      const behind = gap < 0;
      const advice = coaching[group.label];
      const body = advice
        ? behind
          ? advice.low
          : advice.high
        : behind
          ? "This part of your game is behind the players around you."
          : "This part of your game is ahead of the players around you.";
      const detail = `${body} Your mark is ${ratings[group.key]}, against ${averageLabel.toLowerCase()} of ${teamAverage[group.key]}.`;
      if (gap <= -5) improve.push({ title: group.label, detail });
      if (gap >= 5) strengths.push({ title: group.label, detail });
    }
  }

  if (profile?.development) {
    for (const row of profile.development.rows) {
      const from = row.first.toFixed(2);
      const to = row.latest.toFixed(2);
      if (row.improved) {
        strengths.push({
          title: row.label,
          detail: `Your ${row.label.toLowerCase()} has climbed from ${from} to ${to}. Keep the work that caused that change.`,
        });
      } else {
        improve.push({
          title: row.label,
          detail: `Your ${row.label.toLowerCase()} has dropped from ${from} to ${to}. Go back to what you were doing in the earlier games.`,
        });
      }
    }
  }

  if (goals && goals.total + 0.05 < goals.average) {
    improve.push({
      title: "Goals",
      detail: `You have scored ${goals.total}, behind the group average of ${goals.average.toFixed(1)}. Arrive in the box earlier, and finish the first chance instead of taking another touch.`,
    });
  }
  if (goals && goals.total > goals.average + 0.05) {
    strengths.push({
      title: "Goals",
      detail: `You have scored ${goals.total}, ahead of the group average of ${goals.average.toFixed(1)}. Keep attacking the spaces those goals came from.`,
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
    const yellows = cards.yellow === 1 ? "1 yellow card" : `${cards.yellow} yellow cards`;
    const reds = cards.red === 1 ? "1 red card" : `${cards.red} red cards`;
    improve.push({
      title: "Discipline",
      detail: `The official record shows ${yellows} and ${reds}. Stay on your feet in the tackle, and keep your arms down when you are tight to an opponent. A card takes you out of the game you are trying to affect.`,
    });
  }

  for (const award of awards) {
    strengths.push({
      title: award.label,
      detail: `You were player of the month from ${award.games} games, with a match rating of ${award.average.toFixed(1)}. Play the next month with the same decisions.`,
    });
  }

  if (improve.length === 0) {
    improve.push({
      title: "Keep the level",
      detail: "Nothing in these games sits clearly behind the group. Hold that level, and pick one action each match to make sharper.",
    });
  }
  if (strengths.length === 0) {
    strengths.push({
      title: "Build a lead",
      detail: "Nothing in these games sits clearly ahead of the group yet. The overview shows where you are level. Turn one of those areas into a habit.",
    });
  }

  return { overview, improve, strengths };
}
