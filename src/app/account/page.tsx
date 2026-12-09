import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FixtureTicket, ResultTicket } from "@/components/match-ticket";
import { PlayerProfilePanel } from "@/components/player-profile";
import { WatchCamera } from "@/components/watch-camera";
import { signOutParent } from "@/app/login/player/actions";
import { fixturesForTeams, resultsForTeams } from "@/data/demo";
import { registeredPlayerProfile } from "@/data/players";
import { previousResultsForTeams, previousSeason } from "@/data/previous-season";
import { veoUrlFor } from "@/data/match-videos";
import { playersForParent, readParentSession } from "@/lib/parents";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "My player profile",
  description: "Player profile for a signed-in Bristol Youth Futsal League parent.",
};

export default function AccountPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-7xl px-5 py-16 text-base text-muted sm:px-8">Loading your account…</p>}>
      <AccountHome />
    </Suspense>
  );
}

async function AccountHome() {
  const parent = await readParentSession();
  if (!parent) redirect("/login/player");

  const players = await playersForParent(parent.email);
  const teams = players ? [...new Set(players.map((player) => player.team))] : [];
  const fixtures = fixturesForTeams(teams);
  const results = resultsForTeams(teams);
  const pastResults = previousResultsForTeams(teams);

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Parent</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">{parent.name}</h1>
          <p className="mt-3 text-base leading-7 text-muted">Signed in as {parent.email}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/membership"
            className="inline-flex h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-[#1a1a1a] transition hover:bg-accent-deep"
          >
            Register another player
          </Link>
          <form action={signOutParent}>
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center rounded-full border border-line px-5 text-sm font-semibold text-brand transition hover:border-brand"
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
          <p className="text-base leading-7 text-muted">
            No player profile is on this account yet. A profile is added after the {site.membershipPrice} payment succeeds.
          </p>
        ) : (
          <div className="grid gap-10">
            {players.map((player) => (
              <PlayerProfilePanel
                key={player.id}
                player={registeredPlayerProfile({
                  id: player.id,
                  name: player.firstName.trim().split(/\s+/)[0] || player.fullName,
                  team: player.team,
                  division: player.division,
                  position: player.position,
                  number: player.number,
                })}
                registered
              />
            ))}
          </div>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Fixtures</h2>
        {fixtures.length === 0 ? (
          <p className="mt-4 text-base text-muted">No fixtures have been added for these teams yet.</p>
        ) : (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {fixtures.map((fixture) => (
              <FixtureTicket
                key={`${fixture.home}-${fixture.away}-${fixture.kickOff}`}
                ageGroup={fixture.ageGroup}
                home={fixture.home}
                away={fixture.away}
                when={`${fixture.date} · ${fixture.kickOff}`}
              />
            ))}
          </ul>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Results</h2>
        {results.length === 0 ? (
          <p className="mt-4 text-base text-muted">No Winter League results have been added for these teams yet.</p>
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
        <h3 className="mt-8 text-lg font-semibold text-brand">{previousSeason.name}</h3>
        {pastResults.length === 0 ? (
          <p className="mt-4 text-base text-muted">None of these teams have {previousSeason.name} results linked yet.</p>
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
                  camera={watch ? <WatchCamera href={watch} home={result.home} away={result.away} tone="orange" /> : undefined}
                />
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

