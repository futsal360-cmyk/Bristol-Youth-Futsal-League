import type { MatchResult } from "@/data/senior-profiles";
import { averagePackingRating, minimumSideGames, type SeniorSide, type SideGame } from "@/data/senior-teams";

export type PackingFocus = "overall" | "attacking" | "defensive" | "passing" | "dribbling" | "receiving";
export type TrendMetric = "net" | "pp" | "np" | "pd" | "nd" | "pr" | "pi" | "nt" | "nr";
export type TrendMode = "match" | "rolling" | "season";

export type TeamPackingFilters = {
  season: string;
  competition: string;
  from: string;
  to: string;
};

export const focusChoices: { id: PackingFocus; label: string }[] = [
  { id: "overall", label: "Overall" },
  { id: "attacking", label: "Attacking" },
  { id: "defensive", label: "Defensive" },
  { id: "passing", label: "Passing" },
  { id: "dribbling", label: "Dribbling" },
  { id: "receiving", label: "Receiving" },
];

export const trendMetrics: { id: TrendMetric; label: string; negative: boolean }[] = [
  { id: "net", label: "Packing contribution", negative: false },
  { id: "pp", label: "Positive passes", negative: false },
  { id: "np", label: "Negative passes", negative: true },
  { id: "pd", label: "Positive dribbles", negative: false },
  { id: "nd", label: "Negative dribbles", negative: true },
  { id: "pr", label: "Positive receives", negative: false },
  { id: "pi", label: "Positive interceptions", negative: false },
  { id: "nt", label: "Negative tackles", negative: true },
  { id: "nr", label: "Negative following runners", negative: true },
];

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function seasonKey(date: string) {
  const match = date.match(/^(\d{4})-(\d{2})-/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const start = month >= 9 ? year : year - 1;
  return `${start}/${String(start + 1).slice(2)}`;
}

export function formatMatchDate(date: string) {
  const match = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return date;
  return `${Number(match[3])} ${months[Number(match[2]) - 1] ?? ""} ${match[1]}`;
}

export function filterSideGames(games: readonly SideGame[], side: SeniorSide, filters: TeamPackingFilters) {
  return games.filter((game) => {
    if (game.side !== side) return false;
    if (filters.season !== "all" && seasonKey(game.date) !== filters.season) return false;
    if (filters.competition !== "all" && (game.league ?? "") !== filters.competition) return false;
    if (filters.from && game.date < filters.from) return false;
    if (filters.to && game.date > filters.to) return false;
    return true;
  });
}

export function seasonChoices(games: readonly SideGame[], side: SeniorSide) {
  const seasons = new Set<string>();
  for (const game of games) {
    if (game.side !== side) continue;
    const season = seasonKey(game.date);
    if (season) seasons.add(season);
  }
  return [...seasons].sort();
}

export function competitionChoices(games: readonly SideGame[], side: SeniorSide, season: string) {
  const codes = new Set<string>();
  for (const game of games) {
    if (game.side !== side || !game.league) continue;
    if (season !== "all" && seasonKey(game.date) !== season) continue;
    codes.add(game.league);
  }
  return [...codes].sort();
}

type Count = {
  positivePasses: number;
  negativePasses: number;
  positiveDribbles: number;
  negativeDribbles: number;
  positiveReceiving: number;
  positiveInvolvement: number;
  negativeTackles: number;
  negativeRuns: number;
  positive: number;
  negative: number;
  time: number;
};

function emptyCount(): Count {
  return {
    positivePasses: 0,
    negativePasses: 0,
    positiveDribbles: 0,
    negativeDribbles: 0,
    positiveReceiving: 0,
    positiveInvolvement: 0,
    negativeTackles: 0,
    negativeRuns: 0,
    positive: 0,
    negative: 0,
    time: 0,
  };
}

function addGame(total: Count, game: SideGame) {
  total.positivePasses += game.positivePasses ?? 0;
  total.negativePasses += game.negativePasses ?? 0;
  total.positiveDribbles += game.positiveDribbles ?? 0;
  total.negativeDribbles += game.negativeDribbles ?? 0;
  total.positiveReceiving += game.positiveReceiving ?? 0;
  total.positiveInvolvement += game.positiveInvolvement ?? 0;
  total.negativeTackles += game.negativeTackles ?? 0;
  total.negativeRuns += game.negativeRuns ?? 0;
  total.positive += game.positive ?? 0;
  total.negative += game.negative ?? 0;
  total.time += game.time;
}

export type FixturePack = Count & {
  key: string;
  date: string;
  opponent: string;
  result?: MatchResult;
  score?: string;
  league?: string;
  recorded: boolean;
};

export function fixturesFrom(games: readonly SideGame[]): FixturePack[] {
  const grouped = new Map<string, FixturePack>();
  for (const game of games) {
    const key = `${game.date}|${game.opponent ?? ""}`;
    const current = grouped.get(key) ?? { ...emptyCount(), key, date: game.date, opponent: game.opponent || game.date, recorded: false };
    addGame(current, game);
    if (!current.result && game.result) current.result = game.result;
    if (!current.score && game.score) current.score = game.score;
    if (!current.league && game.league) current.league = game.league;
    if (game.time > 0 && game.positivePasses !== undefined) current.recorded = true;
    grouped.set(key, current);
  }
  return [...grouped.values()].sort((left, right) => left.date.localeCompare(right.date) || left.opponent.localeCompare(right.opponent, "en"));
}

export function recordedFixtures(fixtures: readonly FixturePack[]) {
  return fixtures.filter((fixture) => fixture.recorded);
}

function sumRecorded(fixtures: readonly FixturePack[]) {
  const total = emptyCount();
  for (const fixture of recordedFixtures(fixtures)) {
    total.positivePasses += fixture.positivePasses;
    total.negativePasses += fixture.negativePasses;
    total.positiveDribbles += fixture.positiveDribbles;
    total.negativeDribbles += fixture.negativeDribbles;
    total.positiveReceiving += fixture.positiveReceiving;
    total.positiveInvolvement += fixture.positiveInvolvement;
    total.negativeTackles += fixture.negativeTackles;
    total.negativeRuns += fixture.negativeRuns;
    total.positive += fixture.positive;
    total.negative += fixture.negative;
    total.time += fixture.time;
  }
  return total;
}

export type PeriodChange = { earlier: number; latest: number; change: number; percent: number; matches: number };

function rateOf(rows: readonly FixturePack[], pick: (fixture: FixturePack) => number) {
  if (rows.length === 0) return null;
  return rows.reduce((sum, fixture) => sum + pick(fixture), 0) / rows.length;
}

// Both blocks are taken from the matches already in this view, in date order.
// They are the same length, at least two matches each. Nothing outside the active filters is added.
export function equivalentPeriods(current: readonly FixturePack[]) {
  const recorded = recordedFixtures(current);
  const count = Math.floor(recorded.length / 2);
  if (count < 2) return null;
  return { earlier: recorded.slice(recorded.length - count * 2, recorded.length - count), latest: recorded.slice(-count) };
}

export function periodChange(current: readonly FixturePack[], pick: (fixture: FixturePack) => number): PeriodChange | null {
  const periods = equivalentPeriods(current);
  if (!periods) return null;
  const earlier = rateOf(periods.earlier, pick);
  const latest = rateOf(periods.latest, pick);
  if (earlier == null || latest == null) return null;
  if (earlier === 0) return null;
  const percent = ((latest - earlier) / Math.abs(earlier)) * 100;
  return { earlier, latest, change: latest - earlier, percent, matches: periods.latest.length };
}

export type PackingStat = {
  label: string;
  total: number;
  perMatch: number | null;
  matchCount: number;
  negative: boolean;
  change: PeriodChange | null;
  matches: { date: string; opponent: string; value: number }[];
};

function stat(label: string, fixtures: readonly FixturePack[], pick: (fixture: FixturePack) => number, negative: boolean): PackingStat {
  const recorded = recordedFixtures(fixtures);
  const total = recorded.reduce((sum, fixture) => sum + pick(fixture), 0);
  return {
    label,
    total,
    matchCount: recorded.length,
    perMatch: recorded.length === 0 ? null : total / recorded.length,
    negative,
    change: periodChange(fixtures, pick),
    matches: recorded.map((fixture) => ({ date: fixture.date, opponent: fixture.opponent, value: pick(fixture) })),
  };
}

export function attackingStats(fixtures: readonly FixturePack[]): PackingStat[] {
  return [
    stat("Positive passes", fixtures, (fixture) => fixture.positivePasses, false),
    stat("Negative passes", fixtures, (fixture) => fixture.negativePasses, true),
    stat("Positive dribbles", fixtures, (fixture) => fixture.positiveDribbles, false),
    stat("Negative dribbles", fixtures, (fixture) => fixture.negativeDribbles, true),
    stat("Positive receives", fixtures, (fixture) => fixture.positiveReceiving, false),
  ];
}

export function defensiveStats(fixtures: readonly FixturePack[]): PackingStat[] {
  return [
    stat("Positive interceptions", fixtures, (fixture) => fixture.positiveInvolvement, false),
    stat("Negative tackles", fixtures, (fixture) => fixture.negativeTackles, true),
    stat("Negative following runners", fixtures, (fixture) => fixture.negativeRuns, true),
  ];
}

export function teamTotals(fixtures: readonly FixturePack[]) {
  const total = sumRecorded(fixtures);
  const games = recordedFixtures(fixtures).length;
  return {
    positive: total.positive,
    negative: total.negative,
    net: total.positive - total.negative,
    perMatch: games === 0 ? null : (total.positive - total.negative) / games,
    games,
    netChange: periodChange(fixtures, (fixture) => fixture.positive - fixture.negative),
    positiveChange: periodChange(fixtures, (fixture) => fixture.positive),
    negativeChange: periodChange(fixtures, (fixture) => fixture.negative),
  };
}

function perMatchValue(fixtures: readonly FixturePack[], pick: (fixture: FixturePack) => number) {
  const recorded = recordedFixtures(fixtures);
  if (recorded.length === 0) return null;
  return recorded.reduce((sum, fixture) => sum + pick(fixture), 0) / recorded.length;
}

type CoachingArea = {
  name: string;
  positive: number;
  negative: number;
  share: number;
  positiveText: string;
  negativeText: string;
};

export type TrainingArea = "Passing" | "Dribbling" | "Defence";

export type TrainingPriority = { area: TrainingArea; text: string };

export type CoachingInsight = { strengths: string[]; weaknesses: string[]; priorities: TrainingPriority[]; receives: string };

export function coachingInsight(fixtures: readonly FixturePack[]): CoachingInsight | null {
  const recorded = recordedFixtures(fixtures);
  const games = recorded.length;
  if (games === 0) return null;
  const rate = (pick: (fixture: FixturePack) => number) => perMatchValue(fixtures, pick) ?? 0;
  const passesFor = rate((fixture) => fixture.positivePasses);
  const passesAgainst = rate((fixture) => fixture.negativePasses);
  const dribblesFor = rate((fixture) => fixture.positiveDribbles);
  const dribblesAgainst = rate((fixture) => fixture.negativeDribbles);
  const receiveTotal = recorded.reduce((sum, fixture) => sum + fixture.positiveReceiving, 0);
  const receives = games === 0 ? 0 : receiveTotal / games;
  const interceptions = rate((fixture) => fixture.positiveInvolvement);
  const tackles = rate((fixture) => fixture.negativeTackles);
  const runners = rate((fixture) => fixture.negativeRuns);
  const across = `across ${games} ${games === 1 ? "match" : "matches"} with a recorded court time`;
  const areas: CoachingArea[] = [
    {
      name: "Passing",
      positive: passesFor,
      negative: passesAgainst,
      share: passesFor + passesAgainst === 0 ? 0 : passesAgainst / (passesFor + passesAgainst),
      positiveText: `${oneDecimal(passesFor)} positive passes per match`,
      negativeText: `${oneDecimal(passesAgainst)} negative passes per match`,
    },
    {
      name: "Dribbling",
      positive: dribblesFor,
      negative: dribblesAgainst,
      share: dribblesFor + dribblesAgainst === 0 ? 0 : dribblesAgainst / (dribblesFor + dribblesAgainst),
      positiveText: `${oneDecimal(dribblesFor)} positive dribbles per match`,
      negativeText: `${oneDecimal(dribblesAgainst)} negative dribbles per match`,
    },
    {
      name: "Defence",
      positive: interceptions,
      negative: tackles + runners,
      share: interceptions + tackles + runners === 0 ? 0 : (tackles + runners) / (interceptions + tackles + runners),
      positiveText: `${oneDecimal(interceptions)} positive interceptions per match`,
      negativeText: `${oneDecimal(tackles)} negative tackles and ${oneDecimal(runners)} negative following runners per match`,
    },
  ].filter((area) => area.positive + area.negative > 0);
  const byShare = [...areas].sort((left, right) => left.share - right.share || left.name.localeCompare(right.name, "en"));
  const weaker = byShare.filter((area) => area.negative >= area.positive);
  const watched = weaker.length > 0 ? [...weaker].sort((left, right) => right.share - left.share) : byShare.filter((area) => area.negative > 0).slice(-1);
  const watchedNames = new Set(watched.filter((area) => area.positive > area.negative).map((area) => area.name));
  const strengths = byShare.filter((area) => area.positive > area.negative && !watchedNames.has(area.name));
  const describe = (area: CoachingArea) => `${area.name}: ${area.positiveText}, against ${area.negativeText}, ${across}. Negative actions are ${oneDecimal(area.share * 100)}% of this category.`;
  const defenceDetail = (area: CoachingArea) => {
    if (area.name !== "Defence") return "";
    if (tackles === 0 && runners === 0) return "";
    const larger = tackles >= runners ? `Negative tackles are the larger defensive negative, at ${oneDecimal(tackles)} per match.` : `Negative following runners are the larger defensive negative, at ${oneDecimal(runners)} per match.`;
    return ` ${larger}`;
  };
  return {
    strengths: strengths.length > 0
      ? strengths.map(describe)
      : byShare.some((area) => area.positive > area.negative)
        ? [`Every recorded category has more positive actions than negative actions per match, ${across}.`]
        : [`No category has more positive actions than negative actions per match, ${across}.`],
    weaknesses: watched.length === 0
      ? [`No negative actions are recorded, ${across}.`]
      : watched.map((area) => {
          const reason = area.negative >= area.positive
            ? "This is a weakness because the negative actions in this category are at least as frequent as the positive actions."
            : "Positive actions still lead in this category. It is listed here because it has the largest share of negative actions inside its own category.";
          return `${describe(area)} ${reason}${defenceDetail(area)}`;
        }),
    priorities: watched.flatMap((area) => {
      if (area.name !== "Passing" && area.name !== "Dribbling" && area.name !== "Defence") return [];
      return [{ area: area.name, text: `Work on ${area.name.toLowerCase()}. The negative actions are ${area.negativeText}, set against ${area.positiveText}, ${across}.` }];
    }),
    receives: `Positive receives are ${oneDecimal(receives)} per match, ${across} (${whole(receiveTotal)} in total). The sheet has no negative receiving action, so receives are reported on their own.`,
  };
}

function metricValue(fixture: FixturePack, metric: TrendMetric) {
  if (metric === "net") return fixture.positive - fixture.negative;
  if (metric === "pp") return fixture.positivePasses;
  if (metric === "np") return fixture.negativePasses;
  if (metric === "pd") return fixture.positiveDribbles;
  if (metric === "nd") return fixture.negativeDribbles;
  if (metric === "pr") return fixture.positiveReceiving;
  if (metric === "pi") return fixture.positiveInvolvement;
  if (metric === "nt") return fixture.negativeTackles;
  return fixture.negativeRuns;
}

export type TrendPoint = { date: string; opponent: string; value: number; window: number };

export function trendSeries(fixtures: readonly FixturePack[], metric: TrendMetric, mode: TrendMode): TrendPoint[] {
  const recorded = recordedFixtures(fixtures);
  const matchValues = recorded.map((fixture) => ({ date: fixture.date, opponent: fixture.opponent, value: metricValue(fixture, metric), window: 1 }));
  if (mode === "match") return matchValues;
  if (mode === "rolling") {
    return matchValues.map((point, index) => {
      const window = matchValues.slice(Math.max(0, index - 2), index + 1);
      const value = window.reduce((sum, item) => sum + item.value, 0) / window.length;
      return { ...point, value, window: window.length };
    });
  }
  let sum = 0;
  return matchValues.map((point, index) => {
    sum += point.value;
    return { ...point, value: sum / (index + 1), window: index + 1 };
  });
}

function focusCount(game: SideGame, focus: PackingFocus) {
  const passes = game.positivePasses ?? 0;
  const negativePasses = game.negativePasses ?? 0;
  const dribbles = game.positiveDribbles ?? 0;
  const negativeDribbles = game.negativeDribbles ?? 0;
  const receiving = game.positiveReceiving ?? 0;
  const interceptions = game.positiveInvolvement ?? 0;
  const tackles = game.negativeTackles ?? 0;
  const runners = game.negativeRuns ?? 0;
  if (focus === "attacking") return { positive: passes + dribbles + receiving, negative: negativePasses + negativeDribbles };
  if (focus === "defensive") return { positive: interceptions, negative: tackles + runners };
  if (focus === "passing") return { positive: passes, negative: negativePasses };
  if (focus === "dribbling") return { positive: dribbles, negative: negativeDribbles };
  if (focus === "receiving") return { positive: receiving, negative: null };
  return { positive: game.positive ?? 0, negative: game.negative ?? 0 };
}

export type SampleStatus = "established" | "developing" | "limited";

export function sampleStatus(appearances: number): SampleStatus {
  if (appearances >= 4) return "established";
  if (appearances >= 2) return "developing";
  return "limited";
}

export const sampleStatusLabel: Record<SampleStatus, string> = {
  established: "Established",
  developing: "Developing sample",
  limited: "Limited data",
};

export type SquadPackingRow = {
  name: string;
  appearances: number;
  status: SampleStatus;
  contribution: number | null;
  positive: number | null;
  negative: number | null;
  rating: number | null;
  trend: number | null;
};

function periodRate(rows: readonly { positive: number; negative: number | null; time: number }[]) {
  if (rows.length < minimumSideGames) return null;
  const minutes = rows.reduce((sum, row) => sum + row.time, 0);
  if (minutes <= 0) return null;
  const net = rows.reduce((sum, row) => sum + row.positive - (row.negative ?? 0), 0);
  return net / minutes;
}

export function squadPacking(games: readonly SideGame[], side: SeniorSide, focus: PackingFocus): SquadPackingRow[] {
  const names = [...new Set(games.filter((game) => game.side === side && game.time > 0).map((game) => game.name))];
  return names.map((name) => {
    const played = games.filter((game) => game.side === side && game.name === name && game.time > 0 && game.positivePasses !== undefined);
    const byFixture = new Map<string, { date: string; positive: number; negative: number | null; time: number }>();
    for (const game of played) {
      const key = `${game.date}|${game.opponent ?? ""}`;
      const part = focusCount(game, focus);
      const current = byFixture.get(key) ?? { date: game.date, positive: 0, negative: part.negative === null ? null : 0, time: 0 };
      current.positive += part.positive;
      if (part.negative !== null) current.negative = (current.negative ?? 0) + part.negative;
      current.time += game.time;
      byFixture.set(key, current);
    }
    const fixtures = [...byFixture.values()];
    const time = fixtures.reduce((sum, fixture) => sum + fixture.time, 0);
    const positive = fixtures.reduce((sum, fixture) => sum + fixture.positive, 0);
    const negativeValues = fixtures.flatMap((fixture) => (fixture.negative === null ? [] : [fixture.negative]));
    const negative = negativeValues.length === 0 ? null : negativeValues.reduce((sum, value) => sum + value, 0);
    const contribution = time > 0 ? (positive - (negative ?? 0)) / time : null;
    const ordered = [...fixtures].sort((left, right) => left.date.localeCompare(right.date));
    const count = Math.floor(ordered.length / 2);
    const earlier = count < minimumSideGames ? null : periodRate(ordered.slice(ordered.length - count * 2, ordered.length - count));
    const latest = count < minimumSideGames ? null : periodRate(ordered.slice(ordered.length - count));
    const trend = earlier == null || latest == null ? null : latest - earlier;
    return {
      name,
      appearances: fixtures.length,
      status: sampleStatus(fixtures.length),
      contribution,
      positive: time > 0 ? positive / time : null,
      negative: time > 0 && negative !== null ? negative / time : null,
      rating: averagePackingRating(name, side, games),
      trend,
    };
  });
}

export type ComparisonRow = { name: string; value: number; delta: number };

export type ComparisonBoard = { label: string; note: string; average: number; rows: ComparisonRow[] };

function rateRows(games: readonly SideGame[], side: SeniorSide, pick: (game: SideGame) => number) {
  const names = [...new Set(games.filter((game) => game.side === side).map((game) => game.name))];
  return names.flatMap((name) => {
    const played = games.filter((game) => game.name === name && game.side === side && game.time > 0 && game.positivePasses !== undefined);
    const fixtures = new Set(played.map((game) => `${game.date}|${game.opponent ?? ""}`));
    if (fixtures.size < minimumSideGames) return [];
    const time = played.reduce((sum, game) => sum + game.time, 0);
    if (time <= 0) return [];
    return [{ name, value: played.reduce((sum, game) => sum + pick(game), 0) / time }];
  });
}

function comparison(label: string, note: string, games: readonly SideGame[], side: SeniorSide, pick: (game: SideGame) => number): ComparisonBoard | null {
  const rows = rateRows(games, side, pick);
  if (rows.length < 2) return null;
  const average = rows.reduce((sum, row) => sum + row.value, 0) / rows.length;
  return {
    label,
    note,
    average,
    rows: rows
      .map((row) => ({ ...row, delta: row.value - average }))
      .sort((left, right) => right.delta - left.delta || left.name.localeCompare(right.name, "en")),
  };
}

export type DevelopmentOpportunity = {
  name: string;
  appearances: number;
  rate: number;
  gap: number;
  positive: number | null;
  negative: number | null;
};

export function developmentOpportunities(games: readonly SideGame[], side: SeniorSide, area: TrainingArea) {
  const focus: PackingFocus = area === "Passing" ? "passing" : area === "Dribbling" ? "dribbling" : "defensive";
  const established = squadPacking(games, side, focus).filter((row) => row.status === "established" && row.contribution != null);
  if (established.length === 0) return null;
  const average = established.reduce((sum, row) => sum + (row.contribution ?? 0), 0) / established.length;
  const players = established.flatMap((row) => {
    const rate = row.contribution ?? 0;
    const gap = average - rate;
    if (gap <= 0) return [];
    return [{ name: row.name, appearances: row.appearances, rate, gap, positive: row.positive, negative: row.negative }];
  }).sort((left, right) => right.gap - left.gap || left.name.localeCompare(right.name, "en"));
  return { average, players };
}

export function comparisonBoards(games: readonly SideGame[], side: SeniorSide) {
  return [
    comparison("Packing contribution", "Positive actions minus negative actions, per 20 minutes. Players with fewer than two appearances are left out.", games, side, (game) => (game.positive ?? 0) - (game.negative ?? 0)),
    comparison("Positive passing", "Positive passes per 20 minutes.", games, side, (game) => game.positivePasses ?? 0),
    comparison("Positive dribbling", "Positive dribbles per 20 minutes.", games, side, (game) => game.positiveDribbles ?? 0),
    comparison("Receiving", "Positive receives per 20 minutes.", games, side, (game) => game.positiveReceiving ?? 0),
    comparison("Defensive", "Positive interceptions minus negative tackles and negative following runners, per 20 minutes.", games, side, (game) => (game.positiveInvolvement ?? 0) - (game.negativeTackles ?? 0) - (game.negativeRuns ?? 0)),
  ].flatMap((board) => (board ? [board] : []));
}

export function signed(value: number) {
  const rounded = Math.round(value * 10) / 10;
  const text = Math.abs(rounded) % 1 === 0 ? String(Math.abs(Math.trunc(rounded))) : oneDecimal(Math.abs(value));
  if (rounded > 0) return `+${text}`;
  if (rounded < 0) return `-${text}`;
  return "0";
}

export function oneDecimal(value: number) {
  return (Math.round(value * 10) / 10).toFixed(1);
}

export function percentText(value: number) {
  const rounded = Math.round(value * 10) / 10;
  const text = Math.abs(rounded).toFixed(1);
  if (rounded > 0) return `+${text}%`;
  if (rounded < 0) return `-${text}%`;
  return "0%";
}

export function whole(value: number) {
  return Number.isInteger(value) ? String(value) : oneDecimal(value);
}
