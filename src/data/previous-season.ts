export type PreviousStanding = {
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalDifference: number;
  points: number;
};

export type PreviousDivision = {
  name: string;
  sourceUrl: string;
  rows: PreviousStanding[];
};

function row(
  team: string,
  played: number,
  won: number,
  drawn: number,
  lost: number,
  goalDifference: number,
  points: number,
): PreviousStanding {
  return { team, played, won, drawn, lost, goalDifference, points };
}

export const previousSeason = {
  name: "Season 2026/27",
  sourceName: "League Republic",
  sourceUrl: "https://bristolfutsalleague.leaguerepublic.com/index.html",
} as const;

export const previousDivisions: PreviousDivision[] = [
  {
    name: "Under 9/10s",
    sourceUrl: "https://bristolfutsalleague.leaguerepublic.com/fg/1_177049362.html",
    rows: [
      row("Bristol manor farm u10s", 6, 6, 0, 0, 18, 18),
      row("Manor Farm u9", 8, 4, 1, 3, 3, 13),
      row("Bristol Futsal u10s", 8, 4, 1, 3, -1, 13),
      row("Futsal 360 u9 Purple", 8, 2, 1, 5, -6, 7),
      row("Bristol manor farm u10s Girls", 6, 2, 0, 4, -8, 6),
      row("Futsal 360 u9 Black", 4, 0, 1, 3, -6, 1),
    ],
  },
  {
    name: "Under 11 Gold",
    sourceUrl: "https://bristolfutsalleague.leaguerepublic.com/fg/1_656822671.html",
    rows: [
      row("Bristol Manor Farm u10s A", 12, 8, 3, 1, 12, 27),
      row("Develop u10s", 11, 5, 1, 5, 10, 16),
      row("F360 u10s Purple", 10, 4, 0, 6, -8, 12),
      row("Downend u10s", 12, 3, 2, 7, -2, 11),
      row("Bristol Futsal u10.", 7, 2, 2, 3, -12, 8),
      row("F360 u11s Blacks", 0, 0, 0, 0, 0, 0),
    ],
  },
  {
    name: "Under 11 Green",
    sourceUrl: "https://bristolfutsalleague.leaguerepublic.com/fg/1_349934331.html",
    rows: [
      row("Kings Weston U11s", 7, 6, 0, 1, 11, 18),
      row("Futsal360 Winterbourne", 10, 5, 0, 5, -16, 15),
      row("Futsal 360", 5, 4, 1, 0, 10, 13),
      row("Clevedon United u11s", 3, 3, 0, 0, 16, 9),
      row("Cheltenham Town Girls U12", 9, 1, 1, 7, -12, 4),
      row("Tidenham FC", 2, 0, 0, 2, 0, 0),
      row("Bristol Manor Farm u11s", 4, 0, 0, 4, -9, 0),
    ],
  },
  {
    name: "Under 12s",
    sourceUrl: "https://bristolfutsalleague.leaguerepublic.com/fg/1_309192749.html",
    rows: [
      row("Bristol Futsal u12s", 6, 5, 0, 1, 19, 15),
      row("Futsal 360 u11s", 4, 2, 0, 2, 6, 6),
      row("Futsal 360 u12s Blacks", 2, 1, 0, 1, -2, 3),
      row("Tidenham u12s", 4, 0, 0, 4, -23, 0),
    ],
  },
  {
    name: "Under 12/13s Gold",
    sourceUrl: "https://bristolfutsalleague.leaguerepublic.com/fg/1_679785880.html",
    rows: [
      row("Futsal Valley Wales u12", 9, 7, 0, 2, 31, 21),
      row("FUTSAL FOXES", 4, 3, 0, 1, 11, 9),
      row("Bristol futsal u12", 3, 2, 0, 1, 1, 6),
      row("Futsal 360 12s", 6, 2, 0, 4, -8, 6),
      row("Futsal 360 u13s Black", 2, 1, 0, 1, 1, 3),
      row("Bromley Heath u12s", 4, 1, 0, 3, -2, 3),
      row("Bristol Manor Farm u12s", 6, 1, 0, 5, -34, 3),
    ],
  },
  {
    name: "Under 13 Green",
    sourceUrl: "https://bristolfutsalleague.leaguerepublic.com/fg/1_993582434.html",
    rows: [
      row("Futsal 360 u13s Purple", 6, 6, 0, 0, 32, 18),
      row("BRISTOL GLOBETROTTERS", 6, 3, 1, 2, -2, 10),
      row("Futsal Valley Wales u13", 8, 2, 1, 5, -15, 7),
      row("BOCO", 4, 0, 0, 4, -15, 0),
    ],
  },
  {
    name: "Girls U12/13",
    sourceUrl: "https://bristolfutsalleague.leaguerepublic.com/fg/1_549571496.html",
    rows: [
      row("Develop", 2, 2, 0, 0, 8, 6),
      row("Futsal360", 2, 2, 0, 0, 5, 6),
      row("Chippenham Town", 2, 1, 0, 1, -3, 3),
      row("Gloucester Elite", 0, 0, 0, 0, 0, 0),
      row("Calne", 2, 0, 0, 2, -2, 0),
      row("North Somerset", 2, 0, 0, 2, -8, 0),
    ],
  },
  {
    name: "U15/16s",
    sourceUrl: "https://bristolfutsalleague.leaguerepublic.com/fg/1_146088184.html",
    rows: [
      row("Yate Futsal", 6, 4, 1, 1, 7, 13),
      row("Futsal 360 u15 Purple", 8, 3, 3, 2, 5, 12),
      row("Futsal 360 u15 Blue", 3, 2, 1, 0, 13, 7),
      row("Banwell u15", 1, 1, 0, 0, 0, 3),
      row("LONGWELL Green u15", 4, 0, 1, 3, -5, 1),
      row("Mangotsfield U15s", 4, 0, 0, 4, -20, 0),
    ],
  },
];
