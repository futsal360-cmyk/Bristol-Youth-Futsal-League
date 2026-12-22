import {
  averageRatingLeaderboard,
  consistencyLeaderboard,
  dribblingLeaderboard,
  fewestNegativesLeaderboard,
  isLeaderboardGoalkeeper,
  isLeaderboardOutfield,
  minimumLeaderboardMatches,
  passingLeaderboard,
  techniciaLeaderboard,
  type LeaderboardGroup,
  type PackingMatch,
  type PackingTotals,
} from "@/data/senior-leaderboard";
import { averagePackingRating, ratedPackingMatches, type SeniorSide } from "@/data/senior-teams";

// Awards are derived from the packing sheet and the current official goal tally.
// Nothing is stored. Total uses every match. A month uses only that month's rows,
// so a later month does not replace an earlier one.
//
// Tie-break, in order: the award's measured value, then the secondary value noted
// on that award, then the player's name. Name is only the last stable step.
// Rates are compared after rounding to the decimals shown on the card.

const recentWindow = 3;
const developmentGames = recentWindow * 2;
export const totalPeriod = "total";

export type Medal = "gold" | "silver" | "bronze";

export type AwardStanding = {
  name: string;
  place: 1 | 2 | 3;
  medal: Medal;
  stat: string;
  note: string;
  appearances: number;
};

export type AwardBoard = {
  id: string;
  category: string;
  title: string;
  description: string;
  status: "ready" | "empty" | "unavailable";
  reason?: string;
  standings: AwardStanding[];
};

export type AwardCategory = {
  id: string;
  title: string;
  summary: string;
};

export const awardCategories: AwardCategory[] = [
  { id: "development", title: "Development", summary: "Players whose recent games are better than their earlier ones." },
  { id: "performance", title: "Performance", summary: "Players who influence a match, not only one action." },
  { id: "technical", title: "Technical", summary: "Passing and dribbling, counted per 20 minutes." },
  { id: "efficiency", title: "Efficiency", summary: "Players who keep the ball with fewer poor actions." },
  { id: "reliability", title: "Reliability", summary: "Players who turn up and play to a steady level." },
  { id: "skills", title: "Individual skills", summary: "Goals and the defensive actions the sheet records." },
];

export type OfficialLine = { name: string; appearances: number; goals: number };

const medals: Medal[] = ["gold", "silver", "bronze"];
const shortMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fullMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function matchMonth(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.slice(0, 7) : null;
}

export function monthLabel(month: string) {
  const name = fullMonths[Number(month.slice(5, 7)) - 1];
  return name ? `${name} ${month.slice(0, 4)}` : month;
}

export function monthsIn(matches: readonly PackingMatch[]) {
  const months = new Set<string>();
  for (const match of matches) {
    const month = matchMonth(match.date);
    if (month) months.add(month);
  }
  return [...months].sort((left, right) => right.localeCompare(left));
}

export function periodLabel(period: string) {
  return period === totalPeriod ? "Total" : monthLabel(period);
}

function byName(left: string, right: string) {
  return left.localeCompare(right, "en");
}

function inGroup(name: string, group: LeaderboardGroup) {
  return group === "goalkeepers" ? isLeaderboardGoalkeeper(name) : isLeaderboardOutfield(name);
}

function points(value: number) {
  return value.toFixed(2);
}

function signed(value: number) {
  const text = Math.abs(value).toFixed(2);
  return value < 0 ? `-${text}` : `+${text}`;
}

function longDate(iso: string | undefined) {
  if (!iso) return undefined;
  const month = shortMonths[Number(iso.slice(5, 7)) - 1];
  const day = Number(iso.slice(8, 10));
  if (!month || !day) return undefined;
  return `${day} ${month} ${iso.slice(0, 4)}`;
}

