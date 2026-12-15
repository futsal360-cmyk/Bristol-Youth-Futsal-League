import Link from "next/link";
import { ExamplePlayerCard } from "@/components/example-player-card";
import { site } from "@/data/site";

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

export function MembershipPromo({ showButton = true, lead = false }: { showButton?: boolean; lead?: boolean }) {
  return (
    <section className={lead ? "" : "band-a"} aria-labelledby="membership-heading">
      <div className={lead ? "" : "mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20"}>
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] text-white shadow-[0_28px_70px_rgba(0,0,0,0.35)]">
          <div className="h-1 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
          <div className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-[#e89020]/25 blur-2xl" />
          <div className="relative grid gap-8 px-6 py-10 sm:px-10 sm:py-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,22rem)] lg:grid-rows-[auto_auto_auto] lg:items-center">
            <div className="lg:col-start-1 lg:row-start-1">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">
                {site.season}
              </p>
              <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                <h2 id="membership-heading" className="text-4xl font-black uppercase tracking-tight sm:text-5xl">
                  Futsoul Registration
                </h2>
                <p className="rounded-full bg-[#e8b84a] px-4 py-2 text-xl font-black tracking-tight text-[#1a1204] sm:text-2xl">
                  {site.membershipPrice}
                </p>
              </div>
              <p className="mt-4 max-w-xl text-lg leading-8 text-white/80">
                A personalised player card, season stats, footage and photos for each player.
              </p>
            </div>
            <div className="mx-auto w-full max-w-[22rem] lg:col-start-2 lg:row-span-3 lg:row-start-1">
              <ExamplePlayerCard />
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:col-start-1 lg:row-start-2">
                {includes.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/15 px-4 py-3 text-sm font-semibold leading-6"
                  >
                    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 shrink-0">
                      <circle cx="10" cy="10" r="10" className="fill-[#e8b84a]" />
                      <path
                        d="M5.8 10.3 8.5 13 14.2 7.2"
                        fill="none"
                        stroke="#1a1204"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>{item}</span>
                  </li>
                ))}
            </ul>
            <div className="lg:col-start-1 lg:row-start-3">
              {showButton ? (
                <Link
                  href="/membership"
                  className="inline-flex h-12 w-full items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-[#3b1464] transition duration-200 hover:-translate-y-0.5 hover:bg-[#f6efff] hover:shadow-lg sm:w-auto"
                >
                  New Membership
                </Link>
              ) : (
                <p className="max-w-md text-sm leading-6 text-white/75">
                  The {site.membershipPrice} is paid by card at the end of the form. The player is added after the payment succeeds.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
