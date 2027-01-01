import type { PlayerProfile } from "@/data/players";

export const xpRates = {
  appearance: 10,
  goal: 15,
  mvp: 25,
  win: 5,
  cleanSheet: 15,
  playerOfTheWeek: 50,
  playerOfTheMonth: 150,
} as const;

export const cardLevels = [
  { level: 1, name: "Registration", xp: 0 },
  { level: 2, name: "Silver", xp: 100 },
  { level: 3, name: "Sapphire", xp: 250 },
  { level: 4, name: "Elite", xp: 500 },
  { level: 5, name: "Ruby Star", xp: 750 },
  { level: 6, name: "Diamond Elite", xp: 1000 },
  { level: 7, name: "Electric", xp: 1500 },
  { level: 8, name: "Gold", xp: 2000 },
  { level: 9, name: "Holographic", xp: 3000 },
  { level: 10, name: "Obsidian", xp: 5000 },
] as const;

export type CardLevel = (typeof cardLevels)[number];

type XpPlayer = Pick<PlayerProfile, "games" | "goals" | "wins" | "mvp" | "cleanSheets" | "position"> & {
  bonusXp?: number;
};

export function matchXp(player: XpPlayer) {
  const sheets = player.position === "Goalkeeper" ? player.cleanSheets : 0;
  return (
    player.games * xpRates.appearance +
    player.goals * xpRates.goal +
    player.mvp * xpRates.mvp +
    player.wins * xpRates.win +
    sheets * xpRates.cleanSheet
  );
}

export function playerXp(player: XpPlayer) {
  return matchXp(player) + (player.bonusXp ?? 0);
}

export function levelForXp(xp: number): CardLevel {
  let current: CardLevel = cardLevels[0];
  for (const level of cardLevels) {
    if (xp >= level.xp) current = level;
  }
  return current;
}

export function levelProgress(xp: number) {
  const current = levelForXp(xp);
  const next = cardLevels.find((level) => level.level === current.level + 1);
  const span = next ? next.xp - current.xp : 1;
  return {
    ...current,
    xp,
    next,
    remaining: next ? Math.max(0, next.xp - xp) : 0,
    fraction: next ? Math.min(1, Math.max(0, (xp - current.xp) / span)) : 1,
  };
}
