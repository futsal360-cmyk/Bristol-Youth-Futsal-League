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
  0: "lg:col-start-3 lg:col-span-2 lg:row-start-1",
  1: "lg:col-start-1 lg:col-span-2 lg:row-start-2",
  2: "lg:col-start-5 lg:col-span-2 lg:row-start-2",
  3: "lg:col-start-3 lg:col-span-2 lg:row-start-3",
  4: "lg:col-start-3 lg:col-span-2 lg:row-start-4",
};

export function TeamOfTheWeek({
  places,
  weekLabel,
  framed = true,
}: {
  places: WeekPlace[];
  weekLabel: string;
  framed?: boolean;
}) {
  const picked = places.filter((place) => place.player).length;
  const preview = picked === 0;
  const body = (
    <>
      <div className={framed ? "mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-10" : ""}>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">This week</p>
        <h2 id="team-of-the-week-heading" className="mt-2 max-w-3xl text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Team of the Week
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-white/70">
          A five-a-side team for {weekLabel}. Pivot, two alas, fixo and goalkeeper. Each place is the player in that position with the most MVP awards that week.
          {preview ? " The cards below are examples, so you can see the lineup. They are not this week’s awards." : ""}
        </p>
        <ul className="mx-auto mt-6 grid max-w-3xl gap-2 lg:grid-cols-6 lg:gap-x-3 lg:gap-y-1">
          {places.map((place, index) => {
            const shown = place.player ? { player: place.player, awards: place.awards, example: false } : preview ? { ...examples[index], example: true } : null;
            return (
              <li key={`${place.position}-${index}`} className={placeClass[index]}>
                {shown ? (
                  <div>
                    <p className="mb-1 text-center text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[#f0b45a]">
                      {shown.example ? "Example · " : ""}
                      {shown.awards} {shown.awards === 1 ? "MVP" : "MVPs"} this week
                    </p>
                    <PlayerCard player={shown.player} compact />
                  </div>
                ) : (
                  <OpenPlace position={place.position} />
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );

  if (!framed) return <div className="mt-12" aria-labelledby="team-of-the-week-heading">{body}</div>;
  return (
    <section className="band-b" aria-labelledby="team-of-the-week-heading">
      {body}
    </section>
  );
}

function OpenPlace({ position }: { position: string }) {
  return (
    <div className="relative mx-auto w-full max-w-[12.5rem]">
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
