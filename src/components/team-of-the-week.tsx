import { FutsalShirt } from "@/components/futsal-shirt";
import type { PlayerProfile } from "@/data/players";
import type { WeekPlace } from "@/lib/team-of-the-week";

const examples: { awards: number; player: PlayerProfile }[] = [
  { awards: 2, player: { id: "example-pivot", name: "Alex Example", team: "Futsal 360 U9s", division: "U9/10s", position: "Pivot", number: 9, shirtColor: "#6d28d9", games: 4, goals: 6, assists: 2, wins: 3, mvp: 2, cleanSheets: 0, form: [] } },
  { awards: 3, player: { id: "example-ala-left", name: "Sam Example", team: "Bristol Manor Farm u10", division: "U9/10s", position: "Ala", number: 7, shirtColor: "#d0122d", games: 4, goals: 3, assists: 4, wins: 3, mvp: 3, cleanSheets: 0, form: [] } },
  { awards: 2, player: { id: "example-ala-right", name: "Jordan Example", team: "Clevedon U10s", division: "U10s", position: "Ala", number: 11, shirtColor: "#e6c200", games: 4, goals: 2, assists: 3, wins: 2, mvp: 2, cleanSheets: 0, form: [] } },
  { awards: 1, player: { id: "example-fixo", name: "Riley Example", team: "Downend u10", division: "U10s", position: "Fixo", number: 4, shirtColor: "#f97316", games: 4, goals: 1, assists: 2, wins: 2, mvp: 1, cleanSheets: 0, form: [] } },
  { awards: 2, player: { id: "example-gk", name: "Casey Example", team: "Kings Weston u11", division: "U11 Gold", position: "Goalkeeper", number: 1, shirtColor: "#1a1a1a", games: 4, goals: 0, assists: 0, wins: 3, mvp: 2, cleanSheets: 2, form: [] } },
];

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
  const picked = places.filter((place) => place.player).length;
  const preview = picked === 0;
  const lineup = (
    <ul className={`mx-auto grid grid-cols-6 ${panel ? "mt-5 w-full gap-x-2 gap-y-3" : "mt-8 max-w-3xl gap-x-4 gap-y-6"}`}>
      {places.map((place, index) => {
        const player = place.player ?? (preview ? examples[index].player : null);
        return (
          <li key={`${place.position}-${index}`} className={`min-w-0 ${placeClass[index]}`}>
            {player ? <ShirtPlace player={player} /> : <OpenPlace position={place.position} />}
          </li>
        );
      })}
    </ul>
  );

  if (panel) {
    return (
      <div className="h-full overflow-hidden rounded-[2rem] bg-brand text-white shadow-[0_18px_40px_rgba(5,8,12,0.28)]" aria-labelledby="team-of-the-week-heading">
        <div className="h-2 bg-warm" />
        <div className="px-4 py-6 sm:px-6 sm:py-8">
          <h2 id="team-of-the-week-heading" className="text-center text-3xl font-black tracking-tight text-[#ffe08a] sm:text-4xl">
            Team of the Week
          </h2>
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
      {lineup}
    </div>
  );
}

function ShirtPlace({ player }: { player: PlayerProfile }) {
  const name = player.name.trim().split(/\s+/)[0] ?? player.name;
  return (
    <div className="mx-auto w-full max-w-[7.5rem]">
      <FutsalShirt number={player.number} color={player.shirtColor} name={name} team={player.team} className="w-full" />
      <p className="mt-1 text-center text-[0.65rem] font-semibold uppercase leading-4 tracking-wide text-white/80">{player.team}</p>
    </div>
  );
}

function OpenPlace({ position }: { position: string }) {
  return <p className="pt-6 text-center text-xs font-bold uppercase tracking-[0.16em] text-[#ffe08a]">{position}</p>;
}
