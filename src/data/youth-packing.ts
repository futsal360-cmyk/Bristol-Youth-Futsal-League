import { connection } from "next/server";
import { parseCsv } from "@/data/fixture-sheet";
import type { PackingMatch, PackingTotals } from "@/data/senior-leaderboard";
import { seniorPlayers, seniorSlug, type SeniorPlayerName } from "@/data/seniors";
import type { SideGame, SidePacking } from "@/data/senior-teams";

const youthSheetUrl =
  "https://docs.google.com/spreadsheets/d/1KyZK7T4dfYydc3ec9beaLMaquDK1lSmZFgpVqwm9ZT0/export?format=csv&gid=1183483741";

export type YouthPlayer = {
  name: string;
  slug: string;
  groups: string[];
};

export type YouthPacking = {
  fresh: boolean;
  groups: string[];
  players: YouthPlayer[];
  totals: PackingTotals[];
  matches: PackingMatch[];
};

function nameKey(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const samePlayer: Record<string, string> = {
  "lennox lock": "lenny lock",
};

function playerKey(value: string) {
  const key = nameKey(value);
  return samePlayer[key] ?? key;
}

function displayName(variants: string[]) {
  const cleaned = variants.map((value) => value.trim().replace(/\s+/g, " ")).filter(Boolean);
  const ranked = [...cleaned].sort((left, right) => (right.match(/[A-Z]/g)?.length ?? 0) - (left.match(/[A-Z]/g)?.length ?? 0) || right.length - left.length);
  const best = ranked[0] ?? "";
  if (/[A-Z]/.test(best)) return best;
  return best.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

function groupLabel(value: string) {
  const cleaned = value.trim().replace(/\s+/g, " ");
  if (/^u\d+/i.test(cleaned)) return cleaned.toUpperCase();
  return cleaned.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

function groupSlug(group: string) {
  return group.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function youthGroupSlug(group: string) {
  return groupSlug(group);
}

function sheetNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function sheetDate(value: string) {
  const text = value.trim();
  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  const uk = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (!uk) return "";
  const year = uk[3].length === 2 ? `20${uk[3]}` : uk[3];
  return `${year}-${uk[2].padStart(2, "0")}-${uk[1].padStart(2, "0")}`;
}

function sheetResult(value: string) {
  const text = value.trim().toUpperCase();
  if (text === "W" || text === "WIN") return "W" as const;
  if (text === "D" || text === "DRAW") return "D" as const;
  if (text === "L" || text === "LOSS") return "L" as const;
  return undefined;
}

function seniorForKey(key: string): SeniorPlayerName | null {
  if (!key) return null;
  const seniors = seniorPlayers.map((name) => ({ name, key: nameKey(name) }));
  const exact = seniors.filter((player) => player.key === key);
  if (exact.length === 1) return exact[0].name;
  const spelled = seniors.filter((player) => player.key.replace(/issac/g, "isaac") === key.replace(/issac/g, "isaac"));
  if (spelled.length === 1) return spelled[0].name;
  const tokens = key.split(" ");
  if (tokens.length === 1) {
    const first = seniors.filter((player) => player.key.split(" ")[0] === tokens[0]);
    if (first.length === 1) return first[0].name;
    const prefix = seniors.filter((player) => tokens[0].length >= 3 && player.key.split(" ")[0].startsWith(tokens[0]));
    if (prefix.length === 1) return prefix[0].name;
    return null;
  }
  const first = tokens[0];
  const last = tokens[tokens.length - 1];
  const contained = seniors.filter((player) => {
    const parts = player.key.split(" ");
    return parts[0] === first && parts[parts.length - 1] === last && tokens.every((token) => parts.includes(token));
  });
  return contained.length === 1 ? contained[0].name : null;
}

function canonicalKeys(rawNames: string[]) {
  const variants = new Map<string, string[]>();
  for (const raw of rawNames) {
    const key = playerKey(raw);
    if (!key) continue;
    const current = variants.get(key) ?? [];
    current.push(raw);
    variants.set(key, current);
  }
  const alias = new Map<string, string>();
  const full = [...variants.keys()].filter((key) => key.includes(" "));
  for (const key of variants.keys()) {
    if (key.includes(" ") || seniorForKey(key)) continue;
    const matches = full.filter((name) => name.split(" ")[0] === key && !seniorForKey(name));
    if (matches.length === 1) alias.set(key, matches[0]);
  }
  const names = new Map<string, string>();
  for (const [key, rows] of variants) {
    const target = alias.get(key) ?? key;
    const gathered = [...(variants.get(target) ?? []), ...rows];
    names.set(target, seniorForKey(target) ?? displayName(gathered));
  }
  return { alias, names };
}

export function youthPackingFromSheet(text: string): YouthPacking | null {
  const rows = parseCsv(text).filter((row) => row.some((cell) => cell.trim()));
  if (rows.length < 2) return null;
  const header = rows[0].map((cell) => cell.trim().toLowerCase());
  const column = (name: string) => header.indexOf(name);
  const teamCol = column("team");
  const leagueCol = column("league");
  const dateCol = column("date");
  const playerCol = column("player");
  const timeCol = column("time");
  const statCols = ["pp", "pd", "pr", "pi", "np", "nd", "nr", "nt"].map(column);
  const weightedCols = ["ppw", "pdw", "prw", "piw", "npw", "ndw", "nrw", "ntw"].map(column);
  const shotCol = column("shot");
  const opponentCol = column("opponent");
  const resultCol = column("result");
  const scoredCol = column("scored");
  const concededCol = column("conceded");
  if ([teamCol, dateCol, playerCol, timeCol, ...statCols, ...weightedCols].some((index) => index < 0)) return null;

  const body = rows.slice(1);
  const { alias, names } = canonicalKeys(body.map((row) => row[playerCol] ?? ""));
  const usedSlugs = new Map<string, string>();
  const slugFor = new Map<string, string>();
  for (const [key, name] of names) {
    let slug = seniorSlug(name);
    const owner = usedSlugs.get(slug);
    if (owner && owner !== key) slug = `${slug}-${groupSlug(key).slice(0, 12)}`;
    usedSlugs.set(slug, key);
    slugFor.set(key, slug);
  }

  const totals = new Map<string, PackingTotals>();
  const matches: PackingMatch[] = [];
  const groupsFor = new Map<string, Set<string>>();
  for (const row of body) {
    const key = alias.get(playerKey(row[playerCol] ?? "")) ?? playerKey(row[playerCol] ?? "");
    const name = names.get(key);
    const date = sheetDate(row[dateCol] ?? "");
    const group = groupLabel(row[teamCol] ?? "");
    if (!name || !key || !date || !group) continue;
    const [pp, pd, pr, pi, np, nd, nr, nt] = statCols.map((index) => sheetNumber(row[index] ?? ""));
    const [ppW, pdW, prW, piW, npW, ndW, nrW, ntW] = weightedCols.map((index) => sheetNumber(row[index] ?? ""));
    const shots = shotCol >= 0 ? sheetNumber(row[shotCol] ?? "") : 0;
    const time = sheetNumber(row[timeCol] ?? "");
    const opponent = opponentCol >= 0 ? (row[opponentCol] ?? "").trim() : "";
    const league = leagueCol >= 0 ? (row[leagueCol] ?? "").trim() : "";
    const result = resultCol >= 0 ? sheetResult(row[resultCol] ?? "") : undefined;
    const scored = scoredCol >= 0 ? sheetNumber(row[scoredCol] ?? "") : 0;
    const conceded = concededCol >= 0 ? sheetNumber(row[concededCol] ?? "") : 0;
    const score = scoredCol >= 0 && concededCol >= 0 ? `${scored}–${conceded}` : undefined;
    matches.push({
      name,
      side: group as PackingMatch["side"],
      date,
      opponent,
      result,
      score,
      time,
      positive: pp + pd + pr + pi,
      negative: np + nd + nr + nt,
      positivePasses: pp,
      negativePasses: np,
      positiveDribbles: pd,
      negativeDribbles: nd,
      positiveReceiving: pr,
      positiveInvolvement: pi,
      negativeTackles: nt,
      negativeRuns: nr,
      league: league || undefined,
      weighted: ppW + pdW + prW + piW - (npW + ndW + nrW + ntW),
    });
    const totalKey = `${group}\u0000${name}`;
    const current = totals.get(totalKey) ?? {
      name,
      side: group as PackingTotals["side"],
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
    current.time += time;
    current.positivePasses += pp;
    current.negativePasses += np;
    current.positiveDribbles += pd;
    current.negativeDribbles += nd;
    current.negativeRuns += nr;
    current.positiveReceiving = (current.positiveReceiving ?? 0) + pr;
    current.positiveInvolvement = (current.positiveInvolvement ?? 0) + pi;
    current.negativeTackles = (current.negativeTackles ?? 0) + nt;
    current.shots = (current.shots ?? 0) + shots;
    current.unweighted += pp + pd + pr + pi - (np + nd + nr + nt);
    current.weighted += ppW + pdW + prW + piW - (npW + ndW + nrW + ntW);
    totals.set(totalKey, current);
    const played = groupsFor.get(key) ?? new Set<string>();
    played.add(group);
    groupsFor.set(key, played);
  }
  if (matches.length === 0) return null;

  const players = [...names.entries()]
    .map(([key, name]) => ({
      name,
      slug: slugFor.get(key) ?? seniorSlug(name),
      groups: [...(groupsFor.get(key) ?? [])].sort(byGroup),
    }))
    .filter((player) => player.groups.length > 0)
    .sort((left, right) => left.name.localeCompare(right.name, "en"));
  const groups = [...new Set(players.flatMap((player) => player.groups))].sort(byGroup);
  return { fresh: true, groups, players, totals: [...totals.values()], matches };
}

function byGroup(left: string, right: string) {
  const leftAge = Number(left.match(/\d+/)?.[0] ?? 99);
  const rightAge = Number(right.match(/\d+/)?.[0] ?? 99);
  return leftAge - rightAge || left.localeCompare(right, "en");
}

export function youthGroupFromSlug(groups: string[], slug: string | undefined) {
  if (!slug) return null;
  return groups.find((group) => groupSlug(group) === slug) ?? null;
}

export function youthPlayerBySlug(players: YouthPlayer[], slug: string) {
  return players.find((player) => player.slug === slug) ?? null;
}

export function youthPlayerForName(players: YouthPlayer[], raw: string) {
  const key = playerKey(raw);
  if (!key) return null;
  const senior = seniorForKey(key);
  if (senior) {
    const found = players.find((player) => player.name === senior);
    if (found) return found;
  }
  return players.find((player) => playerKey(player.name) === key) ?? null;
}

export function youthStatsForSenior(packing: YouthPacking, seniorName: string) {
  const matches = packing.matches.filter((match) => match.name === seniorName);
  const totals = packing.totals.filter((row) => row.name === seniorName);
  const groups = [...new Set(matches.flatMap((match) => (match.side ? [match.side] : [])))].sort(byGroup);
  return { matches, totals, groups };
}

export function youthGamesFor(matches: PackingMatch[]): SideGame[] {
  return matches.map((match) => ({ ...match }));
}

export function youthRowsFor(totals: PackingTotals[]): SidePacking[] {
  return totals.map((row) => ({ ...row }));
}

export async function loadYouthPacking(): Promise<YouthPacking> {
  await connection();
  const empty = { fresh: false, groups: [], players: [], totals: [], matches: [] };
  try {
    const response = await fetch(youthSheetUrl, { cache: "no-store" });
    if (!response.ok) return empty;
    return youthPackingFromSheet(await response.text()) ?? empty;
  } catch {
    return empty;
  }
}
