import Link from "next/link";
import { latestResults } from "@/data/demo";
import { previousSeason } from "@/data/previous-season";
import { latestPreviousResults } from "@/data/previous-results";
import { SectionHeading } from "@/components/section-heading";
import { TeamName } from "@/components/team-name";

function VideoCamera() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
      <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h7A2.5 2.5 0 0 1 16 7.5V9l4.2-2.1a1 1 0 0 1 1.3.95v8.3a1 1 0 0 1-1.3.95L16 15v1.5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 4 16.5v-9Z" />
    </svg>
  );
}

function Star({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={`fill-brand ${className}`}>
      <path d="M10 1.4 12.2 7l5.8.5-4.4 3.8 1.4 5.7L10 14.2 4.9 17l1.4-5.7L2 7.5 7.8 7 10 1.4Z" />
    </svg>
  );
}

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
              {latestPreviousResults(7).map((result) => {
                const isFinal = result.stage === "final";
                const watch = result.veoUrl?.startsWith("https://") ? result.veoUrl : null;
                const scoreClass = "rounded-2xl bg-brand px-3 py-2 text-lg font-semibold tracking-wide text-white";
                const score = result.note === "score" ? (
                  <>
                    {result.homeScore}
                    <span className="px-1 text-white/60">–</span>
                    {result.awayScore}
                  </>
                ) : result.note === "cancelled" ? (
                  "C"
                ) : (
                  "W"
                );
                return (
                <li
                  key={result.id}
                  className={
                    isFinal
                      ? "rounded-3xl border border-warm bg-warm p-6 shadow-sm"
                      : "rounded-3xl border border-line bg-white p-6 shadow-sm"
                  }
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5">
                      {isFinal ? <Star className="h-3.5 w-3.5" /> : null}
                      <span
                        className={
                          isFinal
                            ? "rounded-full bg-brand px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white"
                            : "rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-deep"
                        }
                      >
                        {isFinal
                          ? "Final"
                          : result.note === "score"
                            ? "Full time"
                            : result.note === "cancelled"
                              ? "Cancelled"
                              : "Walkover"}
                      </span>
                      {isFinal ? <Star className="h-3.5 w-3.5" /> : null}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wide text-brand">{result.division}</span>
                  </div>
                  <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <p className="text-base font-semibold text-brand">
                      <TeamName name={result.home} className="flex-row-reverse" />
                    </p>
                    <div className="flex flex-col items-center gap-2">
                      {watch ? (
                        <a
                          href={watch}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Watch ${result.home} against ${result.away} on Veo`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand text-white transition hover:bg-brand-deep"
                        >
                          <VideoCamera />
                        </a>
                      ) : null}
                      <p className={scoreClass}>{score}</p>
                    </div>
                    <p className="text-right text-base font-semibold text-brand">
                      <TeamName name={result.away} className="justify-end" />
                    </p>
                  </div>
                  {isFinal ? (
                    <p className="mt-4 flex items-center justify-center gap-1.5">
                      <Star className="h-3.5 w-3.5" />
                      <Star className="h-5 w-5" />
                      <Star className="h-3.5 w-3.5" />
                    </p>
                  ) : null}
                  <p className={`mt-6 text-sm ${isFinal ? "text-brand" : "text-muted"}`}>
                    {result.displayDate} · {result.time}
                  </p>
                </li>
                );
              })}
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
                  <p className="text-base font-semibold text-brand">
                    <TeamName name={result.home} className="flex-row-reverse" />
                  </p>
                  <p className="rounded-2xl bg-brand px-3 py-2 text-lg font-semibold tracking-wide text-white">
                    {result.homeScore}
                    <span className="px-1 text-white/60">–</span>
                    {result.awayScore}
                  </p>
                  <p className="text-right text-base font-semibold text-brand">
                    <TeamName name={result.away} />
                  </p>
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
