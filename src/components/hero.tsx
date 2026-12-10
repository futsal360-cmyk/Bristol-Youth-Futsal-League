import Link from "next/link";
import { PlayerCard } from "@/components/player-card";
import type { PlayerProfile } from "@/data/players";
import { site } from "@/data/site";

const showcase: PlayerProfile = {
  id: "showcase-player",
  name: "Alex",
  team: "",
  division: "U9/10s",
  position: "Outfielder",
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
    <section className="relative z-0 overflow-hidden text-white lg:aspect-[2400/1299]">
      <img
        src="/photos/hero-frame.jpg"
        alt="A player in a purple Futsoul shirt runs with the ball as two players in orange chase."
        width={2400}
        height={1299}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/25 to-transparent" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 py-8 sm:px-8 lg:absolute lg:inset-0 lg:grid-cols-[minmax(0,1fr)_14.75rem] lg:px-10 lg:py-6 xl:grid-cols-[minmax(0,1fr)_18.75rem] xl:py-8">
        <div className="max-w-2xl [text-shadow:0_2px_0_rgba(0,0,0,0.9),0_6px_18px_rgba(0,0,0,0.85)]">
          <p className="text-[0.72rem] font-black uppercase leading-snug tracking-[0.08em] text-[#f0b45a] sm:text-base sm:tracking-[0.14em]">
            {site.season} · Starts {site.seasonStart}
          </p>
          <h1 className="mt-2 text-5xl font-black leading-[0.9] tracking-tight text-white sm:text-6xl xl:text-7xl">
            Bristol Youth Futsal League
          </h1>
          <p className="mt-4 max-w-lg text-xl font-semibold leading-snug text-[#ffe3a3] sm:text-2xl">{site.tagline}</p>
        </div>
        <aside aria-label="Futsoul registration" className="relative mx-auto w-full max-w-[16.25rem] overflow-hidden rounded-[1.5rem] border border-white/30 bg-[linear-gradient(155deg,#8d4ec8_0%,#5c2d91_38%,#3d1768_100%)] text-white shadow-[0_18px_40px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.45)] lg:max-w-none">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,rgba(255,255,255,0.42)_0%,rgba(255,255,255,0.12)_16%,transparent_34%,transparent_62%,rgba(255,255,255,0.08)_100%)]" />
          <div aria-hidden="true" className="pointer-events-none absolute -left-10 -top-16 h-36 w-44 rounded-full bg-white/30 blur-2xl" />
          <div className="relative h-1.5 bg-[#e89020]" />
          <div className="relative px-3 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="whitespace-nowrap text-sm font-semibold tracking-tight text-white">Player membership</p>
              <p className="shrink-0 rounded-full bg-[#f0b45a] px-2.5 py-1 text-base font-semibold leading-none text-[#1a1204]">{site.membershipPrice}</p>
            </div>
            <div className="relative mx-auto mt-2 aspect-[300/430] w-[14rem] overflow-hidden lg:w-[12.15rem] xl:w-[16.4rem]">
              <div className="absolute left-0 top-0 w-[22rem] origin-top-left scale-[0.6364] lg:scale-[0.5523] xl:scale-[0.7455]">
                <PlayerCard player={showcase} featured kitImage="/example-green-gold.png" crestImage="/logo.png" level={1} />
              </div>
            </div>
            <ul className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1.5">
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
              className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-[#3b1464] transition duration-200 hover:-translate-y-0.5 hover:bg-[#f6efff]"
            >
              Register a player
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