function podium<T extends { name: string; appearances?: number; matches?: number }>(rows: T[], stat: (row: T) => string, note: string): AwardStanding[] {
  return rows.slice(0, 3).map((row, index) => ({
    name: row.name,
    place: (index + 1) as 1 | 2 | 3,
    medal: medals[index] ?? "bronze",
    stat: stat(row),
    note,
    appearances: row.appearances ?? row.matches ?? 0,
  }));
}

function periodMatches(matches: readonly PackingMatch[], side: SeniorSide, period: string) {
  return matches.filter((match) => match.side === side && (period === totalPeriod || matchMonth(match.date) === period));
}

function totalsFor(matches: readonly PackingMatch[]): PackingTotals[] {
  const byName = new Map<string, PackingTotals>();
  for (const match of matches) {
    const current = byName.get(match.name) ?? {
      name: match.name,
      side: match.side,
      matches: 0,
      time: 0,
      positivePasses: 0,
      negativePasses: 0,
      positiveDribbles: 0,
      negativeDribbles: 0,
      negativeRuns: 0,
      positiveReceiving: 0,
      positiveInvolvement: 0,
      negativeTackles: 0,
      shots: 0,
      unweighted: 0,
      weighted: 0,
    };
    current.matches += 1;
    current.time += match.time;
    current.positivePasses += match.positivePasses ?? 0;
    current.negativePasses += match.negativePasses ?? 0;
    current.positiveDribbles += match.positiveDribbles ?? 0;
    current.negativeDribbles += match.negativeDribbles ?? 0;
    current.negativeRuns += match.negativeRuns ?? 0;
    current.positiveReceiving = (current.positiveReceiving ?? 0) + (match.positiveReceiving ?? 0);
    current.positiveInvolvement = (current.positiveInvolvement ?? 0) + (match.positiveInvolvement ?? 0);
    current.negativeTackles = (current.negativeTackles ?? 0) + (match.negativeTackles ?? 0);
    current.unweighted += match.positive - match.negative;
    current.weighted += match.weighted ?? match.positive - match.negative;
    byName.set(match.name, current);
  }
  return [...byName.values()];
}

function ordered(matches: readonly PackingMatch[], name: string) {
  return matches.filter((match) => match.name === name).sort((left, right) => left.date.localeCompare(right.date) || (left.opponent ?? "").localeCompare(right.opponent ?? ""));
}

function rate(matches: readonly PackingMatch[], value: (match: PackingMatch) => number) {
  const time = matches.reduce((sum, match) => sum + match.time, 0);
  if (time <= 0) return null;
  return matches.reduce((sum, match) => sum + value(match), 0) / time;
}

type Split = { name: string; recent: number; earlier: number; improvement: number; appearances: number };

function improvementBoard(matches: readonly PackingMatch[], group: LeaderboardGroup, value: (match: PackingMatch) => number) {
  const names = [...new Set(matches.map((match) => match.name))];
  const rows: Split[] = [];
  for (const name of names) {
    if (!inGroup(name, group)) continue;
    const games = ordered(matches, name);
    if (games.length < developmentGames) continue;
    const recentGames = games.slice(-recentWindow);
    const earlierGames = games.slice(-developmentGames, -recentWindow);
    const recent = rate(recentGames, value);
    const earlier = rate(earlierGames, value);
    if (recent === null || earlier === null) continue;
    rows.push({ name, recent, earlier, improvement: recent - earlier, appearances: games.length });
  }
  return rows.sort((left, right) => right.improvement - left.improvement || right.recent - left.recent || byName(left.name, right.name));
}

