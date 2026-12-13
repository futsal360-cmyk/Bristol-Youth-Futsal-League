import { PlayerCard } from "@/components/player-card";
import { cardLevels, xpRates } from "@/data/player-xp";
import type { PlayerProfile } from "@/data/players";

const preview: PlayerProfile = {
  id: "card-level-preview",
  name: "Alex",
  team: "Futsoul",
  division: "U9/10s",
  position: "Outfielder",
  number: 10,
  shirtColor: "#6d28d9",
  games: 0,
  goals: 0,
  assists: 0,
  wins: 0,
  mvp: 0,
  cleanSheets: 0,
  form: [],
};

export function CardLevels() {
  return (
    <section className="mt-16 min-w-0 max-w-full" aria-labelledby="card-levels-heading">
      <h2 id="card-levels-heading" className="text-3xl font-semibold tracking-tight text-white">
        Player card levels
      </h2>
      <p className="mt-3 max-w-2xl text-base leading-7 text-white/80">
        Players earn XP each week. The card design changes when they reach the next level. The row below is each design, not a real player’s record.
      </p>
      <p className="mt-2 text-sm font-semibold text-[#f0b45a]">
        Appearance {xpRates.appearance} · Goal {xpRates.goal} · MVP {xpRates.mvp} · Win {xpRates.win} · Clean sheet {xpRates.cleanSheet} for goalkeepers
      </p>
      <div className="mt-6 max-w-full overflow-x-auto pb-4 [scrollbar-width:thin]">
      <ul className="flex w-max gap-4">
        {cardLevels.map((level) => (
          <li key={level.level} className="w-48 shrink-0">
            <PlayerCard
              player={{ ...preview, id: `card-level-${level.level}` }}
              compact
              level={level.level}
              kitImage="/example-green-gold.webp"
              crestImage="/logo.webp"
            />
            <p className="mt-3 text-center text-sm font-semibold text-white">
              {level.level} · {level.name}
            </p>
            <p className="text-center text-xs font-semibold text-white/70">
              {level.xp === 0 ? "Registration" : `${level.xp.toLocaleString("en-GB")} XP`}
            </p>
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}
