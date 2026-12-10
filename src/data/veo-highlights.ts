import { veoMatchPages, veoMatchUrl } from "@/data/match-videos";
import { seniorVeoPages } from "@/data/senior-veo";
import { loadLineups } from "@/lib/lineups";

export type HighlightClip = {
  id: string;
  kind: "Goal" | "Save";
  playerName: string;
  videoUrl: string;
  thumbnailUrl: string | null;
};

function matchSlug(pageUrl: string) {
  try {
    const url = new URL(pageUrl);
    if (url.protocol !== "https:" || url.hostname !== "app.veo.co") return "";
    return url.pathname.split("/").filter(Boolean).at(-1) ?? "";
  } catch {
    return "";
  }
}

function veoMedia(value: unknown) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    const host = url.hostname;
    const allowed = host.endsWith(".veocdn.com") || host.startsWith("veo-content");
    if (url.protocol !== "https:" || !allowed) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function kindOf(tags: unknown): "Goal" | "Save" | null {
  if (!Array.isArray(tags)) return null;
  for (const tag of tags) {
    const name = typeof tag === "object" && tag && "name" in tag ? String(tag.name) : "";
    if (name.toLowerCase() === "goal") return "Goal";
    if (name.toLowerCase() === "save") return "Save";
  }
  return null;
}

function normalName(value: string) {
  return value
    .replace(/[\u200b-\u200d\ufeff]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function editDistance(left: string, right: string) {
  const row = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let i = 1; i <= left.length; i += 1) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= right.length; j += 1) {
      const current = row[j];
      row[j] = left[i - 1] === right[j - 1] ? previous : Math.min(previous, row[j], row[j - 1]) + 1;
      previous = current;
    }
  }
  return row[right.length];
}

export function clipsForPlayer(clips: HighlightClip[], fullName: string, aliases: string[] = []) {
  const wanted = normalName(fullName);
  const names = [wanted, ...aliases.map(normalName)].filter(Boolean);
  const exact = clips.filter((clip) => names.includes(normalName(clip.playerName)));
  if (exact.length > 0 || !wanted.includes(" ")) return exact;
  const wantedParts = wanted.split(" ");
  const surname = wantedParts.at(-1);
  const first = wantedParts[0];
  if (!surname || !first) return [];
  return clips.filter((clip) => {
    const parts = normalName(clip.playerName).split(" ");
    const clipFirst = parts[0];
    return parts.at(-1) === surname && parts.length === wantedParts.length && clipFirst && editDistance(clipFirst, first) <= 1;
  });
}

export async function loadVeoHighlights(): Promise<HighlightClip[]> {
  const pages = new Set([...veoMatchPages(), ...seniorVeoPages]);
  const lineups = await loadLineups();
  for (const lineup of Object.values(lineups)) {
    const page = veoMatchUrl(lineup.veo);
    if (page) pages.add(page);
  }
  const clips: HighlightClip[] = [];
  for (const pageUrl of pages) {
    const slug = matchSlug(pageUrl);
    if (!slug) continue;
    let rows: unknown;
    try {
      const response = await fetch(`https://app.veo.co/api/app/matches/${slug}/highlights/`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (!response.ok) continue;
      rows = await response.json();
    } catch {
      continue;
    }
    if (!Array.isArray(rows)) continue;
    for (const row of rows) {
      if (!row || typeof row !== "object") continue;
      const item = row as {
        id?: unknown;
        privacy?: unknown;
        comment?: unknown;
        tags?: unknown;
        thumbnail?: unknown;
        videos?: { mime_type?: string; url?: string; height?: number }[];
      };
      const kind = kindOf(item.tags);
      const playerName = typeof item.comment === "string" ? item.comment.replace(/[\u200b-\u200d\ufeff]/g, "").trim() : "";
      if (item.privacy !== "public" || !kind || !playerName || typeof item.id !== "string") continue;
      const video = [...(item.videos ?? [])]
        .filter((entry) => entry.mime_type === "video/mp4")
        .sort((a, b) => (b.height ?? 0) - (a.height ?? 0))
        .map((entry) => veoMedia(entry.url))
        .find((url): url is string => Boolean(url));
      if (!video) continue;
      clips.push({
        id: item.id,
        kind,
        playerName,
        videoUrl: video,
        thumbnailUrl: veoMedia(item.thumbnail),
      });
    }
  }
  return clips;
}
