export function veoMatchUrl(value: unknown) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.hostname !== "app.veo.co") return null;
    const slug = url.pathname.split("/").filter(Boolean);
    if (slug[0] !== "matches" || !slug[1]) return null;
    return `https://app.veo.co/matches/${slug[1]}/`;
  } catch {
    return null;
  }
}

const matchVideos: Record<string, string> = {
  "45782333": "https://app.veo.co/matches/20261204-match-4-dec-2026-ve6eb99c/",
  "u10-playoff-final-20261204": "https://app.veo.co/matches/20261204-match-4-dec-2026-v3a93d01/",
  "u15-playoff-final-20261211": "https://app.veo.co/matches/20261211-match-11-dec-2026-v5aed3d2/",
};

export function veoMatchPages() {
  return [...new Set(Object.values(matchVideos))];
}

export function veoUrlFor(id: string) {
  const url = matchVideos[id];
  return url?.startsWith("https://") ? url : null;
}

export function veoUrlsForMember(member: boolean) {
  if (!member) return {} as Record<string, string>;
  return { ...matchVideos };
}
