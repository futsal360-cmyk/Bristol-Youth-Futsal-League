export const seniorPlayers = [
  "Ewan Minter",
  "Sam Andrews",
  "Troy Carruthers",
  "Liam O'Donghue",
  "Paul Michael",
  "Henrique Zangiacomi",
  "Llorenc Peirau",
  "Luke Money",
  "Lewis Watt",
  "Mckinley Wood",
  "Thiago Cataldi",
  "William Mazele",
  "Rudi Phillips",
  "Sam Malcolm",
  "Alfie Ball",
  "Rory Bonner",
  "Jamie Butcher",
  "Kylesh Danhawoor",
  "Dylan Danhawoor",
  "Harry Herbert",
  "Jackson Morman",
  "Erfan Abbasi",
  "Jono Tyrrell",
  "Jude O'Brien",
  "Odysseas Barroqueiro",
  "Danial Amiri",
  "Sam Opeseitan",
  "Mo Al Ghanim",
  "Issac Spencer",
  "Mashal Zurmaty",
  "Myloe Brown",
  "Otto Wolff-Donitz",
  "Oscar McNally",
  "Leo Young",
  "Remy Ricketts",
  "Ruben Crosby",
  "Angelo Suleman",
  "Wojciech Poplawski",
  "Cosmo Browne",
  "Freddie Morley",
  "Adam Johnston",
  "Pablo Benitez Dorado",
  "Lucas Saviano Rodriguez",
  "Kevin Arulson Rose Prakash",
  "Rauri O'Brien",
] as const;

export type SeniorPlayerName = (typeof seniorPlayers)[number];

export function isSeniorPlayer(value: string): value is SeniorPlayerName {
  return seniorPlayers.some((player) => player === value);
}

export function seniorSlug(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function seniorBySlug(slug: string) {
  return seniorPlayers.find((player) => seniorSlug(player) === slug) ?? null;
}
