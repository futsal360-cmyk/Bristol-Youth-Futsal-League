import { PlayerCard } from "@/components/player-card";
import type { PlayerProfile } from "@/data/players";

const examplePlayer: PlayerProfile = {
  id: "example-player",
  name: "Alex",
  team: "Example",
  division: "U9",
  position: "Ala",
  number: 10,
  shirtColor: "#067642",
  games: 8,
  goals: 11,
  assists: 4,
  wins: 5,
  mvp: 2,
  cleanSheets: 1,
  form: ["W", "W", "L", "W", "D"],
};

export function ExamplePlayerCard() {
  return (
    <div className="mt-6 max-w-md">
      <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-warm">Example player card</p>
          <PlayerCard player={examplePlayer} featured kitImage="/example-green-gold.png" />
    </div>
  );
}
