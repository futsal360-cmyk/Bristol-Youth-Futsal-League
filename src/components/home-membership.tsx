import Link from "next/link";
import { PlayerCard } from "@/components/player-card";
import type { PlayerProfile } from "@/data/players";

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
  "Personalised Player Profile",
  "Season & Career Statistics",
  "Appearances & Goals",
  "Wins & Match Results",
  "Player of the Match Awards",
  "Achievements & Milestones",
  "Match History & Results",
  "Veo Match Footage (when available)",
  "Photos & Match Highlights (when available)",
];

export function HomeMembership() {
  return (
    <section className="band-a" aria-label="Futsoul registration">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
        <aside className="membership-panel relative mx-auto w-full max-w-3xl overflow-hidden rounded-[1.5rem] border border-white/30 bg-[linear-gradient(155deg,#8d4ec8_0%,#5c2d91_38%,#3d1768_100%)] text-white shadow-[0_18px_40px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.45)]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,rgba(255,255,255,0.42)_0%,rgba(255,255,255,0.12)_16%,transparent_34%,transparent_62%,rgba(255,255,255,0.08)_100%)]" />
          <div aria-hidden="true" className="pointer-events-none absolute -left-10 -top-16 h-36 w-44 rounded-full bg-white/30 blur-2xl" />
          <div className="relative h-1.5 bg-[#e89020]" />
          <div className="relative grid gap-6 px-4 py-5 sm:px-6 sm:py-6 lg:grid-cols-[minmax(0,16.5rem)_minmax(0,1fr)] lg:items-center">
            <div>
              <p className="text-sm font-semibold tracking-tight text-white">Player membership</p>
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-white/70">Example card</p>
              <div className="relative mx-auto mt-2 aspect-[300/430] w-[14rem] overflow-hidden lg:mx-0 lg:w-[16.4rem]">
                <div className="absolute left-0 top-0 w-[22rem] origin-top-left scale-[0.6364] lg:scale-[0.7455]">
                  <PlayerCard player={showcase} featured kitImage="/example-green-gold.webp" crestImage="/logo.webp" level={1} />
                </div>
              </div>
            </div>
            <div>
              <ul role="list" className="grid grid-cols-2 gap-x-2 gap-y-1.5">
                {includes.map((item) => (
                  <li key={item} className="flex items-start gap-1.5 text-xs font-semibold leading-4 text-white/90 sm:text-sm sm:leading-5">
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
                className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-[#3b1464] transition duration-200 hover:-translate-y-0.5 hover:bg-[#f6efff] sm:w-auto sm:px-6"
              >
                Register a player
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
