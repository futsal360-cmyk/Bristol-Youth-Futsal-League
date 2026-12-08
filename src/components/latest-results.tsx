import Link from "next/link";
import { latestResults } from "@/data/demo";
import { previousSeason } from "@/data/previous-season";
import { latestPreviousResults } from "@/data/previous-results";
import { SectionHeading } from "@/components/section-heading";

export function LatestResults() {
  return (
    <section className="border-y border-line bg-soft" aria-labelledby="results-heading">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHeading
          id="results-heading"
          eyebrow="Match centre"
          title="Latest results"
          description="The latest scores from the Autumn League. The Winter League has no scores yet, and the University league is not included."
        />
        {latestResults.length === 0 ? (
          <div className="mt-8">
            <ul className="grid gap-4 lg:grid-cols-3">
              {latestPreviousResults(6).map((result) => (
                <li key={result.id} className="rounded-3xl border border-line bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-deep">
                      {result.note === "score" ? "Full time" : result.note === "cancelled" ? "Cancelled" : "Walkover"}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wide text-brand">{result.division}</span>
                  </div>
                  <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <p className="text-base font-semibold text-brand">{result.home}</p>
                    <p className="rounded-2xl bg-brand px-3 py-2 text-lg font-semibold tracking-wide text-white">
                      {result.note === "score" ? (
                        <>
                          {result.homeScore}
                          <span className="px-1 text-white/60">–</span>
                          {result.awayScore}
                        </>
                      ) : result.note === "cancelled" ? (
                        "C"
                      ) : (
                        "W"
                      )}
                    </p>
                    <p className="text-right text-base font-semibold text-brand">{result.away}</p>
                  </div>
                  <p className="mt-6 text-sm text-muted">
                    {result.displayDate} · {result.time}
                  </p>
                </li>
              ))}
            </ul>
            <Link
              href="/results"
              className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-white transition hover:bg-accent-deep"
            >
              View all {previousSeason.name} results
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
