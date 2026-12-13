import { seniorProfile, type SeniorProfile } from "@/data/senior-profiles";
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

// A side only counts once a player has this many games for that side.
// Fewer games are left out of the list, the averages, and every comparison.
export const minimumSideGames = 2;

export type SeniorSide = (typeof seniorSides)[number];

export type SideRecord = {
  side: SeniorSide;
  appearances: number;
  goals: number;
};

const goalkeepers = new Set<string>(["Alfie Ball", "Paul Michael", "Issac Spencer", "Rory Bonner"]);

export function sideFromTeam(team: string): SeniorSide | null {
  const name = team.trim().toLowerCase().replace(/\s+/g, " ");
  const side = teamSides[name as keyof typeof teamSides];
  return side ?? null;
}

// Their B team appearances were in a Tier 3 fixture, which is otherwise Reserves.
// They play for Development, so those games stay with that side.
const developmentDespiteReservesFixture = new Set(["Otto Wolff-Donitz", "Thiago Cataldi", "Oscar McNally", "Rudi Phillips"]);

export function sideFromSheet(team: string, league: string, player = ""): SeniorSide | null {
  const name = team.trim().toLowerCase().replace(/\s+/g, " ");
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

export function sheetCountsFor(name: string, matches: { name: string; side?: SeniorSide }[]) {
  const counts = new Map<SeniorSide, number>();
  for (const match of matches) {
    if (match.name !== name || !match.side) continue;
    counts.set(match.side, (counts.get(match.side) ?? 0) + 1);
  }
  return counts;
}

export function playersOnSide(
  side: SeniorSide,
  matches: { name: string; side?: SeniorSide }[],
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
  side?: SeniorSide;
  date: string;
  opponent?: string;
  order?: number;
  time: number;
  positivePasses?: number;
  negativePasses?: number;
  positiveDribbles?: number;
  negativeDribbles?: number;
  positiveReceiving?: number;
  positiveInvolvement?: number;
  negativeTackles?: number;
};

export type SidePacking = {
  name: string;
  side?: SeniorSide;
  matches: number;
  time: number;
  positivePasses: number;
  negativePasses: number;
  positiveDribbles: number;
  negativeDribbles: number;
  positiveReceiving?: number;
  positiveInvolvement?: number;
  negativeTackles?: number;
  shots?: number;
};

// Rates come only from the rows stored for this side. A game recorded for
// another side is a different row and is not included.
export function profileForSide(
  name: string,
  rows: readonly SidePacking[],
  side: SeniorSide,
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
    context: `Points per 20 minutes, from ${mine.matches} ${side} games only. Compared with ${squad.length} ${side} outfield players who have at least ${minimumSideGames} games for ${side}.`,
  };
}

function matchesForSide(name: string, side: SeniorSide, games: readonly SideGame[]) {
  const played = games
    .filter((game) => game.name === name && game.side === side && game.time > 0 && game.positivePasses !== undefined)
    .sort((left, right) => (right.order ?? -1) - (left.order ?? -1) || right.date.localeCompare(left.date) || (left.opponent ?? "").localeCompare(right.opponent ?? ""));
  const labels = played.map((game) => game.opponent || game.date);
  const repeated = new Set(labels.filter((label, index) => labels.indexOf(label) !== index));
  return played.flatMap((game) => {
    const peers = games.filter(
      (other) =>
        other.name !== name &&
        other.side === side &&
        other.date === game.date &&
        (other.opponent ?? "") === (game.opponent ?? "") &&
        other.time > 0 &&
        other.positivePasses !== undefined &&
        !goalkeepers.has(other.name),
    );
    if (peers.length === 0) return [];
    const gap = (player: number, average: number, lower: boolean) => Number((lower ? average - player : player - average).toFixed(2));
    const mean = (value: (row: SideGame) => number) => peers.reduce((sum, row) => sum + value(row), 0) / peers.length;
    const rate = (row: SideGame, value: (row: SideGame) => number) => value(row) / row.time;
    const values = [
      gap(rate(game, (row) => (row.positivePasses ?? 0) - (row.negativePasses ?? 0)), mean((row) => rate(row, (item) => (item.positivePasses ?? 0) - (item.negativePasses ?? 0))), false),
      gap(rate(game, (row) => (row.positiveDribbles ?? 0) - (row.negativeDribbles ?? 0)), mean((row) => rate(row, (item) => (item.positiveDribbles ?? 0) - (item.negativeDribbles ?? 0))), false),
      gap(rate(game, (row) => row.positiveReceiving ?? 0), mean((row) => rate(row, (item) => item.positiveReceiving ?? 0)), false),
      gap(rate(game, (row) => row.positiveInvolvement ?? 0), mean((row) => rate(row, (item) => item.positiveInvolvement ?? 0)), false),
      gap(rate(game, (row) => row.negativeTackles ?? 0), mean((row) => rate(row, (item) => item.negativeTackles ?? 0)), true),
    ];
    const opponent = game.opponent || game.date;
    return [{ opponent: repeated.has(opponent) ? `${opponent} · ${matchDate(game.date)}` : opponent, values }];
  });
}

function matchNoteFor(matches: { opponent: string; values: number[] }[]) {
  if (matches.length < 2) return undefined;
  const score = (match: { values: number[] }) => match.values.reduce((sum, value) => sum + value, 0);
  const strongest = [...matches].sort((left, right) => score(right) - score(left))[0];
  const weakest = [...matches].sort((left, right) => score(left) - score(right))[0];
  if (!strongest || !weakest || strongest.opponent === weakest.opponent) return undefined;
  return `${strongest.opponent} is the strongest match against the other outfield players. ${weakest.opponent} is the weakest.`;
}

function matchDate(date: string) {
  const match = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return date;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${Number(match[3])} ${months[Number(match[2]) - 1] ?? ""}`.trim();
}
