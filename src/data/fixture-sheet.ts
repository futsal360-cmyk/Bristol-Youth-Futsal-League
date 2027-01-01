import { connection } from "next/server";
import { ageGroups, currentTeamName, divisionLabel, leagueTables, manorFarmTeamForDivision, sameLeagueTeam, teamDivision, type AgeGroup, type Fixture } from "@/data/demo";

const sheetCsvUrl =
  "https://docs.google.com/spreadsheets/d/1kCEzsXU43tMnNXOcr-ooLEoPzBV2ouRk054nkPWVH_A/export?format=csv&gid=363230717";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const divisionNames: Record<string, AgeGroup> = {
  u10: "U10s",
  u10s: "U10s",
  "u9/10": "U9/10s",
  "u9/10s": "U9/10s",
  u9: "U9/10s",
  u9s: "U9/10s",
  u11: "U11 Gold",
  "u11 gold": "U11 Gold",
  "u11 a": "U11 Gold",
  u11a: "U11 Gold",
  "11 a": "U11 Gold",
  "11a": "U11 Gold",
  "u11 b": "U10s",
  "u12/13s gold": "U12/13s Gold",
  "u12/13 gold": "U12/13s Gold",
  u13: "U12/13s Gold",
  "u13s": "U12/13s Gold",
  "u13 a": "U12/13s Gold",
  "u13 gold": "U12/13s Gold",
  "u12/13s silver": "U12/13s Silver",
  "u12/13 silver": "U12/13s Silver",
  "u13 b": "U12/13s Silver",
  "u13 silver": "U12/13s Silver",
  "u12/13s bronze": "U12/13s Bronze",
  "u12/13 bronze": "U12/13s Bronze",
  "u13 c": "U12/13s Bronze",
  "u13 bronze": "U12/13s Bronze",
  u15: "U15.16s",
  "u15.16s": "U15.16s",
  "u15/16s": "U15.16s",
};

// Friday 18 December 2026. The sheet builds a night from three teams, so this playoff list is written out match by match.
const playoffFixtures: Fixture[] = [
  { date: "18 Dec 2026", kickOff: "18:00", venue: "Winterbourne Sports Village", ageGroup: "U12/13s Gold", home: "Valley Futsal", away: "Bristol Futsal", round: "Semi-final" },
  { date: "18 Dec 2026", kickOff: "18:15", venue: "Winterbourne Sports Village", ageGroup: "U12/13s Gold", home: "Futsal 360", away: "Futsal Foxes", round: "Semi-final" },
  { date: "18 Dec 2026", kickOff: "18:30", venue: "Winterbourne Sports Village", ageGroup: "U12/13s Gold", home: "Bristol Futsal", away: "Futsal Foxes", round: "Semi-final" },
  { date: "18 Dec 2026", kickOff: "18:45", venue: "Winterbourne Sports Village", ageGroup: "U12/13s Gold", home: "Futsal 360", away: "Valley Futsal", round: "Semi-final" },
  { date: "18 Dec 2026", kickOff: "19:05", venue: "Winterbourne Sports Village", ageGroup: "U12/13s Gold", home: "1st Place", away: "Second Place", round: "Final" },
];

// Friday 29 January 2027. The U13s night at Lyde Green is replaced with these U12s games.
const january29ReplacementDivision: AgeGroup = "U12/13s Bronze";
const january29ReplacementFixtures: Fixture[] = [
  { date: "29 Jan 2027", kickOff: "19:30", venue: "Lyde Green Community School", ageGroup: january29ReplacementDivision, home: "Bristol Futsal U12", away: "Bromley Heath u12" },
  { date: "29 Jan 2027", kickOff: "19:57", venue: "Lyde Green Community School", ageGroup: january29ReplacementDivision, home: "Futsal 360 u12", away: "Bromley Heath u12" },
  { date: "29 Jan 2027", kickOff: "20:24", venue: "Lyde Green Community School", ageGroup: january29ReplacementDivision, home: "Futsal 360 u12", away: "Bristol Futsal U12" },
];

