import { cardLevels, levelForXp, playerXp } from "@/data/player-xp";
import type { PlayerProfile } from "@/data/players";
import { monthLabel, type PlayerAward } from "@/lib/player-awards";

export type CardHonour = "month" | "week" | "totw";

export type SavedCard = {
  id: string;
  kind: "level" | CardHonour;
  label: string;
  detail: string;
  level?: number;
};

export type MvpCardAward = {
  playerId: string;
  period: string;
  awardedAt: Date;
};

export function cardDesignKey(player: PlayerProfile) {
  if (player.playerOfTheMonth) return "month";
  if (player.playerOfTheWeek) return "week";
  if (player.teamOfTheWeek) return "totw";
  return `level:${levelForXp(playerXp(player)).level}`;
}

export function savedCardsForPlayer(
  player: PlayerProfile,
  awards: PlayerAward[],
  mvps: MvpCardAward[],
): SavedCard[] {
  const cards: SavedCard[] = [];
  for (const award of awards) {
    if (award.playerId !== player.id) continue;
    cards.push({
      id: `${award.kind}-${award.period}`,
      kind: award.kind,
      label: award.kind === "month" ? "Player of the Month" : "Player of the Week",
      detail: award.kind === "month" ? monthLabel(award.period) : award.period,
    });
  }
  for (const mvp of mvps) {
    if (mvp.playerId !== player.id) continue;
    cards.push({
      id: `totw-${mvp.period}-${mvp.awardedAt.toISOString()}`,
      kind: "totw",
      label: "Team of the Week",
      detail: mvp.period,
    });
  }
  const earned = levelForXp(playerXp(player)).level;
  for (const level of [...cardLevels].reverse()) {
    if (level.level > earned) continue;
    cards.push({
      id: `level-${level.level}`,
      kind: "level",
      label: level.name,
      detail: `Level ${level.level}`,
      level: level.level,
    });
  }
  return cards;
}

export function playerForSavedCard(player: PlayerProfile, card: SavedCard): PlayerProfile {
  return {
    ...player,
    playerOfTheMonth: card.kind === "month",
    playerOfTheWeek: card.kind === "week",
    teamOfTheWeek: card.kind === "totw",
  };
}
