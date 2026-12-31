export const leagueClubs = [
  { name: "Banwell", teams: ["Banwell U15s"] },
  { name: "Boco", teams: ["Boco U13"] },
  { name: "Bradley Stoke", teams: ["Bradley Stoke U13s"] },
  { name: "Bristol Futsal", teams: ["Bristol Futsal u10", "Bristol Futsal U10s", "Bristol Futsal U12", "Bristol Futsal U12s"] },
  { name: "Bromley Heath", teams: ["Bromley Heath u12"] },
  { name: "Cheltenham Girls", teams: ["Cheltenham Girls U12s"] },
  { name: "Cheltenham Spa", teams: ["Cheltenham Spa U11s Girls"] },
  { name: "Chilcompton", teams: ["Chilcompton U13s"] },
  { name: "Clevedon", teams: ["Clevedon U10s", "Clevedon U11s"] },
  { name: "Develop", teams: ["Develop fc u10", "Develop U9s"] },
  { name: "Downend", teams: ["Downend u10"] },
  { name: "Futsal 360", teams: ["Futsal 360 u11", "Futsal 360 U11", "Futsal 360 u12", "Futsal 360 U13", "Futsal 360 u13 Blacks", "Futsal 360 U15s", "Futsal 360 U9s"] },
  { name: "Futsal Foxes", teams: ["Futsal Foxes u13"] },
  { name: "G4A Elite", teams: ["G4A Elite"] },
  { name: "Globetrotters", teams: ["Bristol Globetrotters U12"] },
  { name: "Kings Weston", teams: ["Kings Weston u11"] },
  { name: "Longwell", teams: ["Longwell Green U15s"] },
  { name: "Mangotsfield", teams: ["Mangotsfield United U15s"] },
  { name: "Manor Farm", teams: ["Bristol Manor Farm U9s", "Manor Farm Girls u10", "Bristol Manor Farm u10", "Bristol Manor Farm u10 A", "Bristol Manor Farm U11"] },
  { name: "Tidenham", teams: ["Tidenham U11/12s"] },
  { name: "Valley Futsal", teams: ["Valley Futsal u12", "Valley Futsal U13"] },
  { name: "Winterborne", teams: ["F360 Winterborne U11"] },
  { name: "Yate", teams: ["Yate Futsal U16"] },
] as const;

export type LeagueClubName = (typeof leagueClubs)[number]["name"];

export function teamsForClubs(names: string[]) {
  const wanted = new Set(names);
  return leagueClubs.filter((club) => wanted.has(club.name)).flatMap((club) => [...club.teams]);
}

const spaTeam = "Cheltenham Spa U11s Girls";
const girlsTeam = "Cheltenham Girls U12s";

// Older sign-ups stored one "Cheltenham" club that covered both sides.
export function resolvedClubNames(clubs: string[], evidenceTeams: string[]) {
  if (!clubs.includes("Cheltenham")) return clubs;
  const linked = new Set(evidenceTeams.map((team) => team.trim()));
  const spa = linked.has(spaTeam);
  const girls = linked.has(girlsTeam);
  const next = clubs.filter((club) => club !== "Cheltenham");
  if (spa) next.push("Cheltenham Spa");
  if (girls) next.push("Cheltenham Girls");
  if (!spa && !girls) return clubs;
  return [...new Set(next)];
}
