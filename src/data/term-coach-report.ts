import { packingCoachReport, packingFeedbackLibrary, type PackingCoachReport } from "@/data/packing-feedback";
import { buildAwardBoards, totalPeriod } from "@/data/senior-awards";
import { isLeaderboardGoalkeeper, type PackingMatch, type PackingTotals } from "@/data/senior-leaderboard";
import { matchRatingText } from "@/data/senior-ratings";
import {
  averageMatchRating,
  minimumSideGames,
  playersOfTheMonth,
  ratedPackingMatches,
  termLabel,
  termStartMonth,
  type SeniorSide,
} from "@/data/senior-teams";

export const reportMinimumGames = minimumSideGames;

export type TermReportMatch = PackingMatch;

export type OfficialSeasonLine = {
  appearances: number;
  goals: number;
};

export type TermOption = {
  term: string;
  label: string;
  games: number;
  available: boolean;
  inProgress: boolean;
};

export type RankedFigure = {
  label: string;
  player: string;
  squad: string;
  rank: string;
  note: string;
  favourable: boolean | null;
};

export type EvidenceRow = {
  label: string;
  lowerIsBetter: boolean;
  playerRate: number;
  squadRate: number | null;
  playerText: string;
  squadText: string;
  rankText: string;
  gapText: string;
  favourable: boolean | null;
};

export type TermMatchLine = {
  date: string;
  dateLabel: string;
  opponent: string;
  result: string;
  rating: string;
  ratingValue: number | null;
  time: string;
  packing: string;
};

export type TermAwardLine = {
  title: string;
  place: string;
  stat: string;
};

export type TermCoachReport = {
  name: string;
  side: string;
  term: string;
  termLabel: string;
  inProgress: boolean;
  groupLabel: string;
  poolLine: string;
  games: number;
  minutes: number;
  courtTime: number;
  record: string | null;
  averageRating: number | null;
  averageRatingText: string;
  squadRatingText: string | null;
  ratingRankText: string | null;
  shots: number | null;
  shotsPerTwenty: string | null;
  netPacking: number;
  weightedPacking: number;
  netPerTwenty: string;
  weightedPerTwenty: string;
  officialSeason: OfficialSeasonLine | null;
  summary: string[];
  figures: RankedFigure[];
  evidence: EvidenceRow[];
  packingReport: PackingCoachReport | null;
  matches: TermMatchLine[];
  awards: TermAwardLine[];
  playerOfTheTerm: string | null;
  dataNote: string;
};

export type TermCoachReportResult =
  | { status: "ready"; terms: TermOption[]; selected: TermOption; report: TermCoachReport }
  | { status: "locked"; terms: TermOption[]; selected: TermOption; games: number; needed: number }
  | { status: "empty"; terms: TermOption[] };

const monthShort = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function termCoachReportsForDownload({
  name,
  side,
  matches,
  officialSeason = null,
  now = new Date(),
}: {
  name: string;
  side: string;
  matches: readonly TermReportMatch[];
  officialSeason?: OfficialSeasonLine | null;
  now?: Date;
}): { terms: TermOption[]; reports: { term: TermOption; report: TermCoachReport }[] } {
  const terms = termOptionsFor(name, side, matches, now);
  return {
    terms,
    reports: terms
      .filter((term) => term.available)
      .map((term) => ({
        term,
        report: buildTermCoachReport({ name, side, matches, term: term.term, officialSeason, now }),
      })),
  };
}

export function termCoachReportResult({
  name,
  side,
  matches,
  selectedTerm,
  officialSeason = null,
  now = new Date(),
}: {
  name: string;
  side: string;
  matches: readonly TermReportMatch[];
  selectedTerm?: string | null;
  officialSeason?: OfficialSeasonLine | null;
  now?: Date;
}): TermCoachReportResult {
  const terms = termOptionsFor(name, side, matches, now);
  if (terms.length === 0) return { status: "empty", terms };
  const requested = selectedTerm ? terms.find((item) => item.term === selectedTerm) : null;
  const selected = requested ?? terms.find((item) => item.available) ?? terms[0];
  if (!selected) return { status: "empty", terms };
  if (!selected.available) {
    return { status: "locked", terms, selected, games: selected.games, needed: reportMinimumGames };
  }
  return {
    status: "ready",
    terms,
    selected,
    report: buildTermCoachReport({ name, side, matches, term: selected.term, officialSeason, now }),
  };
}

