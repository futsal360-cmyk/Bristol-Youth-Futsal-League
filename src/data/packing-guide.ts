export type PackingGuideClip = {
  id: string;
  title: string;
  category: string;
  src: string;
  poster: string;
  caption: string;
};

export const packingGuideCategories = [
  { id: "pp", label: "Positive Passing", tone: "positive" },
  { id: "pd", label: "Positive Dribbling", tone: "positive" },
  { id: "pr", label: "Positive Receiving", tone: "positive" },
  { id: "pi", label: "Positive Interceptions", tone: "positive" },
  { id: "np", label: "Negative Passing", tone: "negative" },
  { id: "nd", label: "Negative Dribbling", tone: "negative" },
  { id: "nr", label: "Negative Runners", tone: "negative" },
  { id: "nt", label: "Negative Tackles", tone: "negative" },
] as const;

export const packingGuideClips: PackingGuideClip[] = [
  {
    id: "pd",
    title: "Leo: positive dribbling",
    category: "Positive Dribbling",
    src: "/packing/leo-positive-dribbling.mp4",
    poster: "/packing/leo-positive-dribbling.jpg",
    caption: "Leo receives the ball with four defenders set in front of him, then dribbles past them and takes three players out of the game. That is 3 positive dribbling packing points.",
  },
  {
    id: "pp",
    title: "Sam: positive passing",
    category: "Positive Passing",
    src: "/packing/sam-positive-passing.mp4",
    poster: "/packing/sam-positive-passing.jpg",
    caption: "Sam plays a pass that bypasses 3 opponents, so he earns 3 positive passing packing points. Will receives the ball and also earns 3 positive receiving packing points. A successful pass is scored for both the passer and the receiver.",
  },
  {
    id: "pi",
    title: "Remy: positive interceptions",
    category: "Positive Interceptions",
    src: "/packing/remy-positive-interceptions.mp4",
    poster: "/packing/remy-positive-interceptions.jpg",
    caption: "Remy wins the ball with a tackle. There are no outfield players between him and the goal, so the action is worth 4 positive interception packing points. Dribbles and interceptions are scored for one player only.",
  },
  {
    id: "np",
    title: "Kylesh: negative passing",
    category: "Negative Passing",
    src: "/packing/kylesh-negative-passing.mp4",
    poster: "/packing/kylesh-negative-passing.jpg",
    caption: "Kylesh misplaces a pass and the opposition take the ball. The turnover stays on the pitch, so he is given 1 negative passing packing point. Negative packing counts how many of our own players the lost ball takes out of the game.",
  },
];

export function playerHasPackingStats(
  name: string,
  matches: readonly { name: string; side?: string; time: number }[],
  side?: string | null,
) {
  return matches.some((game) => game.name === name && game.time > 0 && (!side || !game.side || game.side === side));
}
