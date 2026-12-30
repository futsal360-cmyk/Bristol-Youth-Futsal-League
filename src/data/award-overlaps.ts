import {
  isLeaderboardGoalkeeper,
  isLeaderboardOutfield,
  minimumLeaderboardMatches,
  type LeaderboardGroup,
  type PackingMatch,
} from "@/data/senior-leaderboard";
import { matchMonth, totalPeriod, type OfficialLine } from "@/data/senior-awards";
import { averagePackingRating, type SeniorSide } from "@/data/senior-teams";

// Overlap graphs use the same packing sheet as the awards cabinet.
// A player needs two games for the selected team. Packing games and official
// appearances both count, matching Golden Boot. Packing time is still required
// so shots, dribbles, and the other rates can be drawn. Each circle holds the
// top quarter of that squad for one measure. Ties at the cutoff stay in the circle.

export type OverlapMetric = {
  id: string;
  label: string;
  unit: string;
  lowerIsBetter?: boolean;
};

export type OverlapPlayer = {
  name: string;
  appearances: number;
  values: [string, string, string];
  circles: [boolean, boolean, boolean];
};

export type OverlapGraph = {
  id: string;
  title: string;
  summary: string;
  metrics: [OverlapMetric, OverlapMetric, OverlapMetric];
  players: OverlapPlayer[];
  eligible: number;
  empty?: string;
};

type SquadRow = {
  name: string;
  appearances: number;
  time: number;
  positivePasses: number;
  negativePasses: number;
  positiveDribbles: number;
  negativeDribbles: number;
  positiveReceiving: number;
  positiveInvolvement: number;
  negativeTackles: number;
  negativeRuns: number;
  shots: number;
  weighted: number;
  rating: number | null;
  goals: number | null;
};

function inGroup(name: string, group: LeaderboardGroup) {
  return group === "goalkeepers" ? isLeaderboardGoalkeeper(name) : isLeaderboardOutfield(name);
}

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

function perTwenty(count: number, time: number) {
  return time > 0 ? count / time : 0;
}

function formatRate(value: number) {
  return round2(value).toFixed(2);
}

function formatCount(value: number) {
  return String(value);
}

function periodMatches(matches: readonly PackingMatch[], side: SeniorSide, period: string) {
  return matches.filter((match) => match.side === side && (period === totalPeriod || matchMonth(match.date) === period));
}

