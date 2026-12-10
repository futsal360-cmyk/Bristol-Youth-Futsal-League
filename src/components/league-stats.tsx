import Link from "next/link";
import { leagueStats } from "@/data/demo";

export function LeagueStats() {
  return (
    <section className="band-a" aria-labelledby="league-info-heading">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">
          League information
        </p>
        <h2 id="league-info-heading" className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          The competition at a glance
        </h2>
      </div>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {leagueStats.map((stat) => (
          <li
            key={stat.label}
            className="card px-6 py-8"
          >
            <p className="text-4xl font-semibold tracking-tight text-brand">{stat.value}</p>
            <p className="mt-3 text-sm font-semibold uppercase tracking-[0.14em] text-muted">
              {stat.label}
            </p>
            <div className="mt-6 h-1 w-12 rounded-full bg-accent" />
          </li>
        ))}
      </ul>
      <Link href="/stats" className="mt-8 inline-flex text-sm font-semibold text-[#f0b45a] underline-offset-4 hover:underline">
        Autumn League statistics
      </Link>
      </div>
    </section>
  );
}
