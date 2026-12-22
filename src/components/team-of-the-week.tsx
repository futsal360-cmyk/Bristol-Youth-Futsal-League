import { FutsalShirt } from "@/components/futsal-shirt";
import type { PlayerProfile } from "@/data/players";
import type { WeekPlace } from "@/lib/team-of-the-week";

const placeClass: Record<number, string> = {
  0: "col-start-3 col-span-2 row-start-1",
  1: "col-start-1 col-span-2 row-start-2",
  2: "col-start-5 col-span-2 row-start-2",
  3: "col-start-3 col-span-2 row-start-3",
  4: "col-start-3 col-span-2 row-start-4",
};

export function TeamOfTheWeek({
  places,
  panel = false,
}: {
  places: WeekPlace[];
  panel?: boolean;
}) {
  const picked = places.some((place) => place.player);
  const lineup = (
    <ul className={`mx-auto grid grid-cols-6 ${panel ? "mt-3 min-h-0 w-full flex-1 grid-rows-4 gap-x-2 gap-y-1" : "mt-8 max-w-3xl gap-x-4 gap-y-6"}`}>
      {places.map((place, index) => {
        const player = place.player;
        return (
          <li key={`${place.position}-${index}`} className={`min-h-0 min-w-0 ${placeClass[index]}`}>
            {player ? <ShirtPlace player={player} fit={panel} /> : <OpenPlace position={place.position} />}
          </li>
        );
      })}
    </ul>
  );
  const exampleNote = picked ? null : (
    <p className={`text-center font-semibold uppercase tracking-[0.16em] text-[#ffe08a] ${panel ? "mb-1 text-[0.65rem]" : "mt-3 text-xs"}`}>
      Picked after match awards
    </p>
  );

  if (panel) {
    return (
      <div className="totw-panel relative flex h-full flex-col overflow-hidden rounded-[2rem] text-white lg:absolute lg:inset-0" aria-labelledby="team-of-the-week-heading">
        <div className="relative z-10 h-2 shrink-0 bg-warm" />
        <div className="relative z-10 flex min-h-0 flex-1 flex-col px-4 py-4 sm:px-6 sm:py-5">
          <h2 id="team-of-the-week-heading" className="shrink-0 text-center text-3xl font-black tracking-tight text-[#ffe08a] sm:text-4xl">
            Team of the Week
          </h2>
          {exampleNote}
          {lineup}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-12" aria-labelledby="team-of-the-week-heading">
      <h2 id="team-of-the-week-heading" className="text-3xl font-black tracking-tight text-[#ffe08a] sm:text-4xl">
        Team of the Week
      </h2>
      {exampleNote}
      {lineup}
    </div>
  );
}

function ShirtPlace({ player, fit = false }: { player: PlayerProfile; fit?: boolean }) {
  const name = player.name.trim().split(/\s+/)[0] ?? player.name;
  return (
    <div className={`mx-auto flex h-full min-h-0 w-full flex-col items-center ${fit ? "" : "max-w-[7.5rem]"}`}>
      <FutsalShirt
        number={player.number}
        color={player.shirtColor}
        name={name}
        team={player.team}
        className={fit ? "h-full max-h-full w-auto max-w-full" : "w-full"}
      />
      <p className="mt-0.5 shrink-0 text-center text-[0.6rem] font-semibold uppercase leading-tight tracking-wide text-white/80">{player.team}</p>
    </div>
  );
}

function OpenPlace({ position }: { position: string }) {
  return <p className="pt-6 text-center text-xs font-bold uppercase tracking-[0.16em] text-[#ffe08a]">{position}</p>;
}
