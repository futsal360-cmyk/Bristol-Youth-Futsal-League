import Link from "next/link";
import { latestResults } from "@/data/demo";
import { veoUrlFor } from "@/data/match-videos";
import { previousSeason } from "@/data/previous-season";
import { latestPreviousResults } from "@/data/previous-results";
import { ResultTicket } from "@/components/match-ticket";
import { SectionHeading } from "@/components/section-heading";
import { WatchCamera } from "@/components/watch-camera";
import { memberSignedIn } from "@/lib/parents";

export async function LatestResults() {
  const member = await memberSignedIn();

  return (
    <section className="border-y border-line bg-soft" aria-labelledby="results-heading">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHeading
          id="results-heading"
          eyebrow="Match centre"
          title="Latest results"
        />
        {latestResults.length === 0 ? (
          <div className="mt-8">
            <ul className="grid gap-4 lg:grid-cols-3">
              {latestPreviousResults(7).map((result) => {
                const isFinal = result.stage === "final";
                const video = veoUrlFor(result.id);
                const watch = member && video ? video : null;
                const played = result.note === "score";
                const score = played ? (
                  <>
                    {result.homeScore}
                    <span className="px-1">–</span>
                    {result.awayScore}
                  </>
                ) : result.note === "cancelled" ? (
                  "Cancelled"
                ) : (
                  "Walkover"
                );
                return (
                  <ResultTicket
                    key={result.id}
                    division={result.division}
                    status={isFinal ? "Final" : played ? "Full time" : result.note === "cancelled" ? "Cancelled" : "Walkover"}
                    home={result.home}
                    away={result.away}
                    score={score}
                    quiet={!played}
                    highlight={isFinal}
                    meta={`${result.displayDate}${result.time ? ` · ${result.time}` : ""}`}
                    camera={video ? <WatchCamera href={watch} home={result.home} away={result.away} tone="orange" className="h-7 w-7" /> : undefined}
                  />
                );
              })}
            </ul>
            <Link
              href="/results"
              className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-[#1a1a1a] transition hover:bg-accent-deep"
            >
              View all {previousSeason.name} results
            </Link>
          </div>
        ) : (
          <ul className="mt-8 grid gap-4 lg:grid-cols-3">
            {latestResults.map((result) => (
              <ResultTicket
                key={`${result.home}-${result.away}`}
                division={result.ageGroup}
                status="Full time"
                home={result.home}
                away={result.away}
                score={
                  <>
                    {result.homeScore}
                    <span className="px-1">–</span>
                    {result.awayScore}
                  </>
                }
                meta={result.date}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
