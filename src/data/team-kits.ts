export type TeamKit = {
  shirt: string;
  trim: string;
};

const valley: TeamKit = {
  shirt: "#302422",
  trim: "#f2cc4f",
};

export function teamKit(team: string): TeamKit | null {
  if (/futsal valley|valley futsal/i.test(team)) return valley;
  return null;
}
