import type { PlayerProfile } from "@/data/players";
import type { WeeklyMvpAward } from "@/data/weekly-mvps";

export type WeekRole = "Pivot" | "Ala" | "Fixo" | "Goalkeeper";

export type WeekPlace = {
  position: WeekRole;
  player: PlayerProfile | null;
  awards: number;
};

const shape: { position: WeekRole; count: number }[] = [
  { position: "Pivot", count: 1 },
  { position: "Ala", count: 2 },
  { position: "Fixo", count: 1 },
  { position: "Goalkeeper", count: 1 },
];

export function weekOf(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const start = new Date(Date.UTC(Number(value.year), Number(value.month) - 1, Number(value.day)));
  const weekday = start.getUTCDay();
  start.setUTCDate(start.getUTCDate() - (weekday === 0 ? 6 : weekday - 1));
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  const sameMonth = start.getUTCMonth() === end.getUTCMonth() && start.getUTCFullYear() === end.getUTCFullYear();
  const startLabel = new Intl.DateTimeFormat(
    "en-GB",
    sameMonth ? { day: "numeric", timeZone: "UTC" } : { day: "numeric", month: "long", timeZone: "UTC" },
  ).format(start);
  const endLabel = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(end);
  return {
    id: start.toISOString().slice(0, 10),
    label: `${startLabel}–${endLabel}`,
  };
}

export function teamOfTheWeek(players: PlayerProfile[], awards: WeeklyMvpAward[], weekId: string): WeekPlace[] {
  const totals = new Map<string, number>();
  for (const award of awards) {
    if (award.week !== weekId || !Number.isFinite(award.awards) || award.awards <= 0) continue;
    totals.set(award.playerId, (totals.get(award.playerId) ?? 0) + award.awards);
  }

  const ranked = players
    .filter((player) => (totals.get(player.id) ?? 0) > 0)
    .sort((a, b) => (totals.get(b.id) ?? 0) - (totals.get(a.id) ?? 0) || a.name.localeCompare(b.name, "en"));

  const keepers = ranked.filter((player) => player.position === "Goalkeeper");
  const outfield = ranked.filter((player) => player.position !== "Goalkeeper");
  let outfieldAt = 0;
  let keeperAt = 0;
  const places: WeekPlace[] = [];
  for (const role of shape) {
    for (let index = 0; index < role.count; index += 1) {
      const player = role.position === "Goalkeeper" ? (keepers[keeperAt++] ?? null) : (outfield[outfieldAt++] ?? null);
      places.push({
        position: role.position,
        player,
        awards: player ? (totals.get(player.id) ?? 0) : 0,
      });
    }
  }
  return places;
}