function overlapNameKey(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function officialByKey(official: OfficialLine[] | null) {
  return new Map((official ?? []).map((line) => [overlapNameKey(line.name), line]));
}

function squadRows(
  matches: readonly PackingMatch[],
  side: SeniorSide,
  group: LeaderboardGroup,
  official: OfficialLine[] | null,
): SquadRow[] {
  const byName = new Map<string, SquadRow>();
  for (const match of matches) {
    const current = byName.get(match.name) ?? {
      name: match.name,
      appearances: 0,
      time: 0,
      positivePasses: 0,
      negativePasses: 0,
      positiveDribbles: 0,
      negativeDribbles: 0,
      positiveReceiving: 0,
      positiveInvolvement: 0,
      negativeTackles: 0,
      negativeRuns: 0,
      shots: 0,
      weighted: 0,
      rating: null,
      goals: null,
    };
    current.appearances += 1;
    current.time += match.time;
    current.positivePasses += match.positivePasses ?? 0;
    current.negativePasses += match.negativePasses ?? 0;
    current.positiveDribbles += match.positiveDribbles ?? 0;
    current.negativeDribbles += match.negativeDribbles ?? 0;
    current.positiveReceiving += match.positiveReceiving ?? 0;
    current.positiveInvolvement += match.positiveInvolvement ?? 0;
    current.negativeTackles += match.negativeTackles ?? 0;
    current.negativeRuns += match.negativeRuns ?? 0;
    current.shots += match.shots ?? 0;
    current.weighted += match.weighted ?? match.positive - match.negative;
    byName.set(match.name, current);
  }
  const officialLines = officialByKey(official);
  return [...byName.values()]
    .filter((row) => {
      const officialGames = officialLines.get(overlapNameKey(row.name))?.appearances ?? 0;
      return Math.max(row.appearances, officialGames) >= minimumLeaderboardMatches && row.time > 0 && inGroup(row.name, group);
    })
    .map((row) => ({
      ...row,
      rating: averagePackingRating(row.name, side, matches),
      goals: official ? (officialLines.get(overlapNameKey(row.name))?.goals ?? 0) : null,
    }));
}

function recorded(rows: SquadRow[], value: (row: SquadRow) => number) {
  return rows.some((row) => value(row) > 0);
}

function topQuarter(rows: SquadRow[], value: (row: SquadRow) => number | null, lowerIsBetter = false) {
  const ranked = rows
    .flatMap((row) => {
      const raw = value(row);
      if (raw == null || !Number.isFinite(raw)) return [];
      return [{ row, score: round2(raw) }];
    })
    .sort((left, right) => (lowerIsBetter ? left.score - right.score : right.score - left.score) || left.row.name.localeCompare(right.row.name, "en"));
  if (ranked.length === 0) return new Set<string>();
  const take = Math.max(1, Math.ceil(ranked.length / 4));
  const cutoff = ranked[Math.min(take, ranked.length) - 1]?.score;
  if (cutoff == null) return new Set<string>();
  return new Set(ranked.filter((item) => (lowerIsBetter ? item.score <= cutoff : item.score >= cutoff)).map((item) => item.row.name));
}

function graphFrom(
  id: string,
  title: string,
  summary: string,
  metrics: [OverlapMetric, OverlapMetric, OverlapMetric],
  rows: SquadRow[],
  values: [(row: SquadRow) => number | null, (row: SquadRow) => number | null, (row: SquadRow) => number | null],
  format: [(row: SquadRow) => string, (row: SquadRow) => string, (row: SquadRow) => string],
): OverlapGraph {
  if (rows.length < 2) {
    return {
      id,
      title,
      summary,
      metrics,
      players: [],
      eligible: rows.length,
      empty: "Two players with two games each are needed before this overlap can be drawn.",
    };
  }
  const circles = [
    topQuarter(rows, values[0], metrics[0].lowerIsBetter),
    topQuarter(rows, values[1], metrics[1].lowerIsBetter),
    topQuarter(rows, values[2], metrics[2].lowerIsBetter),
  ] as const;
  const players = rows
    .filter((row) => circles[0].has(row.name) || circles[1].has(row.name) || circles[2].has(row.name))
    .map((row) => ({
      name: row.name,
      appearances: row.appearances,
      values: [format[0](row), format[1](row), format[2](row)] as [string, string, string],
      circles: [circles[0].has(row.name), circles[1].has(row.name), circles[2].has(row.name)] as [boolean, boolean, boolean],
    }))
    .sort((left, right) => left.name.localeCompare(right.name, "en"));
  return { id, title, summary, metrics, players, eligible: rows.length };
}

export function buildAwardOverlaps({
  matches,
  side,
  group,
  period,
  official,
}: {
  matches: readonly PackingMatch[];
  side: SeniorSide;
  group: LeaderboardGroup;
  period: string;
  official: OfficialLine[] | null;
}): OverlapGraph[] {
  const played = periodMatches(matches, side, period);
  const rows = squadRows(played, side, group, official);
  const scope = period === totalPeriod ? "these matches" : "this month";
  const graphs: OverlapGraph[] = [];

  const defendingReady = recorded(rows, (row) => row.positiveInvolvement) || recorded(rows, (row) => row.negativeTackles) || recorded(rows, (row) => row.negativeRuns);
  graphs.push(
    defendingReady
      ? graphFrom(
          "defending",
          "Defending",
          `Top quarter for ball winning, clean tackling, and tracking runners in ${scope}.`,
          [
            { id: "ball-winning", label: "Ball winning", unit: "per 20 min" },
            { id: "clean-tackling", label: "Clean tackling", unit: "negative tackles per 20 min", lowerIsBetter: true },
            { id: "tracking", label: "Tracking runners", unit: "negative runs per 20 min", lowerIsBetter: true },
          ],
          rows,
          [
            (row) => perTwenty(row.positiveInvolvement, row.time),
            (row) => perTwenty(row.negativeTackles, row.time),
            (row) => perTwenty(row.negativeRuns, row.time),
          ],
          [
            (row) => formatRate(perTwenty(row.positiveInvolvement, row.time)),
            (row) => formatRate(perTwenty(row.negativeTackles, row.time)),
            (row) => formatRate(perTwenty(row.negativeRuns, row.time)),
          ],
        )
      : {
          id: "defending",
          title: "Defending",
          summary: "Ball winning, clean tackling, and tracking runners.",
          metrics: [
            { id: "ball-winning", label: "Ball winning", unit: "per 20 min" },
            { id: "clean-tackling", label: "Clean tackling", unit: "negative tackles per 20 min", lowerIsBetter: true },
            { id: "tracking", label: "Tracking runners", unit: "negative runs per 20 min", lowerIsBetter: true },
          ],
          players: [],
          eligible: rows.length,
          empty: `The sheet has no defensive actions for this team in ${scope}.`,
        },
  );

  graphs.push(
    graphFrom(
      "passing",
      "Passing",
      `Top quarter for positive passes, passing balance, and looking after the ball in ${scope}.`,
      [
        { id: "positive-passes", label: "Positive passes", unit: "per 20 min" },
        { id: "passing-balance", label: "Passing balance", unit: "per 20 min" },
        { id: "secure-passing", label: "Secure passing", unit: "negative passes per 20 min", lowerIsBetter: true },
      ],
      rows,
      [
        (row) => perTwenty(row.positivePasses, row.time),
        (row) => perTwenty(row.positivePasses - row.negativePasses, row.time),
        (row) => perTwenty(row.negativePasses, row.time),
      ],
      [
        (row) => formatRate(perTwenty(row.positivePasses, row.time)),
        (row) => formatRate(perTwenty(row.positivePasses - row.negativePasses, row.time)),
        (row) => formatRate(perTwenty(row.negativePasses, row.time)),
      ],
    ),
  );

  const useGoals = official != null && period === totalPeriod;
  const attackingRows = useGoals ? rows.filter((row) => row.goals != null) : rows;
  graphs.push(
    graphFrom(
      "attacking",
      "Attacking",
      useGoals
        ? `Top quarter for shots, positive dribbles, and official goals in ${scope}.`
        : `Top quarter for shots, positive dribbles, and dribbling balance in ${scope}.`,
      useGoals
        ? [
            { id: "shots", label: "Shots", unit: "per 20 min" },
            { id: "dribbles", label: "Positive dribbles", unit: "per 20 min" },
            { id: "goals", label: "Goals", unit: "official competition goals" },
          ]
        : [
            { id: "shots", label: "Shots", unit: "per 20 min" },
            { id: "dribbles", label: "Positive dribbles", unit: "per 20 min" },
            { id: "dribble-balance", label: "Dribbling balance", unit: "per 20 min" },
          ],
      attackingRows,
      useGoals
        ? [(row) => perTwenty(row.shots, row.time), (row) => perTwenty(row.positiveDribbles, row.time), (row) => row.goals]
        : [
            (row) => perTwenty(row.shots, row.time),
            (row) => perTwenty(row.positiveDribbles, row.time),
            (row) => perTwenty(row.positiveDribbles - row.negativeDribbles, row.time),
          ],
      useGoals
        ? [
            (row) => formatRate(perTwenty(row.shots, row.time)),
            (row) => formatRate(perTwenty(row.positiveDribbles, row.time)),
            (row) => formatCount(row.goals ?? 0),
          ]
        : [
            (row) => formatRate(perTwenty(row.shots, row.time)),
            (row) => formatRate(perTwenty(row.positiveDribbles, row.time)),
            (row) => formatRate(perTwenty(row.positiveDribbles - row.negativeDribbles, row.time)),
          ],
    ),
  );

  graphs.push(
    graphFrom(
      "on-ball",
      "On the ball",
      `Top quarter for finding space, positive dribbles, and positive passes in ${scope}.`,
      [
        { id: "receiving", label: "Finding space", unit: "positive receives per 20 min" },
        { id: "dribbles", label: "Positive dribbles", unit: "per 20 min" },
        { id: "positive-passes", label: "Positive passes", unit: "per 20 min" },
      ],
      rows,
      [
        (row) => perTwenty(row.positiveReceiving, row.time),
        (row) => perTwenty(row.positiveDribbles, row.time),
        (row) => perTwenty(row.positivePasses, row.time),
      ],
      [
        (row) => formatRate(perTwenty(row.positiveReceiving, row.time)),
        (row) => formatRate(perTwenty(row.positiveDribbles, row.time)),
        (row) => formatRate(perTwenty(row.positivePasses, row.time)),
      ],
    ),
  );

  const rated = rows.filter((row) => row.rating != null);
  graphs.push(
    graphFrom(
      "all-round",
      "All-round",
      `Top quarter for match rating, weighted packing, and ball winning in ${scope}.`,
      [
        { id: "rating", label: "Match rating", unit: "average" },
        { id: "packing", label: "Weighted packing", unit: "per 20 min" },
        { id: "ball-winning", label: "Ball winning", unit: "per 20 min" },
      ],
      rated,
      [(row) => row.rating, (row) => perTwenty(row.weighted, row.time), (row) => perTwenty(row.positiveInvolvement, row.time)],
      [
        (row) => (row.rating == null ? "—" : row.rating.toFixed(1)),
        (row) => formatRate(perTwenty(row.weighted, row.time)),
        (row) => formatRate(perTwenty(row.positiveInvolvement, row.time)),
      ],
    ),
  );

  graphs.push(
    graphFrom(
      "efficiency",
      "Efficiency",
      `Top quarter for clean actions, decision making, and secure passing in ${scope}.`,
      [
        { id: "clean", label: "Clean actions", unit: "negative actions per 20 min", lowerIsBetter: true },
        { id: "decisions", label: "Decision making", unit: "positive share of actions" },
        { id: "secure-passing", label: "Secure passing", unit: "negative passes per 20 min", lowerIsBetter: true },
      ],
      rows,
      [
        (row) => perTwenty(row.negativePasses + row.negativeDribbles + row.negativeRuns, row.time),
        (row) => {
          const positive = row.positivePasses + row.positiveDribbles + row.positiveReceiving + row.positiveInvolvement;
          const negative = row.negativePasses + row.negativeDribbles + row.negativeRuns + row.negativeTackles;
          return positive + negative === 0 ? null : positive / (positive + negative);
        },
        (row) => perTwenty(row.negativePasses, row.time),
      ],
      [
        (row) => formatRate(perTwenty(row.negativePasses + row.negativeDribbles + row.negativeRuns, row.time)),
        (row) => {
          const positive = row.positivePasses + row.positiveDribbles + row.positiveReceiving + row.positiveInvolvement;
          const negative = row.negativePasses + row.negativeDribbles + row.negativeRuns + row.negativeTackles;
          return positive + negative === 0 ? "—" : `${Math.round((positive / (positive + negative)) * 100)}%`;
        },
        (row) => formatRate(perTwenty(row.negativePasses, row.time)),
      ],
    ),
  );

  return graphs;
}

export function overlapRegionLabel(circles: [boolean, boolean, boolean], metrics: [OverlapMetric, OverlapMetric, OverlapMetric]) {
  const names = metrics.filter((_, index) => circles[index]).map((metric) => metric.label);
  if (names.length === 3) return "All three";
  if (names.length === 2) return names.join(" and ");
  return names[0] ?? "";
}