export function termOptionsFor(name: string, side: string, matches: readonly TermReportMatch[], now = new Date()): TermOption[] {
  const current = currentTerm(now);
  const counts = new Map<string, number>();
  for (const match of playerGames(name, side, matches)) {
    const term = termStartMonth(match.date.slice(0, 7));
    counts.set(term, (counts.get(term) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((left, right) => right[0].localeCompare(left[0]))
    .map(([term, games]) => ({
      term,
      label: termLabel(term),
      games,
      available: games >= reportMinimumGames,
      inProgress: term === current,
    }));
}

function buildTermCoachReport({
  name,
  side,
  matches,
  term,
  officialSeason,
  now,
}: {
  name: string;
  side: string;
  matches: readonly TermReportMatch[];
  term: string;
  officialSeason: OfficialSeasonLine | null;
  now: Date;
}): TermCoachReport {
  const termMatches = matches.filter((match) => match.side === side && inTerm(match.date, term) && match.time > 0);
  const played = termMatches.filter((match) => match.name === name);
  const totals = totalsFromMatches(termMatches);
  const player = totals.find((row) => row.name === name);
  const keeper = isLeaderboardGoalkeeper(name);
  const groupLabel = keeper ? "goalkeepers" : "outfield players";
  const pool = totals.filter(
    (row) => row.matches >= reportMinimumGames && row.time > 0 && isLeaderboardGoalkeeper(row.name) === keeper,
  );
  const poolLine =
    pool.length >= 2
      ? `${pool.length} ${side} ${groupLabel} with ${reportMinimumGames} games or more in ${termLabel(term)}`
      : `Too few ${side} ${groupLabel} have ${reportMinimumGames} games in ${termLabel(term)} for a ranking pool`;
  const rated = ratedPackingMatches(name, side, termMatches);
  const averageRating = averageMatchRating(rated);
  const squadRatings = pool.flatMap((row) => {
    if (row.name === name) return [];
    const rating = averageMatchRating(ratedPackingMatches(row.name, side, termMatches));
    return rating == null ? [] : [rating];
  });
  const ratingRank = rankOf(
    name,
    pool.flatMap((row) => {
      const rating = averageMatchRating(ratedPackingMatches(row.name, side, termMatches));
      return rating == null ? [] : [{ name: row.name, value: rating }];
    }),
    false,
  );
  const evidence = packingFeedbackLibrary.flatMap((item) => {
    if (!player || player.time <= 0) return [];
    const playerRate = item.value(player) / player.time;
    const rates = pool.map((row) => ({ name: row.name, value: item.value(row) / row.time }));
    const squadRate = rates.length > 0 ? rates.reduce((sum, row) => sum + row.value, 0) / rates.length : null;
    const rank = rankOf(name, rates, Boolean(item.lowerIsBetter));
    const favourable =
      squadRate == null ? null : item.lowerIsBetter ? playerRate < squadRate : playerRate > squadRate;
    return [
      {
        label: item.title,
        lowerIsBetter: Boolean(item.lowerIsBetter),
        playerRate,
        squadRate,
        playerText: perTwenty(playerRate),
        squadText: squadRate == null ? "—" : perTwenty(squadRate),
        rankText: rank ? `${ordinal(rank.place)} of ${rank.pool}` : "—",
        gapText: squadRate == null ? "—" : signed(playerRate - squadRate),
        favourable,
      },
    ];
  });
  if (player && player.shots != null && termMatches.some((match) => (match.shots ?? 0) > 0)) {
    const playerRate = player.shots / player.time;
    const rates = pool.map((row) => ({ name: row.name, value: (row.shots ?? 0) / row.time }));
    const squadRate = rates.length > 0 ? rates.reduce((sum, row) => sum + row.value, 0) / rates.length : null;
    const rank = rankOf(name, rates, false);
    evidence.push({
      label: "Shots",
      lowerIsBetter: false,
      playerRate,
      squadRate,
      playerText: perTwenty(playerRate),
      squadText: squadRate == null ? "—" : perTwenty(squadRate),
      rankText: rank ? `${ordinal(rank.place)} of ${rank.pool}` : "—",
      gapText: squadRate == null ? "—" : signed(playerRate - squadRate),
      favourable: squadRate == null ? null : playerRate > squadRate,
    });
  }
  const packingReport = packingCoachReport(name, side as SeniorSide, totals, termMatches);
  const wins = played.filter((match) => match.result === "W").length;
  const draws = played.filter((match) => match.result === "D").length;
  const losses = played.filter((match) => match.result === "L").length;
  const recordedResults = wins + draws + losses;
  const record = recordedResults > 0 ? `${wins}W ${draws}D ${losses}L` : null;
  const minutes = Math.round(played.reduce((sum, match) => sum + match.time, 0) * 40);
  const courtTime = played.reduce((sum, match) => sum + match.time, 0);
  const netPacking = played.reduce((sum, match) => sum + match.positive - match.negative, 0);
  const weightedPacking = played.reduce((sum, match) => sum + (match.weighted ?? match.positive - match.negative), 0);
  const shotsRecorded = termMatches.some((match) => match.shots != null);
  const shots = shotsRecorded ? played.reduce((sum, match) => sum + (match.shots ?? 0), 0) : null;
  const awards = termAwards(name, side, termMatches, keeper);
  const finished = termEndMonth(term) < currentMonthKey(now);
  const playerOfTheTerm = finished
    ? playersOfTheMonth(side as SeniorSide, matches, now).find((award) => award.name === name && award.month === term) ?? null
    : null;
  const matchLines = [...played]
    .sort((left, right) => left.date.localeCompare(right.date) || (left.opponent ?? "").localeCompare(right.opponent ?? ""))
    .map((match) => {
      const rating = rated.find((row) => row.date === match.date && (row.opponent === (match.opponent || match.date) || row.opponent.startsWith(`${match.opponent || match.date} ·`)));
      return {
        date: match.date,
        dateLabel: longDate(match.date),
        opponent: match.opponent || match.date,
        result: match.result ? `${match.result}${match.score ? ` ${match.score}` : ""}` : "—",
        rating: rating?.rating == null ? "—" : matchRatingText(rating.rating),
        ratingValue: rating?.rating ?? null,
        time: `${Math.round(match.time * 40)} min`,
        packing: signed(match.positive - match.negative, 0),
      };
    });
  const figures: RankedFigure[] = [
    {
      label: "Games",
      player: String(played.length),
      squad: pool.length > 0 ? perTwenty(pool.reduce((sum, row) => sum + row.matches, 0) / pool.length) : "—",
      rank: rankText(name, pool.map((row) => ({ name: row.name, value: row.matches })), false),
      note: `Packing sheet appearances in ${termLabel(term)}`,
      favourable: null,
    },
    {
      label: "Minutes",
      player: String(minutes),
      squad: pool.length > 0 ? String(Math.round((pool.reduce((sum, row) => sum + row.time, 0) / pool.length) * 40)) : "—",
      rank: rankText(name, pool.map((row) => ({ name: row.name, value: row.time })), false),
      note: "Court time from the packing sheet, using the same minutes conversion as Form",
      favourable: null,
    },
    {
      label: "Average rating",
      player: averageRating == null ? "—" : matchRatingText(averageRating),
      squad: squadRatings.length > 0 ? matchRatingText(squadRatings.reduce((sum, value) => sum + value, 0) / squadRatings.length) : "—",
      rank: ratingRank ? `${ordinal(ratingRank.place)} of ${ratingRank.pool}` : "—",
      note: "Mean match rating from packing in this term",
      favourable:
        averageRating == null || squadRatings.length === 0
          ? null
          : averageRating > squadRatings.reduce((sum, value) => sum + value, 0) / squadRatings.length,
    },
    {
      label: "Net packing",
      player: signed(netPacking, 0),
      squad:
        pool.length > 0
          ? signed(pool.reduce((sum, row) => sum + row.unweighted, 0) / pool.length, 1)
          : "—",
      rank: rankText(name, pool.map((row) => ({ name: row.name, value: row.unweighted })), false),
      note: "Positive actions minus negative actions",
      favourable: null,
    },
  ];
  if (shots != null) {
    figures.push({
      label: "Shots",
      player: String(shots),
      squad: pool.length > 0 ? perTwenty(pool.reduce((sum, row) => sum + (row.shots ?? 0), 0) / pool.length) : "—",
      rank: rankText(name, pool.map((row) => ({ name: row.name, value: row.shots ?? 0 })), false),
      note: "Shots recorded on the packing sheet in this term",
      favourable: null,
    });
  }
  const summary = writeSummary({
    name,
    side,
    termLabel: termLabel(term),
    games: played.length,
    minutes,
    record,
    averageRating,
    ratingRank,
    poolLine,
    packingReport,
    evidence,
    playerOfTheTerm: playerOfTheTerm ? `Player of the term for ${playerOfTheTerm.label}` : null,
    awards,
    inProgress: termStartMonth(currentMonthKey(now)) === term,
    officialSeason,
  });
  return {
    name,
    side,
    term,
    termLabel: termLabel(term),
    inProgress: termStartMonth(currentMonthKey(now)) === term,
    groupLabel,
    poolLine,
    games: played.length,
    minutes,
    courtTime,
    record,
    averageRating,
    averageRatingText: averageRating == null ? "—" : matchRatingText(averageRating),
    squadRatingText: squadRatings.length > 0 ? matchRatingText(squadRatings.reduce((sum, value) => sum + value, 0) / squadRatings.length) : null,
    ratingRankText: ratingRank ? `${ordinal(ratingRank.place)} of ${ratingRank.pool}` : null,
    shots,
    shotsPerTwenty: player && player.time > 0 && shots != null ? perTwenty(shots / player.time) : null,
    netPacking,
    weightedPacking,
    netPerTwenty: player && player.time > 0 ? perTwenty(netPacking / player.time) : "—",
    weightedPerTwenty: player && player.time > 0 ? perTwenty(weightedPacking / player.time) : "—",
    officialSeason,
    summary,
    figures,
    evidence,
    packingReport,
    matches: matchLines,
    awards,
    playerOfTheTerm: playerOfTheTerm ? `Player of the term · ${playerOfTheTerm.label} · ${matchRatingText(playerOfTheTerm.average)} average from ${playerOfTheTerm.games} games` : null,
    dataNote: `Figures come from the Futsal 360 packing sheet for ${side} in ${termLabel(term)}. Rates are per 20 minutes. A rank names that pool. Official competition goals and appearances, when shown, are season totals and are labelled as such.`,
  };
}

function writeSummary({
  name,
  side,
  termLabel: label,
  games,
  minutes,
  record,
  averageRating,
  ratingRank,
  poolLine,
  packingReport,
  evidence,
  playerOfTheTerm,
  awards,
  inProgress,
  officialSeason,
}: {
  name: string;
  side: string;
  termLabel: string;
  games: number;
  minutes: number;
  record: string | null;
  averageRating: number | null;
  ratingRank: { place: number; pool: number } | null;
  poolLine: string;
  packingReport: PackingCoachReport | null;
  evidence: EvidenceRow[];
  playerOfTheTerm: string | null;
  awards: TermAwardLine[];
  inProgress: boolean;
  officialSeason: OfficialSeasonLine | null;
}) {
  const first = name.split(" ")[0] ?? name;
  const lines = [
    `${first} played ${games} ${side} ${games === 1 ? "game" : "games"} in ${label}, with ${minutes} minutes on the packing sheet.`,
  ];
  if (record) lines.push(`Those recorded results were ${record}.`);
  if (averageRating != null) {
    lines.push(
      ratingRank
        ? `The average match rating was ${matchRatingText(averageRating)}, ${ordinal(ratingRank.place)} of ${ratingRank.pool} in this pool.`
        : `The average match rating was ${matchRatingText(averageRating)}.`,
    );
  }
  lines.push(`Ranking pool: ${poolLine}.`);
  if (packingReport?.strengths[0]) {
    const figure = evidence.find((row) => row.label === packingReport.strengths[0]?.title);
    lines.push(
      figure
        ? `The packing strength that stands out is ${packingReport.strengths[0].title.toLowerCase()}, at ${figure.playerText} per 20 minutes against a squad figure of ${figure.squadText}.`
        : `The packing strength that stands out is ${packingReport.strengths[0].title.toLowerCase()}.`,
    );
  }
  if (packingReport?.priorities[0]) {
    const figure = evidence.find((row) => row.label === packingReport.priorities[0]?.title);
    lines.push(
      figure
        ? `The main development priority is ${packingReport.priorities[0].title.toLowerCase()}, at ${figure.playerText} per 20 minutes against a squad figure of ${figure.squadText}.`
        : `The main development priority is ${packingReport.priorities[0].title.toLowerCase()}.`,
    );
  }
  if (playerOfTheTerm) lines.push(`${name} was ${playerOfTheTerm}.`);
  else if (awards[0]) lines.push(`Term award: ${awards[0].place} for ${awards[0].title} (${awards[0].stat}).`);
  if (officialSeason) {
    lines.push(
      `Official competition figures for the season, not this term alone: ${officialSeason.appearances} appearances and ${officialSeason.goals} goals.`,
    );
  }
  if (inProgress) lines.push("This term is still in progress, so the figures can still change.");
  return lines;
}

function termAwards(name: string, side: string, matches: readonly TermReportMatch[], keeper: boolean): TermAwardLine[] {
  const boards = buildAwardBoards({
    matches: matches.filter((match): match is PackingMatch => Boolean(match.side)),
    side: side as SeniorSide,
    group: keeper ? "goalkeepers" : "outfield",
    period: totalPeriod,
    official: null,
    goalsReason: "Official goals are kept for the competition as a whole, so they are not awarded for a single term.",
  });
  return boards.flatMap((board) => {
    const standing = board.standings.find((row) => row.name === name);
    if (!standing) return [];
    return [{ title: board.title, place: ordinal(standing.place), stat: standing.stat }];
  });
}

function playerGames(name: string, side: string, matches: readonly TermReportMatch[]) {
  return matches.filter((match) => match.name === name && match.side === side && match.time > 0 && /^\d{4}-\d{2}-\d{2}$/.test(match.date));
}

function inTerm(date: string, term: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && termStartMonth(date.slice(0, 7)) === term;
}

function totalsFromMatches(matches: readonly TermReportMatch[]): PackingTotals[] {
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
    current.shots = (current.shots ?? 0) + (match.shots ?? 0);
    current.unweighted += match.positive - match.negative;
    current.weighted += match.weighted ?? match.positive - match.negative;
    byName.set(match.name, current);
  }
  return [...byName.values()];
}

function rankOf(name: string, rows: { name: string; value: number }[], lowerIsBetter: boolean) {
  if (rows.length < 2 || !rows.some((row) => row.name === name)) return null;
  const ordered = [...rows].sort((left, right) =>
    lowerIsBetter ? left.value - right.value || left.name.localeCompare(right.name, "en") : right.value - left.value || left.name.localeCompare(right.name, "en"),
  );
  const place = ordered.findIndex((row) => row.name === name) + 1;
  return place > 0 ? { place, pool: ordered.length } : null;
}

function rankText(name: string, rows: { name: string; value: number }[], lowerIsBetter: boolean) {
  const rank = rankOf(name, rows, lowerIsBetter);
  return rank ? `${ordinal(rank.place)} of ${rank.pool}` : "—";
}

function ordinal(place: number) {
  const remainder = place % 100;
  if (remainder >= 11 && remainder <= 13) return `${place}th`;
  if (place % 10 === 1) return `${place}st`;
  if (place % 10 === 2) return `${place}nd`;
  if (place % 10 === 3) return `${place}rd`;
  return `${place}th`;
}

function perTwenty(value: number) {
  return value.toFixed(2);
}

function signed(value: number, digits = 2) {
  const text = Math.abs(value).toFixed(digits);
  if (value > 0) return `+${text}`;
  if (value < 0) return `-${text}`;
  return digits === 0 ? "0" : (0).toFixed(digits);
}

function longDate(iso: string) {
  const month = monthShort[Number(iso.slice(5, 7)) - 1];
  const day = Number(iso.slice(8, 10));
  if (!month || !day) return iso;
  return `${day} ${month} ${iso.slice(0, 4)}`;
}

function currentMonthKey(now: Date) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function currentTerm(now: Date) {
  return termStartMonth(currentMonthKey(now));
}

function termEndMonth(term: string) {
  const start = Number(term.slice(5, 7));
  if (!Number.isInteger(start) || start < 1 || start > 11) return term;
  return `${term.slice(0, 4)}-${String(start + 1).padStart(2, "0")}`;
}
