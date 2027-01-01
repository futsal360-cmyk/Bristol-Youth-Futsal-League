import { ageGroups, registeredTeamName, teamDivision, type AgeGroup } from "@/data/demo";
import { teamKit } from "@/data/team-kits";

export type FutsalPosition = "Goalkeeper" | "Outfielder";

export function asPosition(value: string): FutsalPosition {
  return /goalkeeper|\bgk\b|keeper/i.test(value) ? "Goalkeeper" : "Outfielder";
}

export type FormResult = "W" | "D" | "L";

export const leagueShirtColor = "#0b1016";

export type PlayerProfile = {
  id: string;
  name: string;
  team: string;
  division: AgeGroup;
  position: FutsalPosition;
  number: number;
  shirtColor: string;
  games: number;
  goals: number;
  assists: number;
  wins: number;
  mvp: number;
  cleanSheets: number;
  form: FormResult[];
  teamOfTheWeek?: boolean;
  bonusXp?: number;
  playerOfTheWeek?: boolean;
  playerOfTheMonth?: boolean;
};

export const players: PlayerProfile[] = [
  {
    id: "jamie-cole",
    name: "Jamie Cole",
    team: "Futsal 360 U9s",
    division: "U9/10s",
    position: "Outfielder",
    number: 7,
    shirtColor: "#6d28d9",
    games: 8,
    goals: 5,
    assists: 4,
    wins: 5,
    mvp: 1,
    cleanSheets: 0,
    form: ["W", "W", "D", "W", "L"],
  },
  {
    id: "riley-hart",
    name: "Riley Hart",
    team: "Bristol Manor Farm U9s",
    division: "U9/10s",
    position: "Goalkeeper",
    number: 1,
    shirtColor: "#f5c518",
    games: 8,
    goals: 0,
    assists: 1,
    wins: 6,
    mvp: 2,
    cleanSheets: 4,
    form: ["W", "W", "W", "D", "W"],
  },
  {
    id: "sam-adeyemi",
    name: "Sam Adeyemi",
    team: "Clevedon U10s",
    division: "U11 Gold",
    position: "Outfielder",
    number: 9,
    shirtColor: "#1d4ed8",
    games: 7,
    goals: 9,
    assists: 2,
    wins: 4,
    mvp: 2,
    cleanSheets: 0,
    form: ["W", "L", "W", "W", "D"],
  },
  {
    id: "noah-ellis",
    name: "Noah Ellis",
    team: "Kings Weston u11",
    division: "U11 Gold",
    position: "Outfielder",
    number: 4,
    shirtColor: "#dc2626",
    games: 8,
    goals: 1,
    assists: 3,
    wins: 5,
    mvp: 0,
    cleanSheets: 0,
    form: ["D", "W", "W", "L", "W"],
  },
  {
    id: "priya-shah",
    name: "Priya Shah",
    team: "Futsal 360 u12",
    division: "U12/13s Gold",
    position: "Outfielder",
    number: 11,
    shirtColor: "#6d28d9",
    games: 6,
    goals: 4,
    assists: 5,
    wins: 3,
    mvp: 1,
    cleanSheets: 0,
    form: ["W", "D", "L", "W", "W"],
  },
  {
    id: "leo-bennett",
    name: "Leo Bennett",
    team: "Chilcompton U13s",
    division: "U12/13s Gold",
    position: "Outfielder",
    number: 10,
    shirtColor: "#0f766e",
    games: 8,
    goals: 7,
    assists: 2,
    wins: 6,
    mvp: 3,
    cleanSheets: 0,
    form: ["W", "W", "W", "D", "W"],
  },
];

export function registeredPlayerProfile(player: {
  id: string;
  name: string;
  team: string;
  division: string;
  position: string;
  number: number;
}): PlayerProfile {
  const team = registeredTeamName(player.team, player.division);
  const division = (teamDivision(team) ?? ageGroups.find((group) => group === player.division) ?? player.division) as AgeGroup;
  const position = asPosition(player.position);
  return {
    id: player.id,
    name: player.name,
    team,
    division,
    position,
    number: Number.isInteger(player.number) ? player.number : 0,
    shirtColor: teamKit(team)?.shirt ?? leagueShirtColor,
    games: 0,
    goals: 0,
    assists: 0,
    wins: 0,
    mvp: 0,
    cleanSheets: 0,
    form: [],
  };
}

export function goalsPerGame(player: PlayerProfile) {
  if (player.games === 0) return "0.00";
  return (player.goals / player.games).toFixed(2);
}

export function winRate(player: PlayerProfile) {
  if (player.games === 0) return "0%";
  return `${Math.round((player.wins / player.games) * 100)}%`;
}
