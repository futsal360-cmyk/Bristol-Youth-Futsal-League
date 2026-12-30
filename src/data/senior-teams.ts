import { seniorProfile, type MatchResult, type SeniorProfile } from "@/data/senior-profiles";
import { seniorPlayers, seniorSlug } from "@/data/seniors";
import { fullTimeRecord, type FullTimeSquad } from "@/lib/fulltime";
import { nationalLeagueRecord, type NationalLeagueRecord, type NationalLeagueSquad } from "@/lib/national-league";

// The csv output team column names the side. Youth teams are not in this list.
// B team rows stay in the figures, filed under the competition they were played in.
const teamSides = {
  seniors: "Seniors",
  development: "Development",
  reserves: "Reserves",
} as const;

export const seniorSides = ["Seniors", "Development", "Reserves"] as const;

export function isYouthSide(side: string) {
  return !(seniorSides as readonly string[]).includes(side);
}

// A side only counts once a player has this many games for that side.
// Fewer games are left out of the list, the averages, and every comparison.
export const minimumSideGames = 2;

export type SeniorSide = (typeof seniorSides)[number];

export type SideRecord = {
  side: SeniorSide;
  appearances: number;
  goals: number;
};

const goalkeepers = new Set<string>(["Alfie Ball", "Paul Michael", "Issac Spencer", "Rory Bonner", "Dominic"]);

export function isSeniorGoalkeeper(name: string) {
  return goalkeepers.has(name);
}

export function sideFromTeam(team: string): SeniorSide | null {
  const name = team.trim().toLowerCase().replace(/\s+/g, " ");
  const side = teamSides[name as keyof typeof teamSides];
  return side ?? null;
}

// Their B team appearances were in a Tier 3 fixture, which is otherwise Reserves.
// They play for Development, so those games stay with that side.
const developmentDespiteReservesFixture = new Set(["Otto Wolff-Donitz", "Thiago Cataldi", "Oscar McNally", "Rudi Phillips"]);

// Development players. Games already filed under a senior side count on Development
// for their own stats. Youth rows stay out, and the same fixture stays on its own side for everyone else.
const developmentOwnStats = new Set(["Issac Spencer", "Leo Young"]);

export function sideFromSheet(team: string, league: string, player = "", date = "", opponent = ""): SeniorSide | null {
  const side = fixtureSideFromSheet(team, league, player, date, opponent);
  if (side && developmentOwnStats.has(player)) return "Development";
  return side;
}

function fixtureSideFromSheet(team: string, league: string, player: string, date: string, opponent: string): SeniorSide | null {
  const name = team.trim().toLowerCase().replace(/\s+/g, " ");
  // The 25 Jan 2026 Aztecs fixture is marked T3.2 on the sheet, but it was a Reserves game.
  if (name === "b team" && date === "2026-01-25" && opponent.trim().toLowerCase() === "aztecs") return "Reserves";
  if (name === "b team" && developmentDespiteReservesFixture.has(player)) return "Development";
  if (name !== "b team") return sideFromTeam(team);
  const code = league.trim().toUpperCase();
  if (code === "T3.2") return "Development";
  if (code === "T3S") return "Reserves";
  return null;
}

export function sideFromClub(club: string): SeniorSide | null {
  const name = club.toLowerCase();
  if (name.includes("development")) return "Development";
  if (name.includes("reserve")) return "Reserves";
  if (name.includes("senior")) return "Seniors";
  return null;
}

export function sideFromQuery(value: string | undefined): SeniorSide | null {
  const key = (value ?? "").trim().toLowerCase();
  return seniorSides.find((side) => side.toLowerCase() === key) ?? null;
}

export function sideQuery(side: SeniorSide) {
  return side.toLowerCase();
}

export function officialSideRecord(name: string, side: SeniorSide, squad: FullTimeSquad | null, league: NationalLeagueSquad | null) {
  if (side === "Seniors") {
    if (!squad) return null;
    const record = fullTimeRecord(squad, name);
    return { appearances: record?.appearances ?? 0, goals: record?.goals ?? 0 };
  }
  if (!league) return null;
  const record = nationalLeagueRecord(league, name);
  const lines = record?.lines.filter((line) => sideFromClub(line.club) === side) ?? [];
  return lines.reduce(
    (total, line) => ({
      appearances: total.appearances + line.appearances,
      goals: total.goals + line.goals,
    }),
    { appearances: 0, goals: 0 },
  );
}

