import { leagueStats } from "@/data/demo";

export function LeagueStats() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8" aria-labelledby="league-info-heading">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">
            League information
          </p>
          <h2 id="league-info-heading" className="mt-3 text-3xl font-semibold tracking-tight text-brand sm:text-4xl">
            The competition at a glance
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-6 text-muted">
          The 2026/27 season starts in January 2027. Forty-two sides are entered across seven divisions, and matches played stays at zero until results are added.
        </p>
      </div>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {leagueStats.map((stat) => (
          <li
            key={stat.label}
            className="rounded-3xl border border-line bg-white px-6 py-8 shadow-sm"
          >
            <p className="text-4xl font-semibold tracking-tight text-brand">{stat.value}</p>
            <p className="mt-3 text-sm font-semibold uppercase tracking-[0.14em] text-muted">
              {stat.label}
            </p>
            <div className="mt-6 h-1 w-12 rounded-full bg-accent" />
          </li>
        ))}
      </ul>
    </section>
  );
}
