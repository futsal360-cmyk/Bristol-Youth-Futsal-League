import { site } from "@/data/site";
import { ExamplePlayerCard } from "@/components/example-player-card";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden text-white lg:aspect-[2400/1299]">
      <img
        src="/photos/hero-frame.jpg"
        alt="A player in a purple Futsoul shirt runs with the ball as two players in orange chase."
        width={2400}
        height={1299}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/15 to-transparent" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 py-10 sm:px-8 lg:absolute lg:inset-0 lg:grid-cols-[minmax(0,1fr)_22rem] lg:px-8 lg:py-10">
        <div className="drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#f0b45a]">
            {site.season} · Starts {site.seasonStart}
          </p>
          <h1 className="mt-3 max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">Bristol Youth Futsal League</h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-white/85 sm:text-lg">{site.tagline}</p>
        </div>
        <div className="mx-auto w-full max-w-[22rem] drop-shadow-[0_18px_30px_rgba(0,0,0,0.45)]">
          <ExamplePlayerCard />
        </div>
      </div>
    </section>
  );
}
