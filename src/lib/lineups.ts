import { connection } from "next/server";

const bucket = "match-lineups";
const fileName = "lineups.json";

export type SavedScore = {
  home: number;
  away: number;
  mvp: string;
  homeScorers: string;
  awayScorers: string;
};

export type SavedLineup = { home: string[]; away: string[]; score?: SavedScore };

function cleanEnv(value: string | undefined) {
  return (value ?? "").trim().replace(/^['"]+|['"]+$/g, "").replace(/\s+/g, "");
}

function database() {
  const url = cleanEnv(process.env.SUPABASE_URL)
    .replace(/\/+$/, "")
    .replace(/\/rest\/v1$/, "");
  const key = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !key) return null;
  try {
    if (!new URL(url).hostname.endsWith(".supabase.co")) return null;
  } catch {
    return null;
  }
  return { url, key };
}

function serviceHeaders(key: string, extra?: Record<string, string>) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
    "User-Agent": "bristol-youth-futsal-league",
    ...extra,
  };
}

function idList(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.length > 0 && item.length < 80).slice(0, 12);
}

export async function loadLineups(): Promise<Record<string, SavedLineup>> {
  await connection();
  const supabase = database();
  if (!supabase) return {};
  try {
    const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${fileName}`, {
      headers: serviceHeaders(supabase.key),
      cache: "no-store",
    });
    if (!response.ok) return {};
    const parsed = (await response.json()) as { matches?: unknown };
    if (!parsed.matches || typeof parsed.matches !== "object") return {};
    const matches: Record<string, SavedLineup> = {};
    for (const [key, value] of Object.entries(parsed.matches)) {
      if (!value || typeof value !== "object") continue;
      const row = value as { home?: unknown; away?: unknown; score?: unknown };
      const score = savedScore(row.score);
      matches[key] = score
        ? { home: idList(row.home), away: idList(row.away), score }
        : { home: idList(row.home), away: idList(row.away) };
    }
    return matches;
  } catch {
    return {};
  }
}

function savedScore(value: unknown): SavedScore | undefined {
  if (!value || typeof value !== "object") return undefined;
  const row = value as { home?: unknown; away?: unknown; mvp?: unknown; homeScorers?: unknown; awayScorers?: unknown };
  const home = scoreNumber(row.home);
  const away = scoreNumber(row.away);
  if (home === null || away === null) return undefined;
  return {
    home,
    away,
    mvp: clip(row.mvp, 40),
    homeScorers: clip(row.homeScorers, 200),
    awayScorers: clip(row.awayScorers, 200),
  };
}

function scoreNumber(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(number) || number < 0 || number > 99) return null;
  return number;
}

function clip(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "";
}

export async function saveLineup(key: string, lineup: SavedLineup) {
  const supabase = database();
  if (!supabase || !(await ensureBucket())) return false;
  const matches = await loadLineups();
  const score = lineup.score ? savedScore(lineup.score) : undefined;
  matches[key] = score
    ? { home: idList(lineup.home), away: idList(lineup.away), score }
    : { home: idList(lineup.home), away: idList(lineup.away) };
  const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${fileName}`, {
    method: "POST",
    headers: serviceHeaders(supabase.key, {
      "Content-Type": "application/json",
      "x-upsert": "true",
    }),
    body: JSON.stringify({ matches }),
    cache: "no-store",
  });
  return response.ok;
}

async function ensureBucket() {
  const supabase = database();
  if (!supabase) return false;
  const response = await fetch(`${supabase.url}/storage/v1/bucket`, {
    method: "POST",
    headers: serviceHeaders(supabase.key, { "Content-Type": "application/json" }),
    body: JSON.stringify({ id: bucket, name: bucket, public: false }),
    cache: "no-store",
  });
  if (response.ok || response.status === 409) return true;
  const text = await response.text();
  return text.includes("already exists") || text.includes("BucketAlreadyExists");
}
