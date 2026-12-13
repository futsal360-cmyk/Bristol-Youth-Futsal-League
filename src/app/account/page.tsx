import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FixtureTicket, ResultTicket } from "@/components/match-ticket";
import { PageBand } from "@/components/page-band";
import { CardLevels } from "@/components/card-levels";
import { PlayerProfilePanel } from "@/components/player-profile";
import { WatchCamera } from "@/components/watch-camera";
import { signOutParent } from "@/app/login/player/actions";
import { fixtureWhen, fixturesForTeams, resultsForTeams } from "@/data/demo";
import { fixtureRecordKey, loadUpcomingFixtures } from "@/data/fixture-sheet";
import { isSiteAdmin, readClubSession } from "@/lib/clubs";
import { registeredPlayerProfile } from "@/data/players";
import { loadRecordedResults, playersWithRecordedStats } from "@/data/result-sheet";
import { mvpNote } from "@/data/previous-results";
import { previousResultsForTeams, previousSeason } from "@/data/previous-season";
import { veoUrlFor } from "@/data/match-videos";
import { clipsForPlayer, loadVeoHighlights } from "@/data/veo-highlights";
import { playersForParent, readParentSession } from "@/lib/parents";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "My player profile",
  description: "Player profile for a signed-in Bristol Youth Futsal League parent.",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading your account…" />}>
      <AccountHome />
    </Suspense>
  );
}

async function AccountHome() {
  const [parent, club] = await Promise.all([readParentSession(), readClubSession()]);
  if (!parent) redirect("/login/player");
  const canRecord = isSiteAdmin(club);

  const players = await playersForParent(parent.email);
  const recorded = await loadRecordedResults();
  const highlights = await loadVeoHighlights();
  const teams = players ? [...new Set(players.map((player) => player.team))] : [];
  const { fixtures: sheetFixtures } = await loadUpcomingFixtures();
  const fixtures = fixturesForTeams(teams, sheetFixtures);
  const results = resultsForTeams(teams);
  const pastResults = previousResultsForTeams(teams);

  return (
    <PageBand>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Parent</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">{parent.name}</h1>
          <p className="mt-3 text-base leading-7 text-white/70">Signed in as {parent.email}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/membership"
            className="btn h-11 px-5"
          >
            Register another player
          </Link>
          <form action={signOutParent}>
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition hover:border-white"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>

      <div className="mt-12">
        {players === null ? (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            Your player profile could not be loaded. Try again in a moment.
          </p>
        ) : players.length === 0 ? (
          <p className="text-base leading-7 text-white/70">
            No player profile is on this account yet. A profile is added after the {site.membershipPrice} payment succeeds.
          </p>
        ) : (
          <div className="grid min-w-0 gap-10">
            {playersWithRecordedStats(
              players.map((player) =>
                registeredPlayerProfile({
                  id: player.id,
                  name: player.firstName.trim().split(/\s+/)[0] || player.fullName,
                  team: player.team,
                  division: player.division,
                  position: player.position,
                  number: player.number,
                }),
              ),
              recorded,
            ).map((player) => (
              <PlayerProfilePanel
                key={player.id}
                player={player}
                registered
                clips={clipsForPlayer(highlights, players.find((entry) => entry.id === player.id)?.fullName ?? "")}
              />
            ))}
          </div>
        )}
      </div>

      <CardLevels />

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Fixtures</h2>
        {fixtures.length === 0 ? (
          <p className="mt-4 text-base text-white/70">No fixtures have been added for these teams yet.</p>
        ) : (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {fixtures.map((fixture) => (
              <FixtureTicket
                key={`${fixture.date}-${fixture.kickOff}-${fixture.home}-${fixture.away}`}
                ageGroup={fixture.ageGroup}
                home={fixture.home}
                away={fixture.away}
                when={fixtureWhen(fixture)}
                recordHref={canRecord ? `/record?game=${encodeURIComponent(fixtureRecordKey(fixture))}` : undefined}
              />
            ))}
          </ul>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Results</h2>
        {results.length === 0 ? (
          <p className="mt-4 text-base text-white/70">No Winter League results have been added for these teams yet.</p>
        ) : (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {results.map((result) => (
              <ResultTicket
                key={`${result.date}-${result.home}-${result.away}`}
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
        <h3 className="mt-8 text-lg font-semibold text-white">{previousSeason.name}</h3>
        {pastResults.length === 0 ? (
          <p className="mt-4 text-base text-white/70">None of these teams have {previousSeason.name} results linked yet.</p>
        ) : (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {pastResults.map((result) => {
              const watch = veoUrlFor(result.id);
              const played = result.note === "score";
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
                  meta={result.displayDate}
                  note={mvpNote(result)}
                  camera={watch ? <WatchCamera href={watch} home={result.home} away={result.away} tone="orange" /> : undefined}
                />
              );
            })}
          </ul>
        )}
      </div>
    </PageBand>
  );
}

