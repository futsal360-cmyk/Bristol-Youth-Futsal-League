import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { Suspense } from "react";
import { DivisionChips } from "@/components/division-chips";
import { MatchCentreNav } from "@/components/match-centre-nav";
import { ResultTicket } from "@/components/match-ticket";
import { LeaguePage } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { PreviousSeasonTables } from "@/components/previous-season-tables";
import { WatchCamera } from "@/components/watch-camera";
import { leagueTables, selectedDivision } from "@/data/demo";
import { veoUrlFor, veoUrlsForMember } from "@/data/match-videos";
import { previousDivisionLabel, previousResultsForDivision, previousSeason } from "@/data/previous-season";
import { mvpNote } from "@/data/previous-results";
import { loadRecordedResults, resultNote } from "@/data/result-sheet";
import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { memberSignedIn } from "@/lib/parents";
import { divisionMetadata, redirectDefaultDivision } from "@/lib/division-meta";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}): Promise<Metadata> {
  return divisionMetadata("/results", (await searchParams).division, "results");
}

export default function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  return (
    <LeaguePage>
      <StagePanel>
        <PageHeading kicker="Results" title="Results" />
      </StagePanel>
      <Suspense fallback={<PageSkeleton label="Loading results…" />}>
        <SelectedResults searchParams={searchParams} />
      </Suspense>
      <div className="mt-16">
        <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">{previousSeason.name} tables</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-[#9aa6b6]">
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
  const divisionValue = (await searchParams).division;
  redirectDefaultDivision(divisionValue, "/results");
  const division = selectedDivision(divisionValue);
  const [member, club] = await Promise.all([memberSignedIn(), readClubSession()]);
  const canRecord = isLeagueAdmin(club);
  const recorded = (await loadRecordedResults()).filter((result) => result.division === division);
  const results = previousResultsForDivision(division, leagueTables[division].map((row) => row.team));

  return (
    <>
      <div className="mt-8">
        <MatchCentreNav current="results" division={division} />
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-[#f3d48a]">Division</p>
        <DivisionChips selected={division} path="/results" />
      </div>
      {recorded.length > 0 ? (
        <ul className="mt-8 grid gap-4 lg:grid-cols-2">
          {recorded.map((result) => (
            <ResultTicket
              key={result.id}
              division={result.division}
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
              meta={result.displayDate}
              note={resultNote(result)}
              recordHref={canRecord ? `/record?game=${encodeURIComponent(result.key)}` : undefined}
            />
          ))}
        </ul>
      ) : null}
      {results.length === 0 && recorded.length === 0 ? (
        <p className="mt-8 text-base text-white/70">No results for this division yet.</p>
      ) : results.length > 0 ? (
        <>
        <h2 className="mt-8 text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">{previousSeason.name} results</h2>
        <ul className="mt-4 grid gap-4 lg:grid-cols-2">
          {results.map((result) => {
            const played = result.note === "score";
            const video = veoUrlFor(result.id);
            const watch = member && video ? video : null;
            return (
              <ResultTicket
                key={result.id}
                division={previousDivisionLabel(result.division)}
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
                note={mvpNote(result)}
                camera={video ? <WatchCamera href={watch} home={result.home} away={result.away} tone="orange" /> : undefined}
              />
            );
          })}
        </ul>
        </>
      ) : null}
    </>
  );
}

async function MemberResults() {
  const member = await memberSignedIn();
  return <PreviousSeasonTables videos={veoUrlsForMember(member)} />;
}
