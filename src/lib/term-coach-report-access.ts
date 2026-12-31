import { isSeniorPlayer } from "@/data/seniors";
import { loadYouthPacking, youthPlayerForName } from "@/data/youth-packing";
import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { playersForParent, readParentSession } from "@/lib/parents";
import { readSeniorAccess } from "@/lib/seniors";
import { readYouthAdmin } from "@/lib/youth-access";

export async function canDownloadTermCoachReport({
  source,
  name,
}: {
  source: "seniors" | "youth";
  name: string;
}) {
  if (process.env.NODE_ENV !== "production") return true;

  const [senior, youthAdmin, parent, club] = await Promise.all([
    readSeniorAccess(),
    readYouthAdmin(),
    readParentSession(),
    readClubSession(),
  ]);

  if (source === "youth") {
    if (youthAdmin || isLeagueAdmin(club)) return true;
    return parentOwnsPlayer(parent?.email ?? null, name);
  }

  if (senior?.staff || isLeagueAdmin(club)) return true;
  if (senior?.player && isSeniorPlayer(name) && senior.player === name) return true;
  return parentOwnsPlayer(parent?.email ?? null, name);
}

async function parentOwnsPlayer(email: string | null, name: string) {
  if (!email) return false;
  const players = await playersForParent(email);
  if (!players) return false;
  const linked = players.filter((player) => isFutsal360Team(player.team));
  if (linked.some((player) => namesMatch(player.fullName, name))) return true;
  const youth = await loadYouthPacking();
  return linked.some((player) => youthPlayerForName(youth.players, player.fullName)?.name === name);
}

function isFutsal360Team(team: string) {
  const key = team.toLowerCase().replace(/[^a-z0-9]/g, "");
  return key.includes("futsal360") || key.includes("f360");
}

function namesMatch(left: string, right: string) {
  return left.trim().toLowerCase() === right.trim().toLowerCase();
}
