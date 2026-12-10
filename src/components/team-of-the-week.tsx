import { PlayerCard } from "@/components/player-card";
import type { WeekPlace } from "@/lib/team-of-the-week";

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
  const body = (
    <>
      <div className={framed ? "mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20" : ""}>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">This week</p>
        <h2 id="team-of-the-week-heading" className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Team of the Week
        </h2>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-white/70">
          A five-a-side futsal team for {weekLabel}. The places are a pivot, two alas, a fixo and a goalkeeper. Each place goes to the player in that position with the most MVP awards in the week.
        </p>
        <p className="mt-3 text-sm font-semibold uppercase tracking-[0.16em] text-[#f0b45a]">
          {picked === 0 ? "No MVP awards recorded this week" : `${picked} of 5 places filled`}
        </p>
        <ul className="mt-10 grid gap-8 lg:grid-cols-6 lg:gap-x-6 lg:gap-y-2">
          {places.map((place, index) => (
            <li key={`${place.position}-${index}`} className={placeClass[index]}>
              {place.player ? (
                <div>
                  <p className="mb-3 text-center text-sm font-bold uppercase tracking-[0.16em] text-[#f0b45a]">
                    {place.awards} {place.awards === 1 ? "MVP" : "MVPs"} this week
                  </p>
                  <PlayerCard player={place.player} />
                </div>
              ) : (
                <OpenPlace position={place.position} />
              )}
            </li>
          ))}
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
    <div className="relative mx-auto w-full max-w-[19rem]">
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
