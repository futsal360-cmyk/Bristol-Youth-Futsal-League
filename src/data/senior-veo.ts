import { veoMatchUrl } from "@/data/match-videos";

export const seniorVeoPages = ["https://app.veo.co/matches/20261122-match-22-nov-2026-vd19b180/"];

export type SeniorFullGame = {
  title: string;
  pageUrl: string;
  videoUrl: string;
  thumbnailUrl: string | null;
};

function veoMedia(value: unknown) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    const host = url.hostname;
    if (url.protocol !== "https:" || !(host.endsWith(".veocdn.com") || host.startsWith("veo-content"))) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export async function loadSeniorFullGames(): Promise<SeniorFullGame[]> {
  const games: SeniorFullGame[] = [];
  for (const pageUrl of seniorVeoPages) {
    const canonical = veoMatchUrl(pageUrl);
    if (!canonical) continue;
    const slug = new URL(canonical).pathname.split("/").filter(Boolean).at(-1);
    if (!slug) continue;
    try {
      const [matchResponse, videoResponse] = await Promise.all([
        fetch(`https://app.veo.co/api/app/matches/${slug}/`, { headers: { Accept: "application/json" }, cache: "no-store" }),
        fetch(`https://app.veo.co/api/app/matches/${slug}/videos/`, { headers: { Accept: "application/json" }, cache: "no-store" }),
      ]);
      if (!matchResponse.ok || !videoResponse.ok) continue;
      const match = (await matchResponse.json()) as { title?: unknown; privacy?: unknown; thumbnail?: unknown };
      const videos = (await videoResponse.json()) as { mime_type?: string; url?: string; height?: number; render_type?: string }[];
      if (match.privacy !== "public" || !Array.isArray(videos)) continue;
      const videoUrl = [...videos]
        .filter((entry) => entry.mime_type === "video/mp4" && entry.render_type !== "panorama")
        .sort((a, b) => (b.height ?? 0) - (a.height ?? 0))
        .map((entry) => veoMedia(entry.url))
        .find((url): url is string => Boolean(url));
      const title = typeof match.title === "string" ? match.title.trim() : "";
      if (!videoUrl || !title) continue;
      games.push({
        title: title.replace(/^Development\b/, "F360 Development"),
        pageUrl: canonical,
        videoUrl,
        thumbnailUrl: veoMedia(match.thumbnail),
      });
    } catch {
      continue;
    }
  }
  return games;
}
