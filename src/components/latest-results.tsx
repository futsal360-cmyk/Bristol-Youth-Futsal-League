import Link from "next/link";
import { latestResults, leagueTables, type AgeGroup } from "@/data/demo";
import { veoUrlFor } from "@/data/match-videos";
import { previousDivisionLabel, previousResultsForDivision, previousSeason } from "@/data/previous-season";
import { mvpNote } from "@/data/previous-results";
import { loadRecordedResults, resultNote } from "@/data/result-sheet";
import { ResultTicket } from "@/components/match-ticket";
import { SectionHeading } from "@/components/section-heading";
import { WatchCamera } from "@/components/watch-camera";
import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { memberSignedIn } from "@/lib/parents";

export async function LatestResults({
  division,
  embedded = false,
}: {
  division: AgeGroup;
  embedded?: boolean;
}) {
  const [member, club] = await Promise.all([memberSignedIn(), readClubSession()]);
  const canRecord = isLeagueAdmin(club);
  const recorded = (await loadRecordedResults()).filter((result) => result.division === division).slice(0, 6);
  const divisionResults = previousResultsForDivision(division, leagueTables[division].map((row) => row.team)).slice(0, 6);

  const body = (
    <>
        <SectionHeading
          id="results-heading"
          eyebrow="Match centre"
          title="Latest results"
          description={`${previousSeason.name} results for this division.`}
          onDark
        />
        {recorded.length > 0 ? (
          <ul className="mt-8 grid gap-4 lg:grid-cols-3">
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
        {latestResults.length === 0 ? (
          <div className="mt-8">
            {divisionResults.length === 0 ? (
              <p className="text-base text-white/70">No results for this division yet.</p>
            ) : null}
            <ul className="grid gap-4 lg:grid-cols-3">
              {divisionResults.map((result) => {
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
                    division={previousDivisionLabel(result.division)}
                    status={isFinal ? "Final" : played ? "Full time" : result.note === "cancelled" ? "Cancelled" : "Walkover"}
                    home={result.home}
                    away={result.away}
                    score={score}
                    quiet={!played}
                    highlight={isFinal}
                    meta={`${result.displayDate}${result.time ? ` · ${result.time}` : ""}`}
                    note={mvpNote(result)}
                    camera={video ? <WatchCamera href={watch} home={result.home} away={result.away} tone="orange" className="h-7 w-7" /> : undefined}
                  />
                );
              })}
            </ul>
            <Link
              href={`/results?division=${encodeURIComponent(division)}`}
              className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-[#1a1204] transition hover:bg-[#f3d48a]"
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
    </>
  );

  if (embedded) return body;

  return (
    <section className="band-b" aria-labelledby="results-heading">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">{body}</div>
    </section>
  );
}
