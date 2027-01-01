import { players as samplePlayers, type PlayerProfile } from "@/data/players";
import { levelForXp, playerXp } from "@/data/player-xp";
import { playersWithRecordedStats, type SheetResult } from "@/data/result-sheet";
import type { ClubPlayer } from "@/lib/clubs";
import { belongsToClubTeam } from "@/lib/club-week";
import { listPublicPlayers } from "@/lib/registrations";

export type ClubXpLeader = {
  id: string;
  name: string;
  team: string;
  xp: number;
  level: string;
};

export async function clubXpLeaders(
  teams: string[],
  recorded: SheetResult[],
  squad: ClubPlayer[] | null,
  limit = 5,
): Promise<ClubXpLeader[] | null> {
  const directory = await listPublicPlayers();
  if (directory.source === "error") return null;
  const registered = directory.source === "sample" ? samplePlayers : directory.players;
  const squadIds = squad ? new Set(squad.map((player) => player.id)) : null;
  const names = new Map((squad ?? []).map((player) => [player.id, player.fullName]));
  const clubPlayers = registered.filter((player) =>
    squadIds ? squadIds.has(player.id) : teams.some((team) => belongsToClubTeam(player.team, team)),
  );
  return playersWithRecordedStats(clubPlayers, recorded)
    .map((player) => xpLeader(player, names.get(player.id) ?? player.name))
    .sort((left, right) => right.xp - left.xp || left.name.localeCompare(right.name, "en"))
    .slice(0, limit);
}

function xpLeader(player: PlayerProfile, name: string): ClubXpLeader {
  const xp = playerXp(player);
  return { id: player.id, name, team: player.team, xp, level: levelForXp(xp).name };
}