export function sideRecordsFor(
  name: string,
  sheetCounts: Map<SeniorSide, number>,
  squad: FullTimeSquad | null,
  league: NationalLeagueSquad | null,
): SideRecord[] {
  return seniorSides.flatMap((side) => {
    const official = officialSideRecord(name, side, squad, league);
    const sheet = sheetCounts.get(side) ?? 0;
    const appearances = Math.max(sheet, official?.appearances ?? 0);
    if (appearances < minimumSideGames) return [];
    return [{ side, appearances, goals: official?.goals ?? 0 }];
  });
}

export function primarySide(records: SideRecord[]): SeniorSide | null {
  const ranked = [...records].sort(
    (left, right) => right.appearances - left.appearances || seniorSides.indexOf(left.side) - seniorSides.indexOf(right.side),
  );
  return ranked[0]?.side ?? null;
}

export function chosenSide(records: SideRecord[], requested: SeniorSide | null): SeniorSide | null {
  if (requested && records.some((record) => record.side === requested)) return requested;
  return primarySide(records);
}

export function sheetCountsFor(name: string, matches: { name: string; side?: string }[]) {
  const counts = new Map<SeniorSide, number>();
  for (const match of matches) {
    if (match.name !== name || !match.side) continue;
    const side = seniorSides.find((item) => item === match.side);
    if (!side) continue;
    counts.set(side, (counts.get(side) ?? 0) + 1);
  }
  return counts;
}

export function playersOnSide(
  side: SeniorSide,
  matches: { name: string; side?: string }[],
  squad: FullTimeSquad | null,
  league: NationalLeagueSquad | null,
) {
  return seniorPlayers.filter((player) => sideRecordsFor(player, sheetCountsFor(player, matches), squad, league).some((record) => record.side === side));
}

export function leagueRecordForSide(record: NationalLeagueRecord | null, side: SeniorSide): NationalLeagueRecord | null {
  if (!record) return null;
  const lines = record.lines.filter((line) => sideFromClub(line.club) === side);
  if (lines.length === 0) return null;
  return { ...record, lines };
}

export type SideGame = {
  name: string;
  side?: string;
  date: string;
  opponent?: string;
  result?: MatchResult;
  score?: string;
  order?: number;
  time: number;
  positive?: number;
  negative?: number;
  positivePasses?: number;
  negativePasses?: number;
  positiveDribbles?: number;
  negativeDribbles?: number;
  positiveReceiving?: number;
  positiveInvolvement?: number;
  negativeRuns?: number;
  negativeTackles?: number;
  league?: string;
};

export type SidePacking = {
  name: string;
  side?: string;
  matches: number;
  time: number;
  positivePasses: number;
  negativePasses: number;
  positiveDribbles: number;
  negativeDribbles: number;
  positiveReceiving?: number;
  positiveInvolvement?: number;
  negativeRuns?: number;
  negativeTackles?: number;
  shots?: number;
};

// Every negative action from every game, per 20 minutes. A lower rate is a better decision.
function negativeActionsPerTwenty(row: {
  time: number;
  negativePasses?: number;
  negativeDribbles?: number;
  negativeRuns?: number;
  negativeTackles?: number;
}) {
  return ((row.negativePasses ?? 0) + (row.negativeDribbles ?? 0) + (row.negativeRuns ?? 0) + (row.negativeTackles ?? 0)) / row.time;
}

