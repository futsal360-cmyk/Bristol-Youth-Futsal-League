import { fixturesForTeams, teamNamesForLookup, type Fixture } from "@/data/demo";
import { loadUpcomingFixtures } from "@/data/fixture-sheet";
import { site } from "@/data/site";
import { listApprovedClubsForReminders } from "@/lib/clubs";
import { loadPaidMatchFees, matchBills, teamPaysMatchFee } from "@/lib/match-fees";
import { sendLeagueNotice } from "@/lib/resend-mail";

const bucket = "match-reminders";
const fileName = "sent.json";
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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

export function londonYmd(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function addDays(ymd: string, days: number) {
  const [year, month, day] = ymd.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

function weekday(ymd: string) {
  const [year, month, day] = ymd.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function fixtureYmd(date: string) {
  const match = date.trim().match(/^(\d{1,2}) ([A-Za-z]+) (\d{4})$/);
  if (!match) return null;
  const month = months.findIndex((name) => name.toLowerCase() === match[2].slice(0, 3).toLowerCase());
  const day = Number(match[1]);
  const year = Number(match[3]);
  if (month < 0 || day < 1 || day > 31) return null;
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function mondayBeforeFixture(date: string) {
  const ymd = fixtureYmd(date);
  if (!ymd) return null;
  const day = weekday(ymd);
  if (day === 1) return addDays(ymd, -7);
  const back = day === 0 ? 6 : day - 1;
  return addDays(ymd, -back);
}

export function fixturesForMonday(fixtures: Fixture[], monday: string) {
  return fixtures.filter((fixture) => mondayBeforeFixture(fixture.date) === monday);
}

function reminderKey(clubId: string, monday: string) {
  return `${clubId}\n${monday}`;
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

async function readSent() {
  const supabase = database();
  if (!supabase) return null;
  const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${fileName}`, {
    headers: headers(supabase.key),
    cache: "no-store",
  });
  if (response.status === 404) return {} as Record<string, string>;
  if (!response.ok) return null;
  const parsed = (await response.json()) as { sent?: unknown };
  if (!parsed.sent || typeof parsed.sent !== "object") return {};
  const sent: Record<string, string> = {};
  for (const [key, value] of Object.entries(parsed.sent)) {
    if (typeof value === "string") sent[key] = value;
  }
  return sent;
}

async function writeSent(sent: Record<string, string>) {
  const supabase = database();
  if (!supabase) return false;
  const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${fileName}`, {
    method: "POST",
    headers: headers(supabase.key, { "Content-Type": "application/json", "x-upsert": "true" }),
    body: JSON.stringify({ sent }),
    cache: "no-store",
  });
  return response.ok;
}

function clubSide(side: string, teams: string[]) {
  const names = new Set(teamNamesForLookup(teams).map((team) => team.toLowerCase()));
  const key = side.toLowerCase();
  if (names.has(key)) return true;
  return [...names].some((team) => team === key || team.startsWith(`${key} `) || key.startsWith(`${team} `));
}

function fixtureLine(fixture: Fixture, teams: string[]) {
  const homeIsClub = clubSide(fixture.home, teams);
  const club = homeIsClub ? fixture.home : fixture.away;
  const opponent = homeIsClub ? fixture.away : fixture.home;
  return [fixture.date, fixture.kickOff, `${club} v ${opponent}`, fixture.venue].filter(Boolean).join(" · ");
}

export async function sendMondayClubReminders(now = new Date()) {
  const today = londonYmd(now);
  if (weekday(today) !== 1) {
    return { ok: true as const, skipped: "not-monday" as const, monday: today, sent: 0, failed: 0 };
  }

  const loaded = await loadUpcomingFixtures();
  if (!loaded.loaded) return { ok: false as const, reason: "fixtures" as const };

  const clubs = await listApprovedClubsForReminders();
  if (!clubs) return { ok: false as const, reason: "clubs" as const };

  if (!(await ensureBucket())) return { ok: false as const, reason: "store" as const };
  const sent = await readSent();
  if (!sent) return { ok: false as const, reason: "store" as const };

  const week = fixturesForMonday(loaded.fixtures, today);
  const paid = await loadPaidMatchFees();
  let sentCount = 0;
  let failed = 0;

  for (const club of clubs) {
    const games = fixturesForTeams(club.teams, week);
    if (games.length === 0) continue;
    const key = reminderKey(club.id, today);
    if (sent[key]) continue;

    const lines = games.map((fixture) => fixtureLine(fixture, club.teams));
    const unpaid = matchBills(club.teams, games, paid).filter((bill) => !bill.paid && teamPaysMatchFee(bill.team));
    if (unpaid.length > 0) {
      lines.push("");
      lines.push(
        unpaid.length === 1
          ? `The ${site.matchFee} match fee for ${unpaid[0].team} on ${unpaid[0].date} is still unpaid.`
          : `${unpaid.length} match fees are still unpaid. One ${site.matchFee} payment covers every game a team plays on that date.`,
      );
    }

    const emailed = await sendLeagueNotice({
      to: club.email,
      replyTo: site.contact.email,
      subject: `Fixtures this week: ${club.name}`,
      title: "Your fixtures this week",
      lines: [`${club.name}, these games are coming up.`, "", ...lines],
      action: { href: "https://bristolfutsalleague.uk/club", label: "Club pages" },
      idempotencyKey: `match-reminder-${club.id}-${today}`,
    });
    if (!emailed.ok) {
      failed += 1;
      continue;
    }
    sent[key] = new Date().toISOString();
    sentCount += 1;
  }

  if (sentCount > 0 && !(await writeSent(sent))) {
    return { ok: false as const, reason: "store" as const, sent: sentCount, failed };
  }
  return { ok: failed === 0, monday: today, fixtures: week.length, sent: sentCount, failed };
}
