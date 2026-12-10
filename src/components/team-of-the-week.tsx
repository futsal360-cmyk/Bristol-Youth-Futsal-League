import { PlayerCard } from "@/components/player-card";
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
    <ul className={`mx-auto grid grid-cols-6 ${panel ? "mt-4 max-w-sm gap-x-1 gap-y-1" : "mt-6 max-w-3xl gap-2 lg:gap-x-3 lg:gap-y-1"}`}>
      {places.map((place, index) => {
        const shown = place.player ? { player: place.player, awards: place.awards } : preview ? examples[index] : null;
        return (
          <li key={`${place.position}-${index}`} className={`min-w-0 ${placeClass[index]}`}>
            {shown ? (
              <div>
                <p className={`text-center font-bold uppercase tracking-[0.12em] text-[#ffe08a] ${panel ? "mb-0.5 text-[0.55rem]" : "mb-1 text-[0.65rem]"}`}>
                  {shown.awards} {shown.awards === 1 ? "MVP" : "MVPs"}
                </p>
                <PlayerCard player={shown.player} compact={!panel} mini={panel} />
              </div>
            ) : (
              <OpenPlace position={place.position} mini={panel} />
            )}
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

function OpenPlace({ position, mini = false }: { position: string; mini?: boolean }) {
  return (
    <div className={`relative mx-auto w-full ${mini ? "max-w-[8.75rem]" : "max-w-[12.5rem]"}`}>
      <svg viewBox="0 0 300 430" className="block h-auto w-full opacity-80" aria-hidden="true">
        <path
          d="M20 12h260c12 0 16 8 16 20v286c0 30-26 50-86 74l-48 26c-8 6-20 6-28 0l-48-26c-60-24-86-44-86-74V32c0-12 4-20 16-20z"
          fill="#2b2b2b"
          stroke="#e8a317"
          strokeWidth="3"
          strokeDasharray="8 7"
        />
      </svg>
      <div className="absolute inset-x-[14%] top-[38%] text-center">
        <p className="text-sm font-black uppercase tracking-[0.2em] text-[#f0b45a]">{position}</p>
        <p className="mt-2 text-sm leading-6 text-white/70">Most MVPs in this place</p>
      </div>
    </div>
  );
}