export async function loadUpcomingFixtures(): Promise<{ fixtures: Fixture[]; loaded: boolean }> {
  await connection();
  try {
    const response = await fetch(sheetCsvUrl, { cache: "no-store" });
    if (!response.ok) return { fixtures: [], loaded: false };
    const text = await response.text();
    if (!text.toLowerCase().includes("team 1")) return { fixtures: [], loaded: false };
    const playoffs = playoffsStillListed() ? playoffFixtures : [];
    return {
      fixtures: withJanuary29Replacements([...fixturesFromSheet(text), ...playoffs])
        .map(withCancellation)
        .filter((fixture) => !fixture.cancelled)
        .sort(byKickOff),
      loaded: true,
    };
  } catch {
    return { fixtures: [], loaded: false };
  }
}

function playoffsStillListed(now = new Date()) {
  const today = londonToday(now);
  const friday = new Date(2026, 11, 18);
  return today.getTime() <= friday.getTime();
}

function byKickOff(left: Fixture, right: Fixture) {
  const leftDay = fixtureDay(left.date)?.getTime() ?? 0;
  const rightDay = fixtureDay(right.date)?.getTime() ?? 0;
  return leftDay - rightDay || left.kickOff.localeCompare(right.kickOff) || left.home.localeCompare(right.home);
}

export function fixturesFromSheet(text: string): Fixture[] {
  const rows = parseCsv(text);
  const headerAt = rows.findIndex(
    (row) => row.some((cell) => cell.trim().toLowerCase() === "date") && row.some((cell) => cell.trim().toLowerCase().startsWith("team 1")),
  );
  if (headerAt < 0) return [];
  const header = rows[headerAt].map((cell) => cell.trim().toLowerCase());
  const column = (name: string) => header.findIndex((cell) => cell.includes(name));
  const dateCol = column("date");
  const venueCol = column("venue");
  const divisionCol = column("division");
  const kickOffCol = header.findIndex((cell) => cell.includes("kick"));
  const durationCol = header.findIndex((cell) => cell.includes("duration"));
  const breakCol = header.findIndex((cell) => cell.includes("break"));
  const teamCols = [1, 2, 3].map((number) => header.findIndex((cell) => cell.startsWith(`team ${number}`)));
  const occurrenceCol = header.findIndex((cell) => cell.includes("occur"));
  if (dateCol < 0 || kickOffCol < 0 || teamCols.some((index) => index < 0)) return [];

  const fixtures: Fixture[] = [];
  let currentDate = "";
  for (const row of rows.slice(headerAt + 1)) {
    const cellDate = row[dateCol]?.trim() ?? "";
    if (cellDate) currentDate = parseDate(cellDate);
    const teams = teamCols.map((index) => row[index]?.trim() ?? "").filter(Boolean);
    const kickOff = clock(row[kickOffCol] ?? "");
    if (!currentDate || teams.length < 3 || !kickOff) continue;
    const sheetDivision = parseDivision(row[divisionCol] ?? "");
    const named = teams.map((team) => resolveTeam(team, sheetDivision));
    const homeDivision = teamDivision(named[0]);
    const sharedDivision = named.every((team) => teamDivision(team) === homeDivision) ? homeDivision : undefined;
    const ageGroup = sharedDivision ?? sheetDivision;
    if (!ageGroup) continue;
    const duration = positive(row[durationCol] ?? "", 24);
    const changeover = breakCol < 0 ? 0 : positive(row[breakCol] ?? "", 0);
    const occurrence = Math.min(positive(row[occurrenceCol] ?? "", 1), 6);
    const pairings: [string, string][] = [
      [named[0], named[1]],
      [named[1], named[2]],
      [named[0], named[2]],
    ];
    const venue = parseVenue(row[venueCol] ?? "");
    for (let round = 0; round < occurrence; round += 1) {
      pairings.forEach(([home, away], index) => {
        fixtures.push({
          date: currentDate,
          kickOff: addMinutes(kickOff, (round * pairings.length + index) * (duration + changeover)),
          venue,
          ageGroup,
          home,
          away,
        });
      });
    }
  }
  return fixtures;
}

