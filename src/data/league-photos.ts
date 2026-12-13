import { connection } from "next/server";
import { ageGroups, leagueTables, teamNamesForLookup } from "@/data/demo";
import { resolveTeam } from "@/data/fixture-sheet";

const photosFolderId = "1G8S9KeQsVnloih9tZ1WKQnjTGu8mQk2K";

const imageName = /\.(jpe?g|png|webp|gif)$/i;

export type LeaguePhoto = {
  id: string;
  name: string;
  src: string;
};

export type LeagueAlbum = {
  team: string;
  photos: LeaguePhoto[];
};

const officialTeams = ageGroups.flatMap((division) => leagueTables[division].map((row) => row.team));

// The shared album is titled "Bristol futsal u10", which matches the U9/10s side.
// These pictures are the U10s side, so this folder is assigned by id.
const folderTeamById: Record<string, string> = {
  "1bkTStunzSpktn2KXNM5Jtuip9DM9JUL7": "Bristol Futsal U10s",
};

function decodeHtml(value: string) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}

export function entriesFromFolderView(html: string) {
  const entries: { id: string; title: string; folder: boolean; image: boolean }[] = [];
  const pattern = /id="entry-([^"]+)"([\s\S]*?)<div class="flip-entry-title">([^<]*)<\/div>/g;
  for (const match of html.matchAll(pattern)) {
    const body = match[2] ?? "";
    const title = decodeHtml(match[3] ?? "").trim();
    const folder = body.includes('aria-label="Folder"');
    entries.push({
      id: match[1] ?? "",
      title,
      folder,
      image: !folder && imageName.test(title) && body.includes("flip-entry-thumb"),
    });
  }
  return entries.filter((entry) => entry.id);
}

function leagueTeam(folderName: string) {
  const resolved = resolveTeam(folderName, null);
  return officialTeams.find((team) => team.toLowerCase() === resolved.toLowerCase()) ?? null;
}

function photoSrc(id: string) {
  return `https://lh3.googleusercontent.com/d/${id}=w1200`;
}

const hostedAlbums: LeagueAlbum[] = [
  {
    team: "Bristol Manor Farm U10s",
    photos: Array.from({ length: 8 }, (_, index) => {
      const name = `${String(index + 1).padStart(2, "0")}.jpg`;
      return {
        id: `bristol-manor-farm-u10s-${name}`,
        name,
        src: `/photos/clubs/bristol-manor-farm-u10s/${name}`,
      };
    }),
  },
];

async function folderView(id: string) {
  const response = await fetch(`https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(id)}`, {
    cache: "no-store",
    headers: { "User-Agent": "Mozilla/5.0" },
  });
  if (!response.ok) return "";
  return response.text();
}

export async function loadClubPhotos(teams: string[]): Promise<LeagueAlbum[]> {
  await connection();
  const names = new Set(teamNamesForLookup(teams).map((team) => team.toLowerCase()));
  if (names.size === 0) return [];
  try {
    const folders = entriesFromFolderView(await folderView(photosFolderId)).filter((entry) => entry.folder);
    const matched = folders.flatMap((folder) => {
      const team = folderTeamById[folder.id] ?? leagueTeam(folder.title);
      return team && names.has(team.toLowerCase()) ? [{ id: folder.id, team }] : [];
    });
    const loaded = await Promise.all(
      matched.map(async (folder) => {
        const photos = entriesFromFolderView(await folderView(folder.id))
          .filter((entry) => entry.image)
          .map((entry) => ({ id: entry.id, name: entry.title, src: photoSrc(entry.id) }));
        return { team: folder.team, photos };
      }),
    );
    return finishAlbums([...loaded, ...hostedAlbums.filter((album) => names.has(album.team.toLowerCase()))]);
  } catch {
    return finishAlbums(hostedAlbums.filter((album) => names.has(album.team.toLowerCase())));
  }
}

function finishAlbums(albums: LeagueAlbum[]) {
  const byTeam = new Map<string, LeagueAlbum>();
  for (const album of albums) {
    const current = byTeam.get(album.team) ?? { team: album.team, photos: [] };
    const seen = new Set(current.photos.map((photo) => photo.id));
    for (const photo of album.photos) {
      if (seen.has(photo.id)) continue;
      seen.add(photo.id);
      current.photos.push(photo);
    }
    byTeam.set(album.team, current);
  }
  return [...byTeam.values()]
    .map((album) => ({
      ...album,
      photos: album.photos.sort((left, right) => left.name.localeCompare(right.name, "en")),
    }))
    .filter((album) => album.photos.length > 0)
    .sort((left, right) => left.team.localeCompare(right.team, "en"));
}
