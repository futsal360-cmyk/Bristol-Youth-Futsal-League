const matchVideos: Record<string, string> = {
  "45782333": "https://app.veo.co/matches/20261204-match-4-dec-2026-ve6eb99c/",
  "u10-playoff-final-20261204": "https://app.veo.co/matches/20261204-match-4-dec-2026-v3a93d01/",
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
