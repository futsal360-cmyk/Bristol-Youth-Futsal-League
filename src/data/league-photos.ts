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
      const team = leagueTeam(folder.title);
      return team && names.has(team.toLowerCase()) ? [{ id: folder.id, team }] : [];
    });
    const albums = await Promise.all(
      matched.map(async (folder) => {
        const photos = entriesFromFolderView(await folderView(folder.id))
          .filter((entry) => entry.image)
          .map((entry) => ({ id: entry.id, name: entry.title, src: photoSrc(entry.id) }))
          .sort((left, right) => left.name.localeCompare(right.name, "en"));
        return { team: folder.team, photos };
      }),
    );
    return albums.filter((album) => album.photos.length > 0).sort((left, right) => left.team.localeCompare(right.team, "en"));
  } catch {
    return [];
  }
}
