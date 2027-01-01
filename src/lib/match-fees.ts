import { connection } from "next/server";
import { ageGroups, currentTeamName, leagueTables, teamNamesForLookup, type Fixture } from "@/data/demo";
import { leagueClubs } from "@/data/league-clubs";
import { site } from "@/data/site";

const bucket = "match-fees";
const fileName = "fees.json";

export type MatchFee = {
  team: string;
  date: string;
  sessionId: string;
  paidAt: string;
};

export type MatchBill = {
  team: string;
  date: string;
  games: { kickOff: string; opponent: string; venue?: string }[];
  paid: boolean;
};

function cleanEnv(value: string | undefined) {
  return (value ?? "").trim().replace(/^['"]+|['"]+$/g, "").replace(/\s+/g, "");
}

function database() {
  const url = cleanEnv(process.env.SUPABASE_URL).replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
  const key = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !key) return null;
  try {
    if (!new URL(url).hostname.endsWith(".supabase.co")) return null;
  } catch {
    return null;
  }
  return { url, key };
}

function headers(key: string, extra?: Record<string, string>) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
    "User-Agent": "bristol-youth-futsal-league",
    ...extra,
  };
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function matchFeeKey(team: string, date: string) {
  return `${team.trim()}\n${date.trim()}`;
}

export function officialTeam(team: string) {
  const names = new Set(ageGroups.flatMap((group) => leagueTables[group].map((row) => row.team)));
  return names.has(team.trim()) ? team.trim() : null;
}

// Futsal 360's own teams, including Winterbourne 360, play without the match fee.
export function teamPaysMatchFee(team: string) {
  const name = currentTeamName(team).trim().toLowerCase().replace(/\s+/g, " ");
  if (/\bf360\b/.test(name) || /futsal\s*360/.test(name)) return false;
  const own = leagueClubs.find((club) => club.name === "Futsal 360");
  const names = new Set(own ? teamNamesForLookup([...own.teams]).map((item) => item.toLowerCase()) : []);
  return !names.has(name);
}

export function matchDateValue(date: string) {
  const match = date.trim().match(/^(\d{1,2}) ([A-Za-z]+) (\d{4})$/);
  if (!match) return null;
  const month = months.findIndex((name) => name.toLowerCase() === match[2].toLowerCase());
  const day = Number(match[1]);
  const year = Number(match[3]);
  if (month < 0 || day < 1 || day > 31) return null;
  return Date.UTC(year, month, day);
}

function todayValue() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

export function matchBills(teams: string[], fixtures: Fixture[], paid: Set<string>): MatchBill[] {
  const names = new Set(teamNamesForLookup(teams));
  const groups = new Map<string, MatchBill>();
  const today = todayValue();
  for (const fixture of fixtures) {
    if (fixture.cancelled) continue;
    const when = matchDateValue(fixture.date);
    if (when === null || when < today) continue;
    for (const team of [fixture.home, fixture.away]) {
      if (!names.has(team) || !teamPaysMatchFee(team)) continue;
      const key = matchFeeKey(team, fixture.date);
      const bill = groups.get(key) ?? { team, date: fixture.date, games: [], paid: paid.has(key) };
      const opponent = team === fixture.home ? fixture.away : fixture.home;
      bill.games.push({ kickOff: fixture.kickOff, opponent, venue: fixture.venue });
      groups.set(key, bill);
    }
  }
  return [...groups.values()]
    .map((bill) => ({
      ...bill,
      games: bill.games.sort((a, b) => a.kickOff.localeCompare(b.kickOff)),
    }))
    .sort((a, b) => (matchDateValue(a.date) ?? 0) - (matchDateValue(b.date) ?? 0) || a.team.localeCompare(b.team));
}

