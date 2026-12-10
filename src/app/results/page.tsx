import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { Suspense } from "react";
import { DivisionChips } from "@/components/division-chips";
import { ResultTicket } from "@/components/match-ticket";
import { LeaguePage } from "@/components/page-band";
import { PreviousSeasonTables } from "@/components/previous-season-tables";
import { WatchCamera } from "@/components/watch-camera";
import { leagueTables, selectedDivision } from "@/data/demo";
import { veoUrlFor, veoUrlsForMember } from "@/data/match-videos";
import { previousResultsForTeams, previousSeason } from "@/data/previous-season";
import { memberSignedIn } from "@/lib/parents";

export const metadata: Metadata = {
  title: "Results",
};

export default function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  return (
    <LeaguePage>
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Results</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">Results</h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-white/70">
        Recorded matches for the division you select. Winter League games have not been played yet, so these are the {previousSeason.name} results for the teams in that division.
      </p>
      <Suspense fallback={<PageSkeleton label="Loading results…" />}>
        <SelectedResults searchParams={searchParams} />
      </Suspense>
      <div className="mt-16">
        <h2 className="text-2xl font-semibold tracking-tight text-white">{previousSeason.name} tables</h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-white/70">
          The published tables, one autumn division at a time.
        </p>
        <div className="mt-8">
          <Suspense fallback={<PageSkeleton label="Loading the autumn tables…" />}>
            <MemberResults />
          </Suspense>
        </div>
      </div>
    </LeaguePage>
  );
}

async function SelectedResults({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  const division = selectedDivision((await searchParams).division);
  const member = await memberSignedIn();
  const results = previousResultsForTeams(leagueTables[division].map((row) => row.team));

  return (
    <>
      <div className="mt-8">
        <p className="text-sm font-semibold text-[#f0b45a]">Division</p>
        <DivisionChips selected={division} path="/results" />
      </div>
      {results.length === 0 ? (
        <p className="mt-8 text-base text-white/70">No results for this division yet.</p>
      ) : (
        <ul className="mt-8 grid gap-4 lg:grid-cols-2">
          {results.map((result) => {
            const played = result.note === "score";
            const video = veoUrlFor(result.id);
            const watch = member && video ? video : null;
            return (
              <ResultTicket
                key={result.id}
                division={result.division}
                status={result.stage === "final" ? "Final" : played ? "Full time" : result.note === "cancelled" ? "Cancelled" : "Walkover"}
                home={result.home}
                away={result.away}
                quiet={!played}
                highlight={result.stage === "final"}
                score={
                  played ? (
                    <>
                      {result.homeScore}
                      <span className="px-1">–</span>
                      {result.awayScore}
                    </>
                  ) : result.note === "cancelled" ? (
                    "Cancelled"
                  ) : (
                    "Walkover"
                  )
                }
                meta={`${result.displayDate}${result.time ? ` · ${result.time}` : ""}`}
                camera={video ? <WatchCamera href={watch} home={result.home} away={result.away} tone="orange" /> : undefined}
              />
            );
          })}
        </ul>
      )}
    </>
  );
}

async function MemberResults() {
  const member = await memberSignedIn();
  return <PreviousSeasonTables videos={veoUrlsForMember(member)} />;
}