export function resolveTeam(raw: string, division: AgeGroup | null) {
  // Tidenham have left the league. Their remaining fixtures are filled by Futsal 360 u11 for now.
  if (/\btidenham\b/i.test(raw)) return "Futsal 360 u11";
  const manor = manorFarmTeamForDivision(raw, division);
  if (manor) return manor;
  const cleaned = currentTeamName(raw.trim().replace(/\s+/g, " "));
  const inDivision = division ? leagueTables[division].map((row) => row.team) : [];
  const matched = matchName(cleaned, inDivision) ?? matchName(cleaned, ageGroups.flatMap((group) => leagueTables[group].map((row) => row.team)));
  return currentTeamName(matched ?? cleaned);
}

function matchName(query: string, teams: string[]) {
  const wanted = query.toLowerCase();
  return matchSpelling(wanted, teams) ?? matchSpelling(wanted.replace(/\bf360\b/g, "futsal 360"), teams) ?? matchSpelling(wanted.replace(/\bfutsal\s*360\b/g, "f360"), teams);
}

function matchSpelling(wanted: string, teams: string[]) {
  const exact = teams.filter((team) => team.toLowerCase() === wanted);
  if (exact.length === 1) return exact[0];
  if (exact.length > 1) return undefined;
  const stem = wanted.endsWith("s") ? wanted.slice(0, -1) : `${wanted}s`;
  const stemmed = teams.filter((team) => team.toLowerCase() === stem);
  if (stemmed.length === 1) return stemmed[0];
  const prefixed = teams.filter((team) => {
    const name = team.toLowerCase();
    return name === wanted || name.startsWith(`${wanted} `);
  });
  if (prefixed.length === 1) return prefixed[0];
  return undefined;
}

export function fixtureRecordKey(fixture: Pick<Fixture, "date" | "kickOff" | "home" | "away">) {
  return `fixture|${fixture.date}|${fixture.kickOff}|${fixture.home}|${fixture.away}`;
}

function withJanuary29Replacements(fixtures: Fixture[]): Fixture[] {
  const listed = fixtures.some((fixture) => isJanuary29Replacement(fixture));
  return listed ? fixtures : [...fixtures, ...january29ReplacementFixtures];
}

function isJanuary29Replacement(fixture: Fixture) {
  return (
    fixture.date === "29 Jan 2027" &&
    january29ReplacementFixtures.some(
      (replacement) => sameFixtureTeam(fixture.home, replacement.home) && sameFixtureTeam(fixture.away, replacement.away),
    )
  );
}

function sameFixtureTeam(left: string, right: string) {
  if (sameLeagueTeam(left, right)) return true;
  const a = currentTeamName(left).toLowerCase();
  const b = currentTeamName(right).toLowerCase();
  return a === `${b}s` || b === `${a}s`;
}

function isU12Or13s(ageGroup: AgeGroup) {
  return ageGroup === "U12/13s Gold" || ageGroup === "U12/13s Silver" || ageGroup === "U12/13s Bronze";
}

// U10s at Met Academy on 8 January 2027 are cancelled. The U15s games that night stay on.
// U13s at Lyde Green on 29 January 2027 are cancelled. The U9/10s games that night stay on.
function withCancellation(fixture: Fixture): Fixture {
  if (fixture.date === "8 Jan 2027" && fixture.ageGroup === "U10s" && fixture.venue === "Met Academy School") {
    return { ...fixture, cancelled: true };
  }
  if (
    fixture.date === "29 Jan 2027" &&
    fixture.venue === "Lyde Green Community School" &&
    isU12Or13s(fixture.ageGroup) &&
    !isJanuary29Replacement(fixture)
  ) {
    return { ...fixture, cancelled: true };
  }
  return fixture;
}

