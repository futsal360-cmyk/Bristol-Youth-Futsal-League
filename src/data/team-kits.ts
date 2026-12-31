export type KitPattern = "cuffs" | "hoops" | "stripes" | "waves";

export type TeamKit = {
  shirt: string;
  trim?: string;
  pattern?: KitPattern;
  number?: string;
};

const black = "#1a1a1a";
const white = "#f7f7f7";
const gold = "#c9a227";
const goldYellow = "#e6c200";
const orange = "#f97316";
const red = "#d0122d";
const yellow = "#f2cc4f";
const blue = "#1d4f91";
const green = "#1f7a3a";
const sky = "#79c4e8";
const maroon = "#6b1d2a";

const kits: Record<string, TeamKit> = {
  "manor farm u9": { shirt: black, trim: white, pattern: "cuffs" },
  "bristol manor farm u9s": { shirt: black, trim: white, pattern: "cuffs" },
  "bristol futsal u10": { shirt: black, trim: gold, pattern: "cuffs" },
  "bristol futsal u10s": { shirt: black, trim: gold, pattern: "cuffs" },
  "manor farm girls u10": { shirt: black, trim: white, pattern: "cuffs" },
  "manor farm 10s b": { shirt: black, trim: white, pattern: "cuffs" },
  "bristol manor farm u10s": { shirt: black, trim: white, pattern: "cuffs" },
  "manor farm u10": { shirt: black, trim: white, pattern: "cuffs" },
  "bristol manor farm u10": { shirt: black, trim: white, pattern: "cuffs" },
  "manor farm u10 a": { shirt: red, trim: white, pattern: "cuffs" },
  "bristol manor farm u10 a": { shirt: red, trim: white, pattern: "cuffs" },
  "bristol manor farm u10s a": { shirt: red, trim: white, pattern: "cuffs" },
  "bristol futsal": { shirt: black, trim: gold, pattern: "cuffs" },
  "downend u10": { shirt: orange, trim: black, pattern: "cuffs" },
  "clevedon u10s": { shirt: goldYellow },
  "kings weston u11": { shirt: black, trim: white, pattern: "cuffs" },
  "clevedon u11s": { shirt: gold },
  tidenham: { shirt: gold },
  "winterborne u11": { shirt: black, trim: yellow, pattern: "cuffs" },
  "manor farm u11": { shirt: black, trim: white, pattern: "cuffs" },
  "bristol manor farm u11": { shirt: black, trim: white, pattern: "cuffs" },
  "cheltenham girls u12s": { shirt: red, trim: white, pattern: "cuffs" },
  "cheltenham girls": { shirt: red, trim: white, pattern: "cuffs" },
  "cheltenham town girls u12": { shirt: red, trim: white, pattern: "cuffs" },
  "cheltenham spa u11s girls": { shirt: red, trim: white, pattern: "stripes" },
  "cheltenham spa": { shirt: red, trim: white, pattern: "stripes" },
  "cheltenham spa girls": { shirt: red, trim: white, pattern: "stripes" },
  "cheltenham spa u11s": { shirt: red, trim: white, pattern: "stripes" },
  "f360 u10s": { shirt: red, trim: white, pattern: "stripes" },
  "f360 u10": { shirt: red, trim: white, pattern: "stripes" },
  "f360 u10s purple": { shirt: red, trim: white, pattern: "stripes" },
  "futsal 360 u10s": { shirt: red, trim: white, pattern: "stripes" },
  "futsal 360 u10": { shirt: red, trim: white, pattern: "stripes" },
  "futsal 360 u10s purple": { shirt: red, trim: white, pattern: "stripes" },
  "tidenham u11/12s": { shirt: gold },
  "tidenham u12": { shirt: gold },
  "bristol futsal u12": { shirt: black, trim: gold, pattern: "cuffs" },
  "bristol manor farm u12": { shirt: black, trim: white, pattern: "cuffs" },
  "bristol futsal u12s": { shirt: black, trim: gold, pattern: "cuffs" },
  "bradley stoke u13s": { shirt: orange, trim: black, pattern: "stripes", number: white },
  "chilcompton u13s": { shirt: yellow, trim: blue, pattern: "cuffs" },
  "bromley heath u12": { shirt: blue, trim: yellow, pattern: "cuffs" },
  "futsal foxes u13": { shirt: green, trim: white, pattern: "hoops" },
  "boco u13": { shirt: sky, trim: black, pattern: "cuffs" },
  mangotsfield: { shirt: maroon },
  "mangotsfield united u15s": { shirt: maroon },
  "longwell u15": { shirt: sky, trim: white, pattern: "stripes" },
  "longwell green u15s": { shirt: sky, trim: white, pattern: "stripes" },
  "yate u16": { shirt: white, trim: red, pattern: "waves", number: black },
  "yate futsal u16": { shirt: white, trim: red, pattern: "waves", number: black },
  "banwell u15s": { shirt: red, trim: black, pattern: "cuffs" },
  "g4a elite": { shirt: red, trim: white, pattern: "cuffs" },
  "valley futsal u12": { shirt: black, trim: yellow, pattern: "cuffs" },
  "valley futsal u13": { shirt: black, trim: yellow, pattern: "cuffs" },
};

function kitKey(team: string) {
  return team.trim().toLowerCase().replace(/\s+/g, " ");
}