async function readFees(): Promise<Record<string, MatchFee>> {
  const supabase = database();
  if (!supabase) return {};
  try {
    const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${fileName}`, {
      headers: headers(supabase.key),
      cache: "no-store",
    });
    if (!response.ok) return {};
    const parsed = (await response.json()) as { paid?: unknown };
    if (!parsed.paid || typeof parsed.paid !== "object") return {};
    const paid: Record<string, MatchFee> = {};
    for (const [key, value] of Object.entries(parsed.paid)) {
      if (!value || typeof value !== "object") continue;
      const row = value as Partial<MatchFee>;
      if (!row.team || !row.date || !row.sessionId || !row.paidAt) continue;
      paid[key] = { team: row.team, date: row.date, sessionId: row.sessionId, paidAt: row.paidAt };
    }
    return paid;
  } catch {
    return {};
  }
}

export async function loadPaidMatchFees() {
  const paid = await loadMatchFeeRecords();
  return new Set(paid.map((fee) => matchFeeKey(fee.team, fee.date)));
}

export async function loadMatchFeeRecords() {
  await connection();
  return Object.values(await readFees());
}

export type ClubFeeLedger = {
  name: string;
  href: string | null;
  waiting: boolean;
  outstanding: MatchBill[];
  paid: MatchFee[];
  owedPence: number;
  paidPence: number;
};

export function clubFeeLedgers(
  clubs: { name: string; href: string | null; waiting: boolean; teams: string[] }[],
  fixtures: Fixture[],
  payments: MatchFee[],
) {
  const paidKeys = new Set(payments.map((fee) => matchFeeKey(fee.team, fee.date)));
  const rows = clubs
    .map((club) => {
      const names = new Set(teamNamesForLookup(club.teams));
      const outstanding = matchBills(club.teams, fixtures, paidKeys).filter((bill) => !bill.paid);
      const paid = payments
        .filter((fee) => names.has(fee.team) && teamPaysMatchFee(fee.team))
        .sort((a, b) => (matchDateValue(b.date) ?? 0) - (matchDateValue(a.date) ?? 0) || a.team.localeCompare(b.team));
      return {
        name: club.name,
        href: club.href,
        waiting: club.waiting,
        outstanding,
        paid,
        owedPence: outstanding.length * site.matchFeePence,
        paidPence: paid.length * site.matchFeePence,
      };
    })
    .filter((row) => row.outstanding.length > 0 || row.paid.length > 0)
    .sort((a, b) => b.owedPence - a.owedPence || a.name.localeCompare(b.name, "en"));

  const covered = new Set(clubs.flatMap((club) => teamNamesForLookup(club.teams)));
  const looseTeams = [
    ...new Set(fixtures.flatMap((fixture) => [fixture.home, fixture.away]).filter((team) => !covered.has(team))),
  ];
  const looseOutstanding = matchBills(looseTeams, fixtures, paidKeys).filter((bill) => !bill.paid);
  const loosePaid = payments
    .filter((fee) => !covered.has(fee.team) && teamPaysMatchFee(fee.team))
    .sort((a, b) => (matchDateValue(b.date) ?? 0) - (matchDateValue(a.date) ?? 0));
  const unassigned =
    looseOutstanding.length > 0 || loosePaid.length > 0
      ? {
          name: "No club account",
          href: null,
          waiting: false,
          outstanding: looseOutstanding,
          paid: loosePaid,
          owedPence: looseOutstanding.length * site.matchFeePence,
          paidPence: loosePaid.length * site.matchFeePence,
        }
      : null;
  return { clubs: rows, unassigned };
}

export async function recordMatchFee(fee: MatchFee) {
  const supabase = database();
  if (!supabase || !(await ensureBucket())) return false;
  const team = officialTeam(fee.team);
  const date = matchDateValue(fee.date) === null ? null : fee.date.trim();
  if (!team || !teamPaysMatchFee(team) || !date || !fee.sessionId.startsWith("cs_")) return false;
  const paid = await readFees();
  const key = matchFeeKey(team, date);
  if (!paid[key]) {
    paid[key] = { team, date, sessionId: fee.sessionId, paidAt: fee.paidAt };
    const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${fileName}`, {
      method: "POST",
      headers: headers(supabase.key, { "Content-Type": "application/json", "x-upsert": "true" }),
      body: JSON.stringify({ paid }),
      cache: "no-store",
    });
    return response.ok ? ("created" as const) : false;
  }
  return "already" as const;
}

async function ensureBucket() {
  const supabase = database();
  if (!supabase) return false;
  const response = await fetch(`${supabase.url}/storage/v1/bucket`, {
    method: "POST",
    headers: headers(supabase.key, { "Content-Type": "application/json" }),
    body: JSON.stringify({ id: bucket, name: bucket, public: false }),
    cache: "no-store",
  });
  if (response.ok || response.status === 409) return true;
  const text = await response.text();
  return text.includes("already exists") || text.includes("BucketAlreadyExists");
}
