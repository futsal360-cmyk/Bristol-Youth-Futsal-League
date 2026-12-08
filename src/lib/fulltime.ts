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

async function readTeamPage() {
  const response = await fetch(`https://r.jina.ai/${teamPage}`, {
    headers: {
      Accept: "text/plain",
      "User-Agent": "bristol-youth-futsal-league",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) return null;
  const markdown = await response.text();
  if (!markdown.includes("Appearances") || !markdown.includes("Player Name")) return null;
  const records = parseFullTimeSquad(markdown);
  return records.length > 0 ? records : null;
}

export const loadFullTimeSquad = cache(async (): Promise<FullTimeSquad | null> => {
  try {
    const records = await readTeamPage();
    if (!records) return null;
    return {
      records,
      byKey: new Map(records.map((record) => [faKey(record.name), record])),
    };
  } catch {
    return null;
  }
});

export function fullTimeRecord(squad: FullTimeSquad | null, playerName: string) {
  if (!squad) return null;
  return squad.byKey.get(squadKey(playerName)) ?? null;
}