export function isCheltenhamSpaGirlsTeam(team: string) {
  const key = kitKey(team);
  return (
    key === "cheltenham spa u11s girls" ||
    key === "cheltenham spa" ||
    key === "cheltenham spa girls" ||
    key === "cheltenham spa u11s" ||
    key === "f360 u10s" ||
    key === "f360 u10" ||
    key === "f360 u10s purple" ||
    key === "futsal 360 u10s" ||
    key === "futsal 360 u10" ||
    key === "futsal 360 u10s purple"
  );
}

const futsal360Kit: TeamKit = { shirt: "#4f02a1", trim: "#f3c305", pattern: "cuffs" };
const developKit: TeamKit = { shirt: black, trim: white, pattern: "cuffs" };

const colourNames: Record<string, string> = {
  [black]: "Black",
  [white]: "White",
  [gold]: "Gold",
  [goldYellow]: "Gold",
  [orange]: "Orange",
  [red]: "Red",
  [yellow]: "Yellow",
  [blue]: "Blue",
  [green]: "Green",
  [sky]: "Sky blue",
  [maroon]: "Maroon",
  "#4f02a1": "Purple",
  "#f3c305": "Gold",
};

export function kitDescription(team: string) {
  if (kitKey(team) === "g4a elite") return "Red shirt with white shoulders";
  const kit = teamKit(team);
  if (!kit) return null;
  const shirt = colourNames[kit.shirt.toLowerCase()] ?? "Club";
  const trim = kit.trim ? colourNames[kit.trim.toLowerCase()]?.toLowerCase() : null;
  const detail =
    kit.pattern === "hoops" ? "hoops" : kit.pattern === "stripes" ? "stripes" : kit.pattern === "waves" ? "waves" : kit.pattern === "cuffs" ? "cuffs" : "trim";
  if (!trim) return `${shirt} shirt`;
  return `${shirt} shirt with ${trim} ${detail}`;
}

export function teamKit(team: string): TeamKit | null {
  const key = kitKey(team);
  if (kits[key]) return kits[key];
  if (/futsal\s*360|\bf360\b/.test(key)) return futsal360Kit;
  if (/\bdevelop\b/.test(key)) return developKit;
  return null;
}

function brightness(hex: string) {
  const raw = hex.replace("#", "");
  const red = Number.parseInt(raw.slice(0, 2), 16);
  const green = Number.parseInt(raw.slice(2, 4), 16);
  const blue = Number.parseInt(raw.slice(4, 6), 16);
  return red * 0.299 + green * 0.587 + blue * 0.114;
}

export function accentInk(hex: string) {
  return brightness(hex) > 150 ? "#1a1204" : "#ffffff";
}

const colourWords: [string, string][] = [
  ["purple", "#4f02a1"],
  ["violet", "#4f02a1"],
  ["maroon", maroon],
  ["burgundy", maroon],
  ["claret", maroon],
  ["navy", blue],
  ["royal", blue],
  ["sky", sky],
  ["blue", blue],
  ["green", green],
  ["gold", gold],
  ["yellow", yellow],
  ["amber", "#e89020"],
  ["orange", orange],
  ["red", red],
  ["pink", "#e35d8c"],
  ["grey", "#8d9096"],
  ["gray", "#8d9096"],
  ["silver", "#c5c7ca"],
  ["black", black],
  ["white", white],
];

export function kitAccent(team: string) {
  const kit = teamKit(team);
  if (!kit) return null;
  return accentFromColours(kit.shirt, kit.trim);
}

function accentFromColours(shirt: string, trim?: string) {
  const tone = brightness(shirt);
  if (trim && (tone < 36 || tone > 190)) return trim;
  if (tone < 36) return white;
  return shirt;
}

export function colourFromKitText(text: string | null | undefined) {
  if (!text) return null;
  const lower = text.toLowerCase();
  const found: { index: number; hex: string }[] = [];
  for (const [word, hex] of colourWords) {
    const index = lower.search(new RegExp(`\\b${word}\\b`));
    if (index >= 0) found.push({ index, hex });
  }
  found.sort((a, b) => a.index - b.index);
  const colours: string[] = [];
  for (const hit of found) {
    if (!colours.includes(hit.hex)) colours.push(hit.hex);
  }
  if (colours.length === 0) return null;
  return accentFromColours(colours[0], colours[1]);
}

export function sharedKitAccent(teams: string[]) {
  if (teams.length === 0 || teams.length > 8) return null;
  const colors = new Set(teams.map(kitAccent).filter((color): color is string => Boolean(color)));
  return colors.size === 1 ? [...colors][0] : null;
}

export function clubPageAccent(teams: string[], kitColours?: string | null) {
  if (teams.length > 8) return null;
  return sharedKitAccent(teams) ?? colourFromKitText(kitColours);
}

export function kitArtwork(team: string, fallback = "#0b1016") {
  const kit = teamKit(team);
  if (!kit) {
    const hex = fallback.replace("#", "").toLowerCase();
    if (hex === "1a1a1a" || hex === "0b1016") return `/kits/solid-${hex}.png`;
    return "/kits/solid-0b1016.png";
  }
  if (kitKey(team).startsWith("valley futsal")) return "/kits/valley-futsal.png";
  if (kitKey(team) === "g4a elite") return "/kits/g4a-elite.png";
  const shirt = kit.shirt.slice(1).toLowerCase();
  if (!kit.trim || !kit.pattern) return `/kits/solid-${shirt}.png`;
  return `/kits/${kit.pattern}-${shirt}-${kit.trim.slice(1).toLowerCase()}.png`;
}
