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
  "manor farm u10": { shirt: red, trim: white, pattern: "cuffs" },
  "bristol manor farm u10": { shirt: red, trim: white, pattern: "cuffs" },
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
  "tidenham u11/12s": { shirt: gold },
  "tidenham u12": { shirt: gold },
  "bristol futsal u12": { shirt: black, trim: gold, pattern: "cuffs" },
  "bristol manor farm u12": { shirt: black, trim: white, pattern: "cuffs" },
  "bristol futsal u12s": { shirt: black, trim: gold, pattern: "cuffs" },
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
  "valley futsal u12": { shirt: black, trim: yellow, pattern: "cuffs" },
  "valley futsal u13": { shirt: black, trim: yellow, pattern: "cuffs" },
};

function kitKey(team: string) {
  return team.trim().toLowerCase().replace(/\s+/g, " ");
}

export function teamKit(team: string): TeamKit | null {
  return kits[kitKey(team)] ?? null;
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

export function kitAccent(team: string) {
  const kit = teamKit(team);
  if (!kit) return null;
  const shirt = brightness(kit.shirt);
  if (kit.trim && (shirt < 55 || shirt > 190)) return kit.trim;
  return kit.shirt;
}

export function sharedKitAccent(teams: string[]) {
  if (teams.length === 0 || teams.length > 8) return null;
  const colors = new Set(teams.map(kitAccent).filter((color): color is string => Boolean(color)));
  return colors.size === 1 ? [...colors][0] : null;
}

export function kitArtwork(team: string, fallback = "#0b1016") {
  const kit = teamKit(team);
  if (!kit) {
    const hex = fallback.replace("#", "").toLowerCase();
    if (hex === "1a1a1a" || hex === "0b1016") return `/kits/solid-${hex}.png`;
    return "/kits/solid-0b1016.png";
  }
  if (kitKey(team).startsWith("valley futsal")) return "/kits/valley-futsal.png";
  const shirt = kit.shirt.slice(1).toLowerCase();
  if (!kit.trim || !kit.pattern) return `/kits/solid-${shirt}.png`;
  return `/kits/${kit.pattern}-${shirt}-${kit.trim.slice(1).toLowerCase()}.png`;
}
