import { connection } from "next/server";
import { veoMatchUrl } from "@/data/match-videos";

const bucket = "match-lineups";
const fileName = "lineups.json";

export type SavedScore = {
  home: number;
  away: number;
  mvp: string;
  homeScorers: string;
  awayScorers: string;
  awardedAt?: string;
};

export type SavedLineup = { home: string[]; away: string[]; score?: SavedScore; veo?: string; confirmed?: boolean };

export function lineupIsPublished(saved: SavedLineup | undefined) {
  return Boolean(saved?.score) && saved?.confirmed !== false;
}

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

type MatchFile = { matches: Record<string, SavedLineup>; removed: string[] };

async function readMatchFile(): Promise<MatchFile> {
  const supabase = database();
  if (!supabase) return { matches: {}, removed: [] };
  try {
    const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${fileName}`, {
      headers: serviceHeaders(supabase.key),
      cache: "no-store",
    });
    if (!response.ok) return { matches: {}, removed: [] };
    const parsed = (await response.json()) as { matches?: unknown; removed?: unknown };
    const matches: Record<string, SavedLineup> = {};
    if (parsed.matches && typeof parsed.matches === "object") {
      for (const [key, value] of Object.entries(parsed.matches)) {
        if (!value || typeof value !== "object") continue;
        const row = value as { home?: unknown; away?: unknown; score?: unknown; veo?: unknown; confirmed?: unknown };
        const score = savedScore(row.score);
        const veo = veoMatchUrl(row.veo);
        matches[key] = {
          home: idList(row.home),
          away: idList(row.away),
          ...(score ? { score } : {}),
          ...(veo ? { veo } : {}),
          ...(row.confirmed === false ? { confirmed: false } : row.confirmed === true ? { confirmed: true } : {}),
        };
      }
    }
    const removed = Array.isArray(parsed.removed)
      ? parsed.removed.filter((key): key is string => typeof key === "string" && key.length > 0 && key.length < 240)
      : [];
    return { matches, removed };
  } catch {
    return { matches: {}, removed: [] };
  }
}

export async function loadLineups(): Promise<Record<string, SavedLineup>> {
  await connection();
  return (await readMatchFile()).matches;
}

export async function loadRemovedResults(): Promise<Set<string>> {
  await connection();
  return new Set((await readMatchFile()).removed);
}

function savedScore(value: unknown): SavedScore | undefined {
  if (!value || typeof value !== "object") return undefined;
  const row = value as { home?: unknown; away?: unknown; mvp?: unknown; homeScorers?: unknown; awayScorers?: unknown; awardedAt?: unknown };
  const home = scoreNumber(row.home);
  const away = scoreNumber(row.away);
  if (home === null || away === null) return undefined;
  return {
    home,
    away,
    mvp: clip(row.mvp, 40),
    homeScorers: clip(row.homeScorers, 200),
    awayScorers: clip(row.awayScorers, 200),
    awardedAt: isoTime(row.awardedAt),
  };
}

function isoTime(value: unknown) {
  if (typeof value !== "string") return undefined;
  const time = Date.parse(value);
  return Number.isFinite(time) ? new Date(time).toISOString() : undefined;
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
  const file = await readMatchFile();
  const score = lineup.score ? savedScore(lineup.score) : undefined;
  if (score?.mvp) {
    const previous = file.matches[key]?.score;
    score.awardedAt = previous?.mvp === score.mvp && previous.awardedAt ? previous.awardedAt : new Date().toISOString();
  } else if (score) {
    delete score.awardedAt;
  }
  const veo = veoMatchUrl(lineup.veo);
  file.matches[key] = {
    home: idList(lineup.home),
    away: idList(lineup.away),
    ...(score ? { score } : {}),
    ...(veo ? { veo } : {}),
    ...(lineup.confirmed === false ? { confirmed: false } : lineup.confirmed === true ? { confirmed: true } : {}),
  };
  const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${fileName}`, {
    method: "POST",
    headers: serviceHeaders(supabase.key, {
      "Content-Type": "application/json",
      "x-upsert": "true",
    }),
    body: JSON.stringify({ matches: file.matches, removed: file.removed }),
    cache: "no-store",
  });
  return response.ok;
}

export async function confirmLineup(key: string) {
  const supabase = database();
  if (!supabase || !(await ensureBucket())) return false;
  const file = await readMatchFile();
  const current = file.matches[key];
  if (!current?.score) return false;
  file.matches[key] = { ...current, confirmed: true };
  const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${fileName}`, {
    method: "POST",
    headers: serviceHeaders(supabase.key, {
      "Content-Type": "application/json",
      "x-upsert": "true",
    }),
    body: JSON.stringify({ matches: file.matches, removed: file.removed }),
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
