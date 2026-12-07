import { latestResults } from "@/data/demo";
import { SectionHeading } from "@/components/section-heading";

export function LatestResults() {
  return (
    <section className="border-y border-line bg-[#fbfafe]" aria-labelledby="results-heading">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHeading
          id="results-heading"
          eyebrow="Match centre"
          title="Latest results"
          description="Full-time scores will appear here once matches have been played and recorded."
        />
        {latestResults.length === 0 ? (
          <p className="mt-8 rounded-3xl border border-line bg-white px-6 py-8 text-base leading-7 text-muted">
            No results have been added yet.
          </p>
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