// Rates come only from the rows stored for this side. A game recorded for
// another side is a different row and is not included.
export function profileForSide(
  name: string,
  rows: readonly SidePacking[],
  side: string,
  games: readonly SideGame[] = [],
): SeniorProfile | null {
  const eligible = rows.filter(
    (row) => row.side === side && row.matches >= minimumSideGames && row.time > 0 && row.positiveReceiving !== undefined,
  );
  const mine = eligible.find((row) => row.name === name);
  if (!mine) return null;
  const squad = eligible.filter((row) => !goalkeepers.has(row.name));
  if (squad.length < 2) return null;

  const measures: { label: string; lower: boolean; value: (row: SidePacking) => number }[] = [
    { label: "Passing", lower: false, value: (row) => (row.positivePasses - row.negativePasses) / row.time },
    { label: "Dribbling", lower: false, value: (row) => (row.positiveDribbles - row.negativeDribbles) / row.time },
    { label: "Movement", lower: false, value: (row) => (row.positiveReceiving ?? 0) / row.time },
    { label: "Ball winning", lower: false, value: (row) => (row.positiveInvolvement ?? 0) / row.time },
    { label: "Defence", lower: true, value: (row) => (row.negativeTackles ?? 0) / row.time },
    // Goalkeepers are not part of decision making, so their games do not get a score or a squad average.
    ...(goalkeepers.has(name) ? [] : [{ label: "Decision making", lower: true, value: (row: SidePacking) => negativeActionsPerTwenty(row) }]),
  ];
  const round = (value: number) => Number(value.toFixed(2));
  const attributes = measures.map((measure) => {
    const player = measure.value(mine);
    const average = squad.reduce((sum, row) => sum + measure.value(row), 0) / squad.length;
    return {
      label: measure.label,
      player: round(player),
      average: round(average),
      ...(measure.lower ? { lowerIsBetter: true as const } : {}),
    };
  });
  const differences = attributes.map((row) => ({
    label: row.label,
    value: round(row.lowerIsBetter ? row.average - row.player : row.player - row.average),
  }));
  const shots = (row: SidePacking) => (row.shots ?? 0) / row.time;
  differences.push({
    label: "Shots",
    value: round(shots(mine) - squad.reduce((sum, row) => sum + shots(row), 0) / squad.length),
  });
  const advantage = [...differences].sort((left, right) => right.value - left.value)[0];
  const gap = [...differences].sort((left, right) => left.value - right.value)[0];
  const stored = seniorProfile(seniorSlug(name));
  const matches = matchesForSide(name, side, games);
  return {
    name,
    shortName: stored?.shortName ?? name.split(" ")[0] ?? name,
    image: stored?.image ?? "",
    boots: stored?.boots,
    summary: stored?.summary ?? "",
    attributes,
    differences,
    differenceNote: advantage && gap ? `${advantage.label} is the largest advantage. ${gap.label} is the largest gap.` : "",
    matchColumns: measures.map((measure) => measure.label),
    matches,
    matchNote: matchNoteFor(matches),
    averageRating: averageMatchRating(matches),
    youth: isYouthSide(side),
    context: `Points per 20 minutes, from ${mine.matches} ${side} games only. Compared with ${squad.length} ${side} outfield players who have at least ${minimumSideGames} games for ${side}.`,
  };
}

const ratingBaseline = 6.5;
// One standard deviation from a typical game. Wider than 1 so strong and weak players separate.
const ratingSpread = 2;
const ratingPrior = 0.5;
// Youth packing is for a younger audience, so a typical game sits higher and a weak game is less harsh.
export const youthRatingBaseline = 7.5;
const youthRatingSpread = 1.7;
const youthRatingFloor = 5.5;

function packingNet(game: SideGame) {
  if (game.positive !== undefined && game.negative !== undefined) return game.positive - game.negative;
  return (
    (game.positivePasses ?? 0) +
    (game.positiveDribbles ?? 0) +
    (game.positiveReceiving ?? 0) +
    (game.positiveInvolvement ?? 0) -
    ((game.negativePasses ?? 0) + (game.negativeDribbles ?? 0) + (game.negativeTackles ?? 0))
  );
}

function hasPacking(game: SideGame) {
  return game.time > 0 && (game.positive !== undefined || game.positivePasses !== undefined);
}

function ratingBaselineFor(games: readonly SideGame[], side: string, keeper: boolean) {
  const rates = games
    .filter((game) => game.side === side && hasPacking(game) && goalkeepers.has(game.name) === keeper)
    .map((game) => packingNet(game) / game.time);
  if (rates.length === 0) return { mean: 0, sd: 0 };
  const mean = rates.reduce((sum, value) => sum + value, 0) / rates.length;
  const sd = Math.sqrt(rates.reduce((sum, value) => sum + (value - mean) ** 2, 0) / rates.length);
  return { mean, sd };
}

function matchRating(game: SideGame, baseline: { mean: number; sd: number }, youth: boolean) {
  const raw = packingNet(game) / game.time;
  const shrunk = (raw * game.time + baseline.mean * ratingPrior) / (game.time + ratingPrior);
  const z = baseline.sd > 0 ? (shrunk - baseline.mean) / baseline.sd : 0;
  const rating = (youth ? youthRatingBaseline : ratingBaseline) + z * (youth ? youthRatingSpread : ratingSpread);
  const floor = youth ? youthRatingFloor : 4;
  return Math.round(Math.min(10, Math.max(floor, rating)) * 10) / 10;
}

