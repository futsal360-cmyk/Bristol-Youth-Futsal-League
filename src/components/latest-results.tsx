import Link from "next/link";
import { latestResults } from "@/data/demo";
import { previousDivisions, previousSeason } from "@/data/previous-season";
import { SectionHeading } from "@/components/section-heading";

export function LatestResults() {
  return (
    <section className="border-y border-line bg-soft" aria-labelledby="results-heading">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHeading
          id="results-heading"
          eyebrow="Match centre"
          title="Latest results"
          description="The new season has no scores yet. Division leaders from the Season 2026/27 League Republic tables are listed below. The University league is not included."
        />
        {latestResults.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-line bg-white px-6 py-8">
            <p className="text-base leading-7 text-muted">
              No new-season results have been added yet.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {previousDivisions.map((division) => (
                <li key={division.name} className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
                  <span className="text-sm font-semibold text-muted">{division.name}</span>
                  <span className="text-right text-sm font-semibold text-brand">{division.rows[0]?.team}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/results"
              className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-white transition hover:bg-accent-deep"
            >
              View the {previousSeason.name} tables
            </Link>
          </div>
        ) : (
          <ul className="mt-8 grid gap-4 lg:grid-cols-3">
            {latestResults.map((result) => (
              <li key={`${result.home}-${result.away}`} className="rounded-3xl border border-line bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-deep">
                    Full time
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wide text-brand">
                    {result.ageGroup}
                  </span>
                </div>
                <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <p className="text-base font-semibold text-brand">{result.home}</p>
                  <p className="rounded-2xl bg-brand px-3 py-2 text-lg font-semibold tracking-wide text-white">
                    {result.homeScore}
                    <span className="px-1 text-white/60">–</span>
                    {result.awayScore}
                  </p>
                  <p className="text-right text-base font-semibold text-brand">{result.away}</p>
                </div>
                <p className="mt-6 text-sm text-muted">{result.date}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
