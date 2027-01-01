import type { PlayerProfile } from "@/data/players";
import { xpRates } from "@/data/player-xp";

export type MatchXpEvent = {
  playerId: string;
  date: string;
  month: string;
  xp: number;
  goals: number;
  mvp: number;
  awardedAt: Date;
};

export type PlayerAward = {
  kind: "week" | "month";
  period: string;
  playerId: string;
  xp: number;
  awardedAt: Date;
  active: boolean;
};

type Ranked = {
  playerId: string;
  xp: number;
  goals: number;
  mvp: number;
};

const weekMs = 7 * 24 * 60 * 60 * 1000;

export function londonMonth(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}-${value.month}`;
}

export function monthLabel(month: string) {
  const [year, index] = month.split("-").map(Number);
  if (!year || !index) return month;
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, index - 1, 1)));
}

function monthAwardedAt(month: string) {
  const [year, index] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index, 1, 0, 0, 0));
}

function awardActive(awardedAt: Date, now: Date) {
  const time = awardedAt.getTime();
  return Number.isFinite(time) && time <= now.getTime() + 60_000 && now.getTime() - time <= weekMs;
}

function better(left: Ranked, right: Ranked, names: Map<string, string>) {
  return (
    right.xp - left.xp ||
    right.goals - left.goals ||
    right.mvp - left.mvp ||
    (names.get(left.playerId) ?? "").localeCompare(names.get(right.playerId) ?? "", "en")
  );
}

function winnerFor(rows: Ranked[], names: Map<string, string>) {
  const ranked = rows.filter((row) => row.xp > 0).sort((left, right) => better(left, right, names));
  return ranked[0] ?? null;
}

function tally(events: MatchXpEvent[], key: (event: MatchXpEvent) => string) {
  const groups = new Map<string, Map<string, Ranked>>();
  const awarded = new Map<string, Date>();
  for (const event of events) {
    const group = key(event);
    if (!group) continue;
    const players = groups.get(group) ?? new Map<string, Ranked>();
    const current = players.get(event.playerId) ?? { playerId: event.playerId, xp: 0, goals: 0, mvp: 0 };
    current.xp += event.xp;
    current.goals += event.goals;
    current.mvp += event.mvp;
    players.set(event.playerId, current);
    groups.set(group, players);
    const previous = awarded.get(group);
    if (!previous || event.awardedAt.getTime() > previous.getTime()) awarded.set(group, event.awardedAt);
  }
  return { groups, awarded };
}

export function playerAwards(players: PlayerProfile[], events: MatchXpEvent[], now = new Date()): PlayerAward[] {
  const names = new Map(players.map((player) => [player.id, player.name]));
  const awards: PlayerAward[] = [];
  const dates = tally(events, (event) => event.date);
  for (const [date, rows] of dates.groups) {
    const winner = winnerFor([...rows.values()], names);
    if (!winner) continue;
    const awardedAt = dates.awarded.get(date) ?? now;
    awards.push({
      kind: "week",
      period: date,
      playerId: winner.playerId,
      xp: winner.xp,
      awardedAt,
      active: awardActive(awardedAt, now),
    });
  }
  const months = tally(events, (event) => event.month);
  const currentMonth = londonMonth(now);
  for (const [month, rows] of months.groups) {
    if (!month || month >= currentMonth) continue;
    const winner = winnerFor([...rows.values()], names);
    if (!winner) continue;
    const awardedAt = monthAwardedAt(month);
    awards.push({
      kind: "month",
      period: month,
      playerId: winner.playerId,
      xp: winner.xp,
      awardedAt,
      active: awardActive(awardedAt, now),
    });
  }
  return awards.sort((left, right) => right.awardedAt.getTime() - left.awardedAt.getTime() || left.kind.localeCompare(right.kind));
}

export function currentMonthLeaders(players: PlayerProfile[], events: MatchXpEvent[], now = new Date()) {
  const names = new Map(players.map((player) => [player.id, player.name]));
  const month = londonMonth(now);
  const months = tally(
    events.filter((event) => event.month === month),
    (event) => event.month,
  );
  const rows = months.groups.get(month);
  if (!rows) return null;
  const winner = winnerFor([...rows.values()], names);
  if (!winner) return null;
  return { month, playerId: winner.playerId, xp: winner.xp };
}

export function applyPlayerAwards(players: PlayerProfile[], events: MatchXpEvent[], now = new Date()): PlayerProfile[] {
  const awards = playerAwards(players, events, now);
  const bonus = new Map<string, number>();
  const week = new Set<string>();
  const month = new Set<string>();
  for (const award of awards) {
    const extra = award.kind === "month" ? xpRates.playerOfTheMonth : xpRates.playerOfTheWeek;
    bonus.set(award.playerId, (bonus.get(award.playerId) ?? 0) + extra);
    if (!award.active) continue;
    if (award.kind === "month") month.add(award.playerId);
    else week.add(award.playerId);
  }
  return players.map((player) => ({
    ...player,
    bonusXp: bonus.get(player.id) ?? 0,
    playerOfTheWeek: week.has(player.id),
    playerOfTheMonth: month.has(player.id),
  }));
}