export function averageMatchRating(matches: readonly { rating?: number }[]) {
  const ratings = matches.flatMap((match) => (match.rating === undefined ? [] : [match.rating]));
  if (ratings.length === 0) return null;
  return Math.round((ratings.reduce((sum, value) => sum + value, 0) / ratings.length) * 10) / 10;
}

export function averagePackingRating(name: string, side: string, games: readonly SideGame[]) {
  return averageMatchRating(matchesForSide(name, side, games));
}

export function ratedPackingMatches(name: string, side: string, games: readonly SideGame[]) {
  return matchesForSide(name, side, games);
}

function matchesForSide(name: string, side: string, games: readonly SideGame[]) {
  const youth = isYouthSide(side);
  const baseline = ratingBaselineFor(games, side, goalkeepers.has(name));
  const played = games
    .filter((game) => game.name === name && game.side === side && hasPacking(game))
    .sort((left, right) => (right.order ?? -1) - (left.order ?? -1) || right.date.localeCompare(left.date) || (left.opponent ?? "").localeCompare(right.opponent ?? ""));
  const labels = played.map((game) => game.opponent || game.date);
  const repeated = new Set(labels.filter((label, index) => labels.indexOf(label) !== index));
  return played.map((game) => {
    const peers = games.filter(
      (other) =>
        other.name !== name &&
        other.side === side &&
        other.date === game.date &&
        (other.opponent ?? "") === (game.opponent ?? "") &&
        hasPacking(other) &&
        other.positivePasses !== undefined &&
        !goalkeepers.has(other.name),
    );
    const opponent = game.opponent || game.date;
    const label = repeated.has(opponent) ? `${opponent} · ${matchDate(game.date)}` : opponent;
    const rating = matchRating(game, baseline, youth);
    const teamRating = teamRatingForGame(name, side, game, games);
    if (peers.length === 0 || game.positivePasses === undefined) return { opponent: label, values: [], rating, teamRating, result: game.result, score: game.score, date: game.date };
    const gap = (player: number, average: number, lower: boolean) => Number((lower ? average - player : player - average).toFixed(2));
    const mean = (value: (row: SideGame) => number) => peers.reduce((sum, row) => sum + value(row), 0) / peers.length;
    const rate = (row: SideGame, value: (row: SideGame) => number) => value(row) / row.time;
    const values = [
      gap(rate(game, (row) => (row.positivePasses ?? 0) - (row.negativePasses ?? 0)), mean((row) => rate(row, (item) => (item.positivePasses ?? 0) - (item.negativePasses ?? 0))), false),
      gap(rate(game, (row) => (row.positiveDribbles ?? 0) - (row.negativeDribbles ?? 0)), mean((row) => rate(row, (item) => (item.positiveDribbles ?? 0) - (item.negativeDribbles ?? 0))), false),
      gap(rate(game, (row) => row.positiveReceiving ?? 0), mean((row) => rate(row, (item) => item.positiveReceiving ?? 0)), false),
      gap(rate(game, (row) => row.positiveInvolvement ?? 0), mean((row) => rate(row, (item) => item.positiveInvolvement ?? 0)), false),
      gap(rate(game, (row) => row.negativeTackles ?? 0), mean((row) => rate(row, (item) => item.negativeTackles ?? 0)), true),
      ...(goalkeepers.has(name) ? [] : [gap(negativeActionsPerTwenty(game), mean((row) => negativeActionsPerTwenty(row)), true)]),
    ];
    return { opponent: label, values, rating, teamRating, result: game.result, score: game.score, date: game.date };
  });
}

function teamRatingForGame(name: string, side: string, game: SideGame, games: readonly SideGame[]) {
  const ratings = games
    .filter(
      (other) =>
        other.name !== name &&
        other.side === side &&
        other.date === game.date &&
        (other.opponent ?? "") === (game.opponent ?? "") &&
        hasPacking(other),
    )
    .map((other) => matchRating(other, ratingBaselineFor(games, side, goalkeepers.has(other.name)), isYouthSide(side)));
  if (ratings.length === 0) return undefined;
  return Math.round((ratings.reduce((sum, value) => sum + value, 0) / ratings.length) * 10) / 10;
}

