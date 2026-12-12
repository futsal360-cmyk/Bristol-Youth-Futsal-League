import { inflateRawSync } from "node:zlib";
import { sideFromLeague, type SeniorSide } from "@/data/senior-teams";

export type WorkbookMatch = {
  name: string;
  side?: SeniorSide;
  date: string;
  opponent?: string;
  order?: number;
  time: number;
  positive: number;
  negative: number;
  positivePasses?: number;
  negativePasses?: number;
  positiveDribbles?: number;
  negativeDribbles?: number;
  positiveReceiving?: number;
  positiveInvolvement?: number;
  negativeTackles?: number;
};

type StatLine = {
  positivePasses: number;
  negativePasses: number;
  positiveDribbles: number;
  negativeDribbles: number;
  positiveReceiving: number;
  positiveInvolvement: number;
  negativeRuns: number;
  negativeTackles: number;
};

type SheetGame = {
  index: number;
  title: string;
  side: SeniorSide | null;
  opponent: string;
  players: Map<string, StatLine>;
  roster: Set<string>;
};

const statKeys = {
  pp: "positivePasses",
  np: "negativePasses",
  pd: "positiveDribbles",
  nd: "negativeDribbles",
  pr: "positiveReceiving",
  pi: "positiveInvolvement",
  nr: "negativeRuns",
  nt: "negativeTackles",
} as const;

// Tabs further to the right were added later. That order is the match order,
// including games that are not on the csv output tab yet.
export function recentMatchesFromWorkbook(
  xlsx: Buffer,
  matches: readonly WorkbookMatch[],
  nameOf: (raw: string) => string | null,
): WorkbookMatch[] {
  const sheets = gameSheets(xlsx, nameOf);
  if (sheets.length === 0) return matches.map((match) => ({ ...match }));
  const groups = new Map<string, WorkbookMatch[]>();
  for (const match of matches) {
    const key = `${match.side ?? ""}\u0000${match.date}\u0000${(match.opponent ?? "").toLowerCase()}`;
    const group = groups.get(key) ?? [];
    group.push(match);
    groups.set(key, group);
  }
  const used = new Set<number>();
  const ordered = matches.map((match) => ({ ...match }));
  const ranked = [...groups.entries()]
    .map(([key, rows]) => ({ key, rows, sheet: bestSheet(rows, sheets) }))
    .filter((item): item is { key: string; rows: WorkbookMatch[]; sheet: SheetGame } => item.sheet !== null)
    .sort((left, right) => overlap(right.rows, right.sheet) - overlap(left.rows, left.sheet));
  for (const item of ranked) {
    if (used.has(item.sheet.index)) continue;
    if (overlap(item.rows, item.sheet) < 0.6) continue;
    used.add(item.sheet.index);
    for (const match of ordered) {
      const key = `${match.side ?? ""}\u0000${match.date}\u0000${(match.opponent ?? "").toLowerCase()}`;
      if (key === item.key) match.order = item.sheet.index;
    }
  }
  for (const sheet of sheets) {
    if (used.has(sheet.index) || !sheet.side) continue;
    const names = new Set([...sheet.players.keys(), ...sheet.roster]);
    for (const name of names) {
      const stats = sheet.players.get(name) ?? emptyStats();
      const positive = stats.positivePasses + stats.positiveDribbles + stats.positiveReceiving + stats.positiveInvolvement;
      const negative = stats.negativePasses + stats.negativeDribbles + stats.negativeRuns + stats.negativeTackles;
      ordered.push({
        name,
        side: sheet.side,
        date: `sheet-${sheet.index}`,
        opponent: sheet.opponent,
        order: sheet.index,
        time: 1,
        positive,
        negative,
        ...stats,
      });
    }
  }
  return ordered;
}

function bestSheet(rows: readonly WorkbookMatch[], sheets: readonly SheetGame[]) {
  let best: SheetGame | null = null;
  let score = 0;
  for (const sheet of sheets) {
    const next = overlap(rows, sheet);
    if (next > score) {
      score = next;
      best = sheet;
    }
  }
  return score > 0 ? best : null;
}

function overlap(rows: readonly WorkbookMatch[], sheet: SheetGame) {
  const names = new Set(rows.map((row) => row.name));
  if (names.size === 0 || sheet.players.size === 0) return 0;
  let shared = 0;
  for (const name of names) if (sheet.players.has(name)) shared += 1;
  return shared / Math.max(names.size, sheet.players.size);
}