function ratingWindow(matches: readonly PackingMatch[], side: SeniorSide, group: LeaderboardGroup) {
  const names = [...new Set(matches.map((match) => match.name))];
  const rows: Split[] = [];
  for (const name of names) {
    if (!inGroup(name, group)) continue;
    const rated = ratedPackingMatches(name, side, matches).flatMap((match) => (match.rating == null || !match.date ? [] : [{ date: match.date, rating: match.rating }]));
    if (rated.length < developmentGames) continue;
    const chronological = [...rated].sort((left, right) => left.date.localeCompare(right.date));
    const recent = chronological.slice(-recentWindow);
    const earlier = chronological.slice(-developmentGames, -recentWindow);
    const mean = (games: { rating: number }[]) => games.reduce((sum, game) => sum + game.rating, 0) / games.length;
    const recentMean = mean(recent);
    const earlierMean = mean(earlier);
    rows.push({ name, recent: recentMean, earlier: earlierMean, improvement: recentMean - earlierMean, appearances: rated.length });
  }
  return rows.sort((left, right) => right.improvement - left.improvement || right.recent - left.recent || byName(left.name, right.name));
}

// The Complete Player averages five z-scores inside this squad.
// Each z-score is (player − squad mean) / squad standard deviation, so a stat
// with large raw numbers cannot outweigh a stat with small ones.
// Negative tackles are reversed: fewer is a better defensive contribution.
// A stat that does not vary across the squad scores 0 for everyone.
function completePlayers(matches: readonly PackingMatch[], side: SeniorSide, group: LeaderboardGroup, totals: PackingTotals[]) {
  const eligible = totals.filter((row) => row.matches >= minimumLeaderboardMatches && row.time > 0 && inGroup(row.name, group));
  const features = eligible.flatMap((row) => {
    const rating = averagePackingRating(row.name, side, matches);
    if (rating == null) return [];
    return [
      {
        name: row.name,
        appearances: row.matches,
        passing: (row.positivePasses - row.negativePasses) / row.time,
        dribbling: (row.positiveDribbles - row.negativeDribbles) / row.time,
        ballWinning: (row.positiveInvolvement ?? 0) / row.time,
        tackles: (row.negativeTackles ?? 0) / row.time,
        rating,
      },
    ];
  });
  if (features.length === 0) return [];
  const column = (pick: (row: (typeof features)[number]) => number, lower = false) => {
    const values = features.map(pick);
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
    const spread = Math.sqrt(variance);
    return features.map((row) => {
      if (spread === 0) return 0;
      const score = (pick(row) - mean) / spread;
      return lower ? -score : score;
    });
  };
  const passing = column((row) => row.passing);
  const dribbling = column((row) => row.dribbling);
  const ballWinning = column((row) => row.ballWinning);
  const defence = column((row) => row.tackles, true);
  const rating = column((row) => row.rating);
  return features
    .map((row, index) => ({
      name: row.name,
      appearances: row.appearances,
      score: (passing[index] + dribbling[index] + ballWinning[index] + defence[index] + rating[index]) / 5,
    }))
    .sort((left, right) => right.score - left.score || byName(left.name, right.name));
}

function recorded(matches: readonly PackingMatch[], value: (match: PackingMatch) => number) {
  return matches.some((match) => value(match) > 0);
}

