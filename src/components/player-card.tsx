import type { PlayerProfile } from "@/data/players";
import { FutsalShirt, isFutsal360Team } from "@/components/futsal-shirt";

const headlineStats = [
  { key: "games", label: "Games" },
  { key: "goals", label: "Goals" },
  { key: "wins", label: "Wins" },
  { key: "mvp", label: "MVPs" },
] as const;

export function PlayerCard({
  player,
  featured = false,
  kitImage,
}: {
  player: PlayerProfile;
  featured?: boolean;
  kitImage?: string;
}) {
  const crest = isFutsal360Team(player.team);

  return (
    <article
      className={`overflow-hidden rounded-[1.75rem] border bg-white shadow-sm ${
        featured ? "border-brand shadow-md" : "border-line"
      }`}
    >
      <div className="relative bg-brand px-5 pb-6 pt-5 text-white">
        <div className="absolute inset-x-0 top-0 h-1 bg-warm" />
        <div
          className={crest ? "inline-grid justify-items-center gap-2" : undefined}
          style={crest ? { gridTemplateColumns: featured ? "4rem" : "3.5rem" } : undefined}
        >
          {crest ? (
            <img
              src="/f360-logo.png"
              alt=""
              className={`object-contain ${featured ? "h-16 w-16" : "h-14 w-14"}`}
            />
          ) : null}
          <span className="justify-self-center whitespace-nowrap rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
            {player.division}
          </span>
        </div>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className={`font-semibold tracking-tight ${featured ? "text-3xl" : "text-2xl"}`}>
              {player.name}
            </h3>
            <p className="mt-1 text-sm text-white/75">{player.team}</p>
            <p className="mt-2 text-sm font-semibold uppercase tracking-[0.14em] text-warm">
              {player.position}
            </p>
          </div>
          <FutsalShirt
            number={player.number}
            color={player.shirtColor}
            name={player.name}
            team={kitImage ? undefined : player.team}
            kitImage={kitImage}
            className={featured ? "w-44 shrink-0" : "w-28 shrink-0"}
          />
        </div>
      </div>
      <dl className="grid grid-cols-4">
        {headlineStats.map((stat) => (
          <div key={stat.key} className="border-t border-line px-2 py-4 text-center">
            <dt className="text-[0.7rem] font-semibold uppercase tracking-wide text-muted">
              {stat.label}
            </dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums text-brand">
              {player[stat.key]}
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
