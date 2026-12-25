import { fixturesForTeams, teamNamesForLookup, type Fixture } from "@/data/demo";
import { loadUpcomingFixtures } from "@/data/fixture-sheet";
import { loadRecordedResults, type SheetResult } from "@/data/result-sheet";
import { site } from "@/data/site";
import { listApprovedClubsForReminders, type ClubAccount } from "@/lib/clubs";
import { loadPaidMatchFees, matchBills, teamPaysMatchFee, type MatchBill } from "@/lib/match-fees";
import { sendLeagueNotice } from "@/lib/resend-mail";

const bucket = "match-reminders";
const weeklyRoundupStarts = "2027-01-11";
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type SnapshotFixture = {
  key: string;
  date: string;
  kickOff: string;
  venue: string;
  home: string;
  away: string;
  ageGroup: string;
};

type Store = {
  sent: Record<string, string>;
  fixtures: SnapshotFixture[] | null;
  results: string[] | null;
};

type FixtureChange = {
  fixture: Fixture;
  before: SnapshotFixture;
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

export function londonYmd(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDays(ymd: string, days: number) {
  const [year, month, day] = ymd.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export function weekday(ymd: string) {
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

function fixtureSlot(fixture: Pick<Fixture, "ageGroup" | "home" | "away" | "date">) {
  return `${fixture.ageGroup}|${fixture.home}|${fixture.away}|${fixture.date}`;
}

function pairingKey(fixture: { ageGroup: string; home: string; away: string }) {
  return `${fixture.ageGroup}|${fixture.home}|${fixture.away}`;
}

function snapshotOf(fixture: Fixture): SnapshotFixture {
  return {
    key: fixtureSlot(fixture),
    date: fixture.date,
    kickOff: fixture.kickOff,
    venue: fixture.venue ?? "",
    home: fixture.home,
    away: fixture.away,
    ageGroup: fixture.ageGroup,
  };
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

async function readStore(): Promise<Store | null> {
  const supabase = database();
  if (!supabase) return null;
  const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/state.json`, {
    headers: headers(supabase.key),
    cache: "no-store",
  });
  if (response.status === 404) return { sent: {}, fixtures: null, results: null };
  if (!response.ok) return null;
  const parsed = (await response.json()) as Partial<Store>;
  const sent: Record<string, string> = {};
  if (parsed.sent && typeof parsed.sent === "object") {
    for (const [key, value] of Object.entries(parsed.sent)) {
      if (typeof value === "string") sent[key] = value;
    }
  }
  return {
    sent,
    fixtures: Array.isArray(parsed.fixtures) ? parsed.fixtures : null,
    results: Array.isArray(parsed.results) ? parsed.results.filter((item) => typeof item === "string") : null,
  };
}

async function writeStore(store: Store) {
  const supabase = database();
  if (!supabase) return false;
  const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/state.json`, {
    method: "POST",
    headers: headers(supabase.key, { "Content-Type": "application/json", "x-upsert": "true" }),
    body: JSON.stringify(store),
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

function resultLine(result: SheetResult, teams: string[]) {
  const homeIsClub = clubSide(result.home, teams);
  const club = homeIsClub ? result.home : result.away;
  const opponent = homeIsClub ? result.away : result.home;
  const clubScore = homeIsClub ? result.homeScore : result.awayScore;
  const opponentScore = homeIsClub ? result.awayScore : result.homeScore;
  return `${result.displayDate} · ${club} ${clubScore}-${opponentScore} ${opponent}`;
}

function unpaidLines(bills: MatchBill[]) {
  if (bills.length === 0) return [];
  return ["Outstanding match fees:", ...bills.map((bill) => `${bill.team} · ${bill.date} · ${site.matchFee}`)];
}

function unpaidBills(club: ClubAccount, fixtures: Fixture[], paid: Set<string>) {
  return matchBills(club.teams, fixtures, paid).filter((bill) => !bill.paid && teamPaysMatchFee(bill.team));
}

async function emailClub(
  store: Store,
  club: ClubAccount,
  key: string,
  subject: string,
  title: string,
  lines: string[],
) {
  if (store.sent[key]) return "skipped" as const;
  const emailed = await sendLeagueNotice({
    to: club.email,
    replyTo: site.contact.email,
    subject,
    title,
    lines,
    action: { href: "https://bristolfutsalleague.uk/club", label: "Club pages" },
    idempotencyKey: key.replaceAll("\n", "-").slice(0, 256),
  });
  if (!emailed.ok) return "failed" as const;
  store.sent[key] = new Date().toISOString();
  await writeStore(store);
  return "sent" as const;
}

function clubsForSides(clubs: ClubAccount[], home: string, away: string, ageGroup: Fixture["ageGroup"], date: string) {
  const fixture = { home, away, ageGroup, date, kickOff: "" };
  return clubs.filter((club) => fixturesForTeams(club.teams, [fixture]).length > 0);
}

export function fixtureChanges(previous: SnapshotFixture[], current: Fixture[]): FixtureChange[] {
  const prevBySlot = new Map(previous.map((fixture) => [fixture.key, fixture]));
  const currentSlots = new Set(current.map((fixture) => fixtureSlot(fixture)));
  const previousSlots = new Set(previous.map((fixture) => fixture.key));
  const missingByPair = new Map<string, SnapshotFixture[]>();
  const addedByPair = new Map<string, Fixture[]>();

  for (const fixture of previous) {
    if (currentSlots.has(fixture.key)) continue;
    const pair = pairingKey(fixture);
    missingByPair.set(pair, [...(missingByPair.get(pair) ?? []), fixture]);
  }
  for (const fixture of current) {
    if (previousSlots.has(fixtureSlot(fixture))) continue;
    const pair = pairingKey(fixture);
    addedByPair.set(pair, [...(addedByPair.get(pair) ?? []), fixture]);
  }

  const changes: FixtureChange[] = [];
  for (const fixture of current) {
    const before = prevBySlot.get(fixtureSlot(fixture));
    if (before) {
      if (before.kickOff !== fixture.kickOff || before.venue !== (fixture.venue ?? "")) {
        changes.push({ fixture, before });
      }
      continue;
    }
    const pair = pairingKey(fixture);
    const missing = missingByPair.get(pair) ?? [];
    const added = addedByPair.get(pair) ?? [];
    if (missing.length === 1 && added.length === 1) {
      changes.push({ fixture, before: missing[0] });
    }
  }
  return changes;
}

export async function runClubAutomations(now = new Date()) {
  const today = londonYmd(now);
  const loaded = await loadUpcomingFixtures();
  if (!loaded.loaded) return { ok: false as const, reason: "fixtures" as const };

  const clubs = await listApprovedClubsForReminders();
  if (!clubs) return { ok: false as const, reason: "clubs" as const };

  if (!(await ensureBucket())) return { ok: false as const, reason: "store" as const };
  const store = await readStore();
  if (!store) return { ok: false as const, reason: "store" as const };

  const paid = await loadPaidMatchFees();
  const results = await loadRecordedResults();
  const counts = { sent: 0, failed: 0, skipped: 0 };
  const tally = (status: "sent" | "failed" | "skipped") => {
    counts[status] += 1;
  };

  const inSeven = loaded.fixtures.filter((fixture) => fixtureYmd(fixture.date) === addDays(today, 7));
  const inTwo = loaded.fixtures.filter((fixture) => fixtureYmd(fixture.date) === addDays(today, 2));

  for (const club of clubs) {
    const weekGames = fixturesForTeams(club.teams, inSeven);
    if (weekGames.length > 0) {
      tally(
        await emailClub(
          store,
          club,
          `seven-day\n${club.id}\n${today}`,
          `Fixtures in 7 days: ${club.name}`,
          "Fixtures in 7 days",
          [`${club.name}, these games are in 7 days.`, "", ...weekGames.map((fixture) => fixtureLine(fixture, club.teams))],
        ),
      );
    }

    const soonGames = fixturesForTeams(club.teams, inTwo);
    if (soonGames.length > 0) {
      const unpaidSoon = unpaidBills(club, soonGames, paid);
      tally(
        await emailClub(
          store,
          club,
          `forty-eight\n${club.id}\n${today}`,
          `48-hour reminder: ${club.name}`,
          "Your fixtures in 2 days",
          [
            `${club.name}, these games are coming up.`,
            "",
            ...soonGames.map((fixture) => fixtureLine(fixture, club.teams)),
            ...(unpaidSoon.length > 0 ? ["", ...unpaidLines(unpaidSoon)] : []),
          ],
        ),
      );
    }
  }

  if (store.fixtures && loaded.fixtures.length > 0) {
    for (const change of fixtureChanges(store.fixtures, loaded.fixtures)) {
      for (const club of clubsForSides(clubs, change.fixture.home, change.fixture.away, change.fixture.ageGroup, change.fixture.date)) {
        tally(
          await emailClub(
            store,
            club,
            `change\n${club.id}\n${fixtureSlot(change.fixture)}\n${change.fixture.kickOff}\n${change.fixture.venue ?? ""}`,
            `Fixture change: ${club.name}`,
            "Fixture change",
            [
              `${club.name}, a fixture has changed.`,
              "",
              fixtureLine(change.fixture, club.teams),
              `Previously: ${[change.before.date, change.before.kickOff, change.before.venue].filter(Boolean).join(" · ")}`,
            ],
          ),
        );
      }
    }
  }

  for (const club of clubs) {
    const unpaid = unpaidBills(club, loaded.fixtures, paid);
    for (const bill of unpaid) {
      const ymd = fixtureYmd(bill.date);
      if (!ymd || ymd < today) continue;
      if (ymd <= addDays(today, 7)) {
        tally(
          await emailClub(
            store,
            club,
            `payment-week\n${club.id}\n${bill.team}\n${bill.date}`,
            `Outstanding match fees: ${club.name}`,
            "Outstanding match fees",
            [
              `${club.name}, this match fee is still unpaid.`,
              "",
              `${bill.team} · ${bill.date} · ${site.matchFee}`,
              "One payment covers every game that team plays on that date.",
            ],
          ),
        );
      }
      if (ymd === addDays(today, 2)) {
        tally(
          await emailClub(
            store,
            club,
            `payment-soon\n${club.id}\n${bill.team}\n${bill.date}`,
            `Match fee still unpaid: ${club.name}`,
            "Match fee still unpaid",
            [
              `${club.name}, this match fee is still unpaid and the games are in 2 days.`,
              "",
              `${bill.team} · ${bill.date} · ${site.matchFee}`,
            ],
          ),
        );
      }
    }
  }

  const resultsReady = results.length > 0;
  if (store.results && resultsReady) {
    const seen = new Set(store.results);
    const fresh = results.filter((result) => !seen.has(result.key));
    for (const result of fresh) {
      for (const club of clubsForSides(clubs, result.home, result.away, result.division, result.displayDate)) {
        tally(
          await emailClub(
            store,
            club,
            `result\n${club.id}\n${result.key}`,
            `Result published: ${club.name}`,
            "Result published",
            [`${club.name}, a result has been published.`, "", resultLine(result, club.teams)],
          ),
        );
      }
    }
  }

  if (weekday(today) === 1 && today >= weeklyRoundupStarts) {
    for (const club of clubs) {
      const upcoming = fixturesForTeams(club.teams, loaded.fixtures).filter((fixture) => {
        const ymd = fixtureYmd(fixture.date);
        return ymd !== null && ymd >= today;
      });
      const unpaid = unpaidBills(club, loaded.fixtures, paid);
      tally(
        await emailClub(
          store,
          club,
          `weekly\n${club.id}\n${today}`,
          `Weekly roundup: ${club.name}`,
          "Weekly roundup",
          [
            `${club.name}, here is your weekly roundup.`,
            "",
            ...(upcoming.length > 0
              ? ["Upcoming fixtures:", ...upcoming.map((fixture) => fixtureLine(fixture, club.teams))]
              : ["No upcoming fixtures are listed."]),
            "",
            ...(unpaid.length > 0 ? unpaidLines(unpaid) : ["No outstanding match fees."]),
          ],
        ),
      );
    }
  }

  if (loaded.fixtures.length > 0) store.fixtures = loaded.fixtures.map(snapshotOf);
  if (resultsReady) store.results = results.map((result) => result.key);
  if (!(await writeStore(store))) return { ok: false as const, reason: "store" as const, ...counts };
  return { ok: counts.failed === 0, today, ...counts };
}