export function parseDivision(raw: string): AgeGroup | null {
  const key = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (!key) return null;
  if (divisionNames[key]) return divisionNames[key];
  return ageGroups.find((group) => group.toLowerCase() === key || divisionLabel(group).toLowerCase() === key) ?? null;
}

function parseVenue(raw: string) {
  const key = raw.trim().toLowerCase();
  if (!key) return "";
  if (key === "met" || key.startsWith("met academy")) return "Met Academy School";
  if (key.startsWith("lyde")) return "Lyde Green Community School";
  if (key.startsWith("winterbourne")) return "Winterbourne Sports Village";
  return raw.trim().replace(/\s+/g, " ");
}

export function fixtureScheduleWindow(displayDate: string, now = new Date()): "soon" | "later" | "past" {
  const day = fixtureDay(displayDate);
  if (!day) return "later";
  const start = londonToday(now);
  if (day < start) return "past";
  const end = new Date(start.getFullYear(), start.getMonth() + 1, start.getDate());
  return day <= end ? "soon" : "later";
}

// The homepage shows the next month. If that window is empty, the next date stays visible.
export function homepageFixtureVisibility(dates: string[], now = new Date()): Array<"show" | "more" | "hide"> {
  const ranked = dates.map((date) => ({ window: fixtureScheduleWindow(date, now), day: fixtureDay(date) }));
  const hasSoon = ranked.some((item) => item.window === "soon");
  const nextDay = hasSoon
    ? null
    : ranked.reduce<number | null>((earliest, item) => {
        if (item.window !== "later" || !item.day) return earliest;
        const time = item.day.getTime();
        return earliest === null || time < earliest ? time : earliest;
      }, null);
  return ranked.map((item) => {
    if (item.window === "past") return "hide";
    if (item.window === "soon") return "show";
    if (nextDay !== null && item.day?.getTime() === nextDay) return "show";
    return "more";
  });
}

function fixtureDay(displayDate: string) {
  const match = displayDate.trim().match(/^(\d{1,2}) ([A-Za-z]{3,}) (\d{4})$/);
  if (!match) return null;
  const month = months.findIndex((name) => match[2].toLowerCase().startsWith(name.toLowerCase()));
  if (month < 0) return null;
  return new Date(Number(match[3]), month, Number(match[1]));
}

function londonToday(now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    day: "numeric",
    month: "numeric",
    year: "numeric",
  }).formatToParts(now);
  const value = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);
  return new Date(value("year"), value("month") - 1, value("day"));
}

function parseDate(raw: string) {
  const text = raw.trim();
  const named = text.match(/^(\d{1,2})\s+([A-Za-z]+)\s*(\d{4})?$/);
  if (named) {
    const month = months.findIndex((name) => named[2].toLowerCase().startsWith(name.toLowerCase()));
    if (month >= 0) return `${Number(named[1])} ${months[month]} ${named[3] ? Number(named[3]) : 2027}`;
  }
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return `${Number(iso[3])} ${months[Number(iso[2]) - 1]} ${iso[1]}`;
  const dmy = text.match(/^(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?$/);
  if (dmy) {
    const month = Number(dmy[2]);
    let year = dmy[3] ? Number(dmy[3]) : 2027;
    if (year < 100) year += 2000;
    if (month >= 1 && month <= 12) return `${Number(dmy[1])} ${months[month - 1]} ${year}`;
  }
  return text;
}

function clock(raw: string) {
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return "";
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

function positive(raw: string, fallback: number) {
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function addMinutes(kickOff: string, minutes: number) {
  const [hour, minute] = kickOff.split(":").map(Number);
  const total = hour * 60 + minute + minutes;
  return `${String(Math.floor(total / 60) % 24).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else quoted = false;
      } else cell += char;
      continue;
    }
    if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") cell += char;
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}
