import { cache } from "react";

const teamPage = "https://fulltime.thefa.com/displayTeam.html?divisionseason=610703137&teamID=438296552";

export type FullTimeRecord = {
  name: string;
  appearances: number;
  goals: number;
  assists: number;
  starts: number;
  substitute: number;
  yellow: number;
  red: number;
  penalties: number;
  captain: number;
  playerOfMatch: number;
  sourceUrl: string;
};

export type FullTimeSquad = {
  records: FullTimeRecord[];
  byKey: Map<string, FullTimeRecord>;
};

const nameAliases: Record<string, string> = {
  henriquezangiacomi: "henriqueandrade",
  thiagocataldi: "tiagocataldi",
  liamodonghue: "liamodonoghue",
};

function letters(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
}

function faKey(displayName: string) {
  const [last, first] = displayName.split(",").map((part) => part.trim());
  if (!first || !last) return letters(displayName);
  return letters(`${first}${last}`);
}

export function squadKey(name: string) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0] ?? "";
  const last = parts.slice(1).join("");
  const key = letters(`${first}${last}`);
  return nameAliases[key] ?? key;
}

function count(value: string | undefined) {
  const parsed = Number(value?.trim());
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : 0;
}

export function parseFullTimeSquad(markdown: string): FullTimeRecord[] {
  const records: FullTimeRecord[] = [];
  for (const line of markdown.split("\n")) {
    const match = line.match(/^\|\s*\d+\s*\|\s*\[([^\]]+)\]\((https:\/\/fulltime\.thefa\.com\/[^)]+)\)\s*\|(.*)\|\s*$/);
    if (!match) continue;
    const cells = match[3].split("|").map((cell) => cell.trim());
    if (cells.length < 13) continue;
    records.push({
      name: match[1],
      appearances: count(cells[0]),
      goals: count(cells[2]),
      penalties: count(cells[3]),
      assists: count(cells[4]),
      yellow: count(cells[5]),
      red: count(cells[6]) + count(cells[7]),
      starts: count(cells[8]),
      substitute: count(cells[9]),
      captain: count(cells[12]),
      playerOfMatch: count(cells[13]),
      sourceUrl: match[2],
    });
  }
  return records;
}

function plain(html: string) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseFullTimeHtml(html: string): FullTimeRecord[] {
  if (!html.includes("Appearances") || !html.includes("Player Name")) return [];
  const records: FullTimeRecord[] = [];
  for (const row of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const link = row[1].match(/href="([^"]*statsForPlayer\.html\?personID=\d+)"[^>]*>([\s\S]*?)<\/a>/i);
    if (!link) continue;
    const name = plain(link[2]);
    if (!name.includes(",")) continue;
    const cells = [...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((cell) => plain(cell[1]));
    if (cells.length < 14) continue;
    const href = link[1].startsWith("http") ? link[1] : `https://fulltime.thefa.com${link[1]}`;
    records.push({
      name,
      appearances: count(cells[0]),
      goals: count(cells[2]),
      penalties: count(cells[3]),
      assists: count(cells[4]),
      yellow: count(cells[5]),
      red: count(cells[6]) + count(cells[7]),
      starts: count(cells[8]),
      substitute: count(cells[9]),
      captain: count(cells[12]),
      playerOfMatch: count(cells[13]),
      sourceUrl: href,
    });
  }
  return records;
}

// Full Time blocks a server fetch. These are the Futsal 360 Bristol Seniors
// season totals from that page, used when the live table cannot be read.
const savedSquad: FullTimeRecord[] = [
  record("Andrade, Henrique", "201886426", 5, 2, 0, 0, 1, 0, 1, 4, 5, 0),
  record("Ball, Alfie", "680931096", 6, 0, 0, 0, 0, 0, 6, 0, 0, 0),
  record("Browne, Cosmo", "760918917", 3, 4, 0, 0, 0, 0, 0, 3, 0, 0),
  record("Cataldi, Tiago", "729525933", 4, 3, 0, 0, 0, 0, 0, 4, 0, 0),
  record("Danhawoor, Kylesh", "913830549", 1, 0, 0, 0, 0, 0, 0, 1, 0, 0),
  record("Malcolm, Sam", "982709864", 5, 11, 0, 0, 0, 0, 5, 0, 1, 0),
  record("Mazele, William", "262684835", 5, 1, 0, 0, 0, 0, 0, 5, 0, 0),
  record("Michael, Paul", "811514243", 4, 0, 0, 0, 0, 0, 0, 4, 0, 0),
  record("Money, Luke", "102707373", 6, 6, 0, 0, 0, 0, 6, 0, 0, 0),
  record("Peirau, Llorenç", "483753397", 4, 3, 0, 0, 1, 0, 0, 4, 0, 0),
  record("PHILLIPS, RUDI", "547537394", 6, 6, 0, 0, 0, 0, 6, 0, 0, 0),
  record("Poplawski, Wojciech", "729080001", 1, 1, 0, 0, 0, 0, 0, 1, 0, 0),
  record("Watt, Lewis", "281367987", 6, 2, 0, 0, 1, 0, 6, 0, 0, 0),
  record("Wood, Mckinley", "529558927", 5, 0, 0, 0, 0, 0, 0, 5, 0, 0),
];

function record(
  name: string,
  personId: string,
  appearances: number,
  goals: number,
  penalties: number,
  assists: number,
  yellow: number,
  red: number,
  starts: number,
  substitute: number,
  captain: number,
  playerOfMatch: number,
): FullTimeRecord {
  return {
    name,
    appearances,
    goals,
    penalties,
    assists,
    yellow,
    red,
    starts,
    substitute,
    captain,
    playerOfMatch,
    sourceUrl: `https://fulltime.thefa.com/statsForPlayer.html?personID=${personId}`,
  };
}

async function readText(url: string, accept: string) {
  const response = await fetch(url, {
    headers: { Accept: accept, "User-Agent": "bristol-youth-futsal-league" },
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) return null;
  return response.text();
}

async function readTeamPage() {
  const html = await readText(teamPage, "text/html");
  const fromHtml = html ? parseFullTimeHtml(html) : [];
  if (fromHtml.length > 0) return fromHtml;
  const markdown = await readText(`https://r.jina.ai/${teamPage}`, "text/plain");
  if (markdown && markdown.includes("Appearances") && markdown.includes("Player Name")) {
    const fromMarkdown = parseFullTimeSquad(markdown);
    if (fromMarkdown.length > 0) return fromMarkdown;
  }
  return savedSquad;
}

function squadFrom(records: FullTimeRecord[]): FullTimeSquad {
  return { records, byKey: new Map(records.map((record) => [faKey(record.name), record])) };
}

export const loadFullTimeSquad = cache(async (): Promise<FullTimeSquad | null> => {
  try {
    return squadFrom(await readTeamPage());
  } catch {
    return squadFrom(savedSquad);
  }
});

export function fullTimeRecord(squad: FullTimeSquad | null, playerName: string) {
  if (!squad) return null;
  return squad.byKey.get(squadKey(playerName)) ?? null;
}
