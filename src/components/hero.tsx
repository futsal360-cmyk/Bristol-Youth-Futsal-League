import Link from "next/link";
import { PlayerCard } from "@/components/player-card";
import type { PlayerProfile } from "@/data/players";
import { site } from "@/data/site";

const showcase: PlayerProfile = {
  id: "showcase-player",
  name: "Alex",
  team: "",
  division: "U9",
  position: "Ala",
  number: 10,
  shirtColor: "#2b2b2b",
  games: 8,
  goals: 11,
  assists: 4,
  wins: 5,
  mvp: 2,
  cleanSheets: 1,
  form: ["W", "W", "L", "W", "D"],
};

const includes = [
  "Personalised Player Profile Card",
  "Season & Career Stats",
  "Appearances",
  "Goals",
  "Wins",
  "Player of the Match",
  "Veo Footage",
  "Photos",
];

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
      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 py-8 sm:px-8 lg:absolute lg:inset-0 lg:grid-cols-[minmax(0,1fr)_20rem] lg:px-10 lg:py-8">
        <div className="drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#f0b45a]">
            {site.season} · Starts {site.seasonStart}
          </p>
          <h1 className="mt-3 max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">Bristol Youth Futsal League</h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-white/85 sm:text-lg">{site.tagline}</p>
        </div>
        <aside className="mx-auto w-full max-w-sm overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#5c2d91]/95 text-white shadow-[0_18px_40px_rgba(0,0,0,0.35)] backdrop-blur-sm">
          <div className="h-1.5 bg-[#e89020]" />
          <div className="px-5 py-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#f0b45a]">{site.season}</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight">Futsoul Registration</h2>
              </div>
              <p className="rounded-full bg-[#f0b45a] px-3 py-1 text-xl font-semibold text-[#1a1204]">{site.membershipPrice}</p>
            </div>
            <div className="relative mx-auto mt-3 h-60 w-44 overflow-hidden">
              <div className="absolute left-1/2 top-0 w-[22rem] origin-top -translate-x-1/2 scale-[0.48]">
                <PlayerCard player={showcase} featured kitImage="/example-green-gold.png" crestImage="/logo.png" />
              </div>
            </div>
            <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
              {includes.map((item) => (
                <li key={item} className="flex items-start gap-1.5 text-xs font-semibold leading-4 text-white/90">
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 h-3.5 w-3.5 shrink-0">
                    <circle cx="10" cy="10" r="10" className="fill-[#e89020]" />
                    <path d="M5.8 10.3 8.5 13 14.2 7.2" fill="none" stroke="#1a1204" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/membership"
              className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-[#3b1464] transition duration-200 hover:-translate-y-0.5 hover:bg-[#f6efff]"
            >
              Register a player
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
