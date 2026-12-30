import { cache } from "react";
import { squadKey } from "@/lib/fulltime";

const statisticsPage = "https://www.nationalfutsalleague.co.uk/statistics";
const statisticsApi = "https://www.nationalfutsalleague.co.uk/api/public/statistics";

const leagueAliases: Record<string, string> = {
  issacspencer: "isaacspencer",
  angelosuleman: "angelosulyman",
  myloebrown: "myloeamadibrown",
};

export type NationalLeagueLine = {
  kind: "league" | "cup";
  competition: string;
  club: string;
  appearances: number;
  goals: number;
  yellowCards: number;
  secondYellows: number;
  straightReds: number;
};

export type NationalLeagueRecord = {
  name: string;
  profileUrl: string;
  lines: NationalLeagueLine[];
};

export type NationalLeagueSquad = {
  byKey: Map<string, NationalLeagueRecord>;
};

function count(value: unknown) {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : 0;
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function leagueKey(playerName: string) {
  const key = squadKey(playerName);
  return leagueAliases[key] ?? key;
}

export function parseNationalLeague(payload: unknown): NationalLeagueRecord[] {
  if (!payload || typeof payload !== "object") return [];
  const data = (payload as { data?: unknown }).data;
  if (!data || typeof data !== "object") return [];
  const seasons = (data as { seasons?: unknown }).seasons;
  const groups = (data as { groups?: unknown }).groups;
  if (!Array.isArray(seasons) || !Array.isArray(groups)) return [];
  const current = seasons.find((season) => season && typeof season === "object" && (season as { current?: unknown }).current === true) as
    | { id?: unknown }
    | undefined;
  const seasonId = text(current?.id ?? (seasons[0] as { id?: unknown } | undefined)?.id);
  if (!seasonId) return [];

  const byKey = new Map<string, NationalLeagueRecord>();
  for (const group of groups) {
    if (!group || typeof group !== "object") continue;
    const row = group as {
      seasonId?: unknown;
      kind?: unknown;
      divisionName?: unknown;
      club?: { name?: unknown };
      players?: unknown;
    };
    if (row.seasonId !== seasonId) continue;
    if (row.kind !== "league" && row.kind !== "cup") continue;
    const club = text(row.club?.name);
    if (!club.toLowerCase().includes("futsal 360")) continue;
    const competition = text(row.divisionName);
    if (!competition || !Array.isArray(row.players)) continue;
    for (const player of row.players) {
      if (!player || typeof player !== "object") continue;
      const entry = player as {
        name?: unknown;
        profileHref?: unknown;
        appearances?: unknown;
        goals?: unknown;
        yellowCards?: unknown;
        secondYellowDismissals?: unknown;
        straightReds?: unknown;
      };
      const name = text(entry.name);
      if (!name) continue;
      const key = leagueKey(name);
      const record = byKey.get(key) ?? {
        name,
        profileUrl: statisticsPage,
        lines: [],
      };
      const href = text(entry.profileHref);
      if (href.startsWith("/players/")) record.profileUrl = `https://www.nationalfutsalleague.co.uk${href}`;
      record.lines.push({
        kind: row.kind,
        competition,
        club,
        appearances: count(entry.appearances),
        goals: count(entry.goals),
        yellowCards: count(entry.yellowCards),
        secondYellows: count(entry.secondYellowDismissals),
        straightReds: count(entry.straightReds),
      });
      record.lines.sort((left, right) => left.kind.localeCompare(right.kind) || left.competition.localeCompare(right.competition));
      byKey.set(key, record);
    }
  }
  return [...byKey.values()];
}

export const loadNationalLeague = cache(async (): Promise<NationalLeagueSquad | null> => {
  try {
    const response = await fetch(statisticsApi, {
      headers: { Accept: "application/json", "User-Agent": "bristol-youth-futsal-league" },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return null;
    const records = parseNationalLeague(await response.json());
    if (records.length === 0) return null;
    return { byKey: new Map(records.map((record) => [leagueKey(record.name), record])) };
  } catch {
    return null;
  }
});

export function nationalLeagueRecord(squad: NationalLeagueSquad | null, playerName: string) {
  if (!squad) return null;
  const exact = squad.byKey.get(leagueKey(playerName));
  if (exact) return exact;
  const wanted = leagueKey(playerName);
  if (wanted.length < 4) return null;
  const matches = [...squad.byKey.entries()].filter(([key]) => key.startsWith(wanted) || wanted.startsWith(key));
  return matches.length === 1 ? matches[0][1] : null;
}

export function leagueTotal(record: NationalLeagueRecord) {
  return record.lines.reduce(
    (total, line) => ({
      appearances: total.appearances + line.appearances,
      goals: total.goals + line.goals,
    }),
    { appearances: 0, goals: 0 },
  );
}
