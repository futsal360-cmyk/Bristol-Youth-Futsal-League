const matchVideos: Record<string, string> = {
  "45782333": "https://app.veo.co/matches/20261204-match-4-dec-2026-ve6eb99c/",
};

export function veoUrlFor(id: string) {
  const url = matchVideos[id];
  return url?.startsWith("https://") ? url : null;
}

export function veoUrlsForMember(member: boolean) {
  if (!member) return {} as Record<string, string>;
  return { ...matchVideos };
}