function gameSheets(xlsx: Buffer, nameOf: (raw: string) => string | null) {
  const files = unzip(xlsx);
  const workbook = files.get("xl/workbook.xml");
  const rels = files.get("xl/_rels/workbook.xml.rels");
  const strings = files.get("xl/sharedStrings.xml");
  if (!workbook || !rels) return [];
  const shared = strings ? sharedStrings(strings.toString("utf8")) : [];
  const targets = new Map<string, string>();
  for (const tag of rels.toString("utf8").matchAll(/<Relationship\b([^>]*)\/?>/g)) {
    const id = attr(tag[1], "Id");
    const target = attr(tag[1], "Target");
    if (id && target) targets.set(id, target.replace(/^\//, ""));
  }
  const sheets: SheetGame[] = [];
  let index = 0;
  for (const tag of workbook.toString("utf8").matchAll(/<sheet\b([^>]*)\/?>/g)) {
    const title = decodeXml(attr(tag[1], "name") ?? "");
    const id = attr(tag[1], "r:id");
    const target = id ? targets.get(id) : undefined;
    const path = target ? (target.startsWith("xl/") ? target : `xl/${target}`) : "";
    const file = path ? files.get(path) : undefined;
    index += 1;
    if (!file || /csv output|^sheet\d+$/i.test(title)) continue;
    const { players, roster } = playersOnSheet(file.toString("utf8"), shared, nameOf);
    if (players.size === 0 && roster.size === 0) continue;
    sheets.push({ index, title, side: sideFromTitle(title), opponent: opponentFromTitle(title), players, roster });
  }
  return sheets;
}

function sideFromTitle(title: string): SeniorSide | null {
  const name = title.trim().toLowerCase();
  if (name.startsWith("seniors")) return "Seniors";
  if (name.startsWith("reserves")) return "Reserves";
  if (name.startsWith("development")) return "Development";
  return sideFromLeague(name);
}

function opponentFromTitle(title: string) {
  return title.replace(/^(futsal\s+360|360|seniors|reserves|development)\s+vs\s+/i, "").trim() || title.trim();
}

function playersOnSheet(xml: string, shared: readonly string[], nameOf: (raw: string) => string | null) {
  const rows = new Map<number, { player?: string; score?: number; category?: string }>();
  for (const tag of xml.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
    const ref = attr(tag[1], "r") ?? "";
    const rowNumber = Number(ref.replace(/^[A-Z]+/i, ""));
    const column = ref.replace(/[0-9]/g, "").toUpperCase();
    if (!rowNumber || !column) continue;
    const kind = attr(tag[1], "t");
    const raw = tag[2]?.match(/<v>([\s\S]*?)<\/v>/)?.[1];
    if (raw === undefined) continue;
    const text = kind === "s" ? (shared[Number(raw)] ?? "") : decodeXml(raw);
    const row = rows.get(rowNumber) ?? {};
    if (column === "A") row.player = text;
    if (column === "B") row.score = Number(text);
    if (column === "C") row.category = text.trim().toLowerCase();
    rows.set(rowNumber, row);
  }
  const players = new Map<string, StatLine>();
  const roster = new Set<string>();
  for (const row of rows.values()) {
    const name = row.player ? nameOf(row.player) : null;
    if (!name) continue;
    roster.add(name);
    const key = statKeys[row.category as keyof typeof statKeys];
    if (!key || !Number.isFinite(row.score)) continue;
    const current = players.get(name) ?? emptyStats();
    current[key] += row.score ?? 0;
    players.set(name, current);
  }
  return { players, roster };
}

function emptyStats(): StatLine {
  return {
    positivePasses: 0,
    negativePasses: 0,
    positiveDribbles: 0,
    negativeDribbles: 0,
    positiveReceiving: 0,
    positiveInvolvement: 0,
    negativeRuns: 0,
    negativeTackles: 0,
  };
}

function sharedStrings(xml: string) {
  const values: string[] = [];
  for (const item of xml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)) {
    values.push([...item[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((part) => decodeXml(part[1])).join(""));
  }
  return values;
}

function attr(source: string, name: string) {
  return new RegExp(`${name.replace(":", "\\:")}="([^"]*)"`).exec(source)?.[1];
}

function decodeXml(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function unzip(buffer: Buffer) {
  const files = new Map<string, Buffer>();
  let eocd = -1;
  const start = Math.max(0, buffer.length - 22 - 0xffff);
  for (let index = buffer.length - 22; index >= start; index -= 1) {
    if (buffer.readUInt32LE(index) === 0x06054b50) {
      eocd = index;
      break;
    }
  }
  if (eocd < 0) return files;
  const count = buffer.readUInt16LE(eocd + 10);
  let pointer = buffer.readUInt32LE(eocd + 16);
  for (let index = 0; index < count; index += 1) {
    if (buffer.readUInt32LE(pointer) !== 0x02014b50) break;
    const method = buffer.readUInt16LE(pointer + 10);
    const size = buffer.readUInt32LE(pointer + 20);
    const nameLength = buffer.readUInt16LE(pointer + 28);
    const extraLength = buffer.readUInt16LE(pointer + 30);
    const commentLength = buffer.readUInt16LE(pointer + 32);
    const local = buffer.readUInt32LE(pointer + 42);
    const name = buffer.toString("utf8", pointer + 46, pointer + 46 + nameLength);
    pointer += 46 + nameLength + extraLength + commentLength;
    const localName = buffer.readUInt16LE(local + 26);
    const localExtra = buffer.readUInt16LE(local + 28);
    const dataStart = local + 30 + localName + localExtra;
    const compressed = buffer.subarray(dataStart, dataStart + size);
    files.set(name, method === 0 ? Buffer.from(compressed) : inflateRawSync(compressed));
  }
  return files;
}