export function buildAwardBoards({
  matches,
  side,
  group,
  period,
  official,
  goalsReason,
}: {
  matches: readonly PackingMatch[];
  side: SeniorSide;
  group: LeaderboardGroup;
  period: string;
  official: OfficialLine[] | null;
  goalsReason?: string;
}): AwardBoard[] {
  const played = periodMatches(matches, side, period);
  const scope = period === totalPeriod ? "these matches" : "this month";
  const totals = totalsFor(played);
  const asOf = longDate([...played].sort((left, right) => left.date.localeCompare(right.date)).at(-1)?.date);
  const dated = (note: string) => (asOf ? `${note} · ${asOf}` : note);

  const ready = (id: string, category: string, title: string, description: string, standings: AwardStanding[], empty = "Nobody has enough games for this award yet."): AwardBoard => ({
    id,
    category,
    title,
    description,
    status: standings.length > 0 ? "ready" : "empty",
    reason: standings.length > 0 ? undefined : empty,
    standings,
  });
  const improved = <T extends { improvement: number }>(rows: T[]) => rows.filter((row) => row.improvement > 0);
  const developmentEmpty = (rows: { improvement: number }[]) =>
    rows.length > 0 && rows.every((row) => row.improvement <= 0)
      ? "Nobody's recent games are ahead of their earlier ones yet."
      : "Nobody has enough games for this award yet.";
  const missing = (id: string, category: string, title: string, description: string, reason: string): AwardBoard => ({
    id,
    category,
    title,
    description,
    status: "unavailable",
    reason,
    standings: [],
  });

  const rising = ratingWindow(played, side, group);
  const playmaker = improvementBoard(played, group, (match) => (match.positivePasses ?? 0) - (match.negativePasses ?? 0));
  const skill = improvementBoard(played, group, (match) => (match.positiveDribbles ?? 0) - (match.negativeDribbles ?? 0));
  const defence = recorded(played, (match) => match.positiveInvolvement ?? 0)
    ? improvementBoard(played, group, (match) => match.positiveInvolvement ?? 0)
    : null;

  const passers = passingLeaderboard(totals, group);
  const dribblers = dribblingLeaderboard(totals, group);
  const oneVOne = totals
    .filter((row) => row.matches >= minimumLeaderboardMatches && row.time > 0 && inGroup(row.name, group))
    .map((row) => ({ name: row.name, appearances: row.matches, rate: row.positiveDribbles / row.time }))
    .sort((left, right) => right.rate - left.rate || byName(left.name, right.name));
  const clean = fewestNegativesLeaderboard(totals, group);
  const decisions = totals
    .filter((row) => row.matches >= minimumLeaderboardMatches && row.time > 0 && inGroup(row.name, group))
    .flatMap((row) => {
      const positive = row.positivePasses + row.positiveDribbles + (row.positiveReceiving ?? 0) + (row.positiveInvolvement ?? 0);
      const negative = row.negativePasses + row.negativeDribbles + row.negativeRuns + (row.negativeTackles ?? 0);
      if (positive + negative === 0) return [];
      return [{ name: row.name, appearances: row.matches, ratio: positive / (positive + negative), positive: positive / row.time }];
    })
    .sort((left, right) => right.ratio - left.ratio || right.positive - left.positive || byName(left.name, right.name));
  const reliable = consistencyLeaderboard(played, side, group);
  const ratings = averageRatingLeaderboard(played, side, group).sort((left, right) => right.average - left.average || byName(left.name, right.name));
  const impact = techniciaLeaderboard(totals, group);
  const complete = completePlayers(played, side, group, totals);
  const ballWinning = recorded(played, (match) => match.positiveInvolvement ?? 0)
    ? totals
        .filter((row) => row.matches >= minimumLeaderboardMatches && row.time > 0 && inGroup(row.name, group))
        .map((row) => ({ name: row.name, appearances: row.matches, rate: (row.positiveInvolvement ?? 0) / row.time }))
        .sort((left, right) => right.rate - left.rate || byName(left.name, right.name))
    : null;
  const wall = recorded(played, (match) => match.negativeTackles ?? 0)
    ? totals
        .filter((row) => row.matches >= minimumLeaderboardMatches && row.time > 0 && inGroup(row.name, group))
        .map((row) => ({ name: row.name, appearances: row.matches, rate: (row.negativeTackles ?? 0) / row.time }))
        .sort((left, right) => left.rate - right.rate || right.appearances - left.appearances || byName(left.name, right.name))
    : null;

  const sheetApps = new Map<string, number>();
  for (const match of played) sheetApps.set(match.name, (sheetApps.get(match.name) ?? 0) + 1);
  const officialByName = new Map((official ?? []).map((line) => [line.name, line]));
  const ironNames = new Set<string>([...sheetApps.keys(), ...officialByName.keys()]);
  const iron = [...ironNames]
    .filter((name) => inGroup(name, group))
    .map((name) => ({
      name,
      appearances: Math.max(sheetApps.get(name) ?? 0, officialByName.get(name)?.appearances ?? 0),
      goals: officialByName.get(name)?.goals ?? 0,
    }))
    .filter((row) => row.appearances > 0)
    .sort((left, right) => right.appearances - left.appearances || right.goals - left.goals || byName(left.name, right.name));
  const boot = official
    ? [...ironNames]
        .filter((name) => inGroup(name, group))
        .map((name) => ({
          name,
          appearances: Math.max(sheetApps.get(name) ?? 0, officialByName.get(name)?.appearances ?? 0),
          goals: officialByName.get(name)?.goals ?? 0,
        }))
        .filter((row) => row.appearances >= minimumLeaderboardMatches)
        .sort((left, right) => right.goals - left.goals || left.appearances - right.appearances || byName(left.name, right.name))
    : null;

  return [
    ready(
      "rising-star",
      "development",
      "Rising Star",
      "Biggest rise in average match rating. The last 3 games are compared with the 3 before them.",
      podium(improved(rising), (row) => signed(row.improvement), dated("Rating change")),
      developmentEmpty(rising),
    ),
    ready(
      "playmaker-progress",
      "development",
      "Most Improved Playmaker",
      "Biggest rise in passing balance per 20 minutes across that same pair of 3-game windows.",
      podium(improved(playmaker), (row) => signed(row.improvement), dated("Passing change per 20 min")),
      developmentEmpty(playmaker),
    ),
    ready(
      "skill-progression",
      "development",
      "Skill Progression",
      "Biggest rise in dribbling balance per 20 minutes across that same pair of 3-game windows.",
      podium(improved(skill), (row) => signed(row.improvement), dated("Dribbling change per 20 min")),
      developmentEmpty(skill),
    ),
    defence
      ? ready(
          "defensive-development",
          "development",
          "Defensive Development",
          "Biggest rise in ball-winning actions per 20 minutes. That is the defensive packing count on the sheet.",
          podium(improved(defence), (row) => signed(row.improvement), dated("Ball winning change per 20 min")),
          developmentEmpty(defence),
        )
      : missing(
          "defensive-development",
          "development",
          "Defensive Development",
          "Biggest rise in defensive contribution.",
          `The sheet has no ball-winning actions for this team in ${scope}, so this award is not given.`,
        ),
    ready(
      "game-changer",
      "performance",
      "Game Changer",
      "How far the weighted packing score sits above the unweighted score, per 20 minutes. A higher gap ranks higher.",
      podium(
        impact.map((row) => ({ ...row, appearances: totals.find((total) => total.name === row.name)?.matches ?? 0 })),
        (row) => signed(row.quality),
        dated("Weighted minus unweighted"),
      ),
    ),
    ready(
      "complete-player",
      "performance",
      "The Complete Player",
      "Passing, dribbling, ball winning, defence and match rating, each scaled to this squad so one stat cannot dominate.",
      podium(complete, (row) => signed(row.score), dated("All-round score")),
    ),
    ready(
      "top-performer",
      "performance",
      "Top Performer",
      "Highest average match rating. Two games are required.",
      podium(ratings, (row) => row.average.toFixed(1), dated("Average match rating")),
    ),
    ready(
      "passing-maestro",
      "technical",
      "Passing Maestro",
      "Best passing balance per 20 minutes: positive passes minus negative passes.",
      podium(passers, (row) => signed(row.balance), dated("Passing balance per 20 min")),
    ),
    ready(
      "one-v-one",
      "technical",
      "1v1 Specialist",
      "Most successful dribbles per 20 minutes, before negative dribbles are taken off.",
      podium(oneVOne, (row) => points(row.rate), dated("Positive dribbles per 20 min")),
    ),
    ready(
      "dribble-king",
      "technical",
      "Dribble King",
      "Best dribbling balance per 20 minutes: positive dribbles minus negative dribbles.",
      podium(dribblers, (row) => signed(row.balance), dated("Dribbling balance per 20 min")),
    ),
    ready(
      "clean-operator",
      "efficiency",
      "Clean Operator",
      "Fewest negative passes, dribbles and runs per 20 minutes. A lower number ranks higher.",
      podium(clean, (row) => points(row.total), dated("Negative actions per 20 min")),
    ),
    ready(
      "decision-maker",
      "efficiency",
      "Decision Maker",
      "Positive actions as a share of positive and negative actions. Players with no recorded actions are left out.",
      podium(decisions, (row) => `${Math.round(row.ratio * 100)}%`, dated("Positive share of actions")),
    ),
    ready(
      "mr-reliable",
      "reliability",
      "Mr Reliable",
      "Steadiest match ratings. The spread is the standard deviation, four games are required, and a lower spread ranks higher.",
      podium(reliable, (row) => row.gap.toFixed(2), dated("Rating standard deviation")),
    ),
    ready(
      "iron-man",
      "reliability",
      "Iron Man",
      official ? "Most appearances, using the higher of the packing sheet and the official competition tally." : `Most appearances on the packing sheet for ${scope}.`,
      podium(iron, (row) => String(row.appearances), dated("Appearances")),
    ),
    boot
      ? ready(
          "golden-boot",
          "skills",
          "Golden Boot",
          "Most official competition goals. Two appearances are required. Tied goals go to the player with fewer appearances.",
          podium(boot, (row) => String(row.goals), dated("Official goals")),
        )
      : missing(
          "golden-boot",
          "skills",
          "Golden Boot",
          "Most goals scored.",
          goalsReason ?? "Official goals are kept for the competition as a whole, so Golden Boot is on the Total tab.",
        ),
    wall
      ? ready(
          "defensive-wall",
          "skills",
          "Defensive Wall",
          "Fewest negative tackles per 20 minutes. A lower number ranks higher. A tie goes to the player with more appearances.",
          podium(wall, (row) => points(row.rate), dated("Negative tackles per 20 min")),
        )
      : missing(
          "defensive-wall",
          "skills",
          "Defensive Wall",
          "Fewest negative tackles.",
          `No negative tackles are recorded for this team in ${scope}.`,
        ),
    ballWinning
      ? ready(
          "ball-winner",
          "skills",
          "Ball Winner",
          "Most ball-winning actions per 20 minutes. The sheet calls this positive involvement.",
          podium(ballWinning, (row) => points(row.rate), dated("Ball winning per 20 min")),
        )
      : missing(
          "ball-winner",
          "skills",
          "Ball Winner",
          "Most successful defensive recoveries.",
          `No ball-winning actions are recorded for this team in ${scope}. A separate recoveries column would be needed.`,
        ),
  ];
}

export type CabinetAward = AwardStanding & {
  id: string;
  title: string;
  category: string;
  period: string;
  periodKey: string;
};

export function awardsCabinet({
  name,
  matches,
  side,
  official,
}: {
  name: string;
  matches: readonly PackingMatch[];
  side: SeniorSide;
  official: OfficialLine[] | null;
}) {
  const sideMatches = matches.filter((match) => match.side === side);
  const boards = buildAwardBoards({
    matches: sideMatches,
    side,
    group: isLeaderboardGoalkeeper(name) ? "goalkeepers" : "outfield",
    period: totalPeriod,
    official,
  });
  const awards: CabinetAward[] = [];
  for (const board of boards) {
    const standing = board.standings.find((row) => row.name === name);
    if (!standing) continue;
    awards.push({ ...standing, id: board.id, title: board.title, category: board.category, period: periodLabel(totalPeriod), periodKey: totalPeriod });
  }
  awards.sort((left, right) => left.place - right.place || byName(left.title, right.title));
  return { awards, highest: awards };
}