function matchNoteFor(matches: { opponent: string; rating?: number }[]) {
  const rated = matches.filter((match) => match.rating !== undefined);
  if (rated.length < 2) return undefined;
  const strongest = [...rated].sort((left, right) => (right.rating ?? 0) - (left.rating ?? 0))[0];
  const weakest = [...rated].sort((left, right) => (left.rating ?? 0) - (right.rating ?? 0))[0];
  if (!strongest || !weakest || strongest.opponent === weakest.opponent) return undefined;
  return `${strongest.opponent} is the highest match rating. ${weakest.opponent} is the lowest.`;
}

export type PlayerOfTheMonth = {
  name: string;
  month: string;
  label: string;
  games: number;
  average: number;
  matches: { opponent: string; rating: number; score?: string; result?: MatchResult }[];
};

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function monthLabel(month: string) {
  const [year, part] = month.split("-");
  const name = monthNames[Number(part) - 1];
  return name ? `${name} ${year}` : month;
}

// The packing season starts in September. Terms are the two-month pairs that
// follow from that: Sep–Oct, Nov–Dec, Jan–Feb, Mar–Apr, May–Jun, Jul–Aug.
// A month with no games still belongs to its pair, so a lone September sits in
// September–October rather than being awarded on its own.
export function termStartMonth(month: string) {
  const year = month.slice(0, 4);
  const part = Number(month.slice(5, 7));
  if (!/^\d{4}$/.test(year) || !Number.isInteger(part) || part < 1 || part > 12) return month;
  const start = part % 2 === 1 ? part : part - 1;
  return `${year}-${String(start).padStart(2, "0")}`;
}

export function termLabel(term: string) {
  const start = Number(term.slice(5, 7));
  const year = term.slice(0, 4);
  const first = monthNames[start - 1];
  const second = monthNames[start];
  if (!first || !second || !/^\d{4}$/.test(year)) return monthLabel(term);
  return `${first}–${second} ${year}`;
}

export function awardInPeriod(award: { month: string }, period: string) {
  return period === "total" || award.month === period || termStartMonth(period) === award.month;
}

function currentMonthKey(now: Date) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function termEndMonth(term: string) {
  const start = Number(term.slice(5, 7));
  if (!Number.isInteger(start) || start < 1 || start > 11) return term;
  return `${term.slice(0, 4)}-${String(start + 1).padStart(2, "0")}`;
}

// A finished term only. The current term can still change, so it is not awarded yet.
export function playersOfTheMonth(side: SeniorSide, games: readonly SideGame[], now = new Date()): PlayerOfTheMonth[] {
  const current = currentMonthKey(now);
  const names = [...new Set(games.filter((game) => game.side === side).map((game) => game.name))];
  const winners = new Map<string, PlayerOfTheMonth>();
  for (const name of names) {
    const byTerm = new Map<string, ReturnType<typeof matchesForSide>>();
    for (const match of matchesForSide(name, side, games)) {
      const month = match.date?.slice(0, 7) ?? "";
      if (!month || match.rating == null) continue;
      const term = termStartMonth(month);
      if (termEndMonth(term) >= current) continue;
      const rows = byTerm.get(term) ?? [];
      rows.push(match);
      byTerm.set(term, rows);
    }
    for (const [term, rows] of byTerm) {
      if (rows.length < minimumSideGames) continue;
      const average = averageMatchRating(rows);
      if (average == null) continue;
      const ordered = [...rows].sort((left, right) => (left.date ?? "").localeCompare(right.date ?? ""));
      const next = {
        name,
        month: term,
        label: termLabel(term),
        games: ordered.length,
        average,
        matches: ordered.flatMap((row) =>
          row.rating == null ? [] : [{ opponent: row.opponent, rating: row.rating, score: row.score, result: row.result }],
        ),
      };
      const currentWinner = winners.get(term);
      const better =
        !currentWinner ||
        next.average > currentWinner.average ||
        (next.average === currentWinner.average &&
          (next.games > currentWinner.games || (next.games === currentWinner.games && next.name.localeCompare(currentWinner.name, "en") < 0)));
      if (better) winners.set(term, next);
    }
  }
  return [...winners.values()].sort((left, right) => right.month.localeCompare(left.month));
}

function matchDate(date: string) {
  const match = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return date;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${Number(match[3])} ${months[Number(match[2]) - 1] ?? ""}`.trim();
}
