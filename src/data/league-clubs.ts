export const leagueClubs = [
  { name: "Banwell", teams: ["Banwell u15s"] },
  { name: "Boco", teams: ["Boco u13"] },
  { name: "Bristol Futsal", teams: ["Bristol Futsal", "Bristol Futsal u10", "Bristol Futsal u12", "Bristol Futsal U12s"] },
  { name: "Bromley Heath", teams: ["Bromley Heath u12"] },
  { name: "Cheltenham", teams: ["Cheltenham girls u12s"] },
  { name: "Chilcompton", teams: ["Chilcompton U13s"] },
  { name: "Clevedon", teams: ["Clevedon U10s", "Clevedon U11s"] },
  { name: "Develop", teams: ["Develop fc u10", "Develop U9s"] },
  { name: "Downend", teams: ["Downend u10"] },
  { name: "Futsal 360", teams: ["F360 u10s", "F360 u11B", "Futsal 360 u11 A", "Futsal 360 u12 A", "Futsal 360 u12 B", "Futsal 360 u13 A", "Futsal 360 u13 B", "Futsal 360 u15 Purple", "Futsal 360 u9 Purples"] },
  { name: "Futsal Foxes", teams: ["Futsal Foxes u13"] },
  { name: "G4A Elite", teams: ["G4A Elite"] },
  { name: "Globetrotters", teams: ["Globetrotters u12"] },
  { name: "Kings Weston", teams: ["Kings Weston u11"] },
  { name: "Longwell", teams: ["Longwell u15"] },
  { name: "Mangotsfield", teams: ["Mangotsfield"] },
  { name: "Manor Farm", teams: ["Bristol Manor Farm u12", "Manor Farm 10s B", "Manor Farm girls u10", "Manor Farm u10", "Manor Farm U11", "Manor Farm u9"] },
  { name: "Tidenham", teams: ["Tidenham", "Tidenham U12"] },
  { name: "Valley Futsal", teams: ["Valley Futsal u12", "Valley Futsal u13"] },
  { name: "Winterborne", teams: ["Winterborne U11"] },
  { name: "Yate", teams: ["Yate u16"] },
] as const;

export type LeagueClubName = (typeof leagueClubs)[number]["name"];

export function teamsForClubs(names: string[]) {
  const wanted = new Set(names);
  return leagueClubs.filter((club) => wanted.has(club.name)).flatMap((club) => [...club.teams]);
}
