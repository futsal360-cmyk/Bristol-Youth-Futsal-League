import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutParent } from "@/app/login/player/actions";
import { fixturesForTeams, resultsForTeams } from "@/data/demo";
import { previousResultsForTeams, previousSeason } from "@/data/previous-season";
import { veoUrlFor } from "@/data/match-videos";
import { playersForParent, readParentSession } from "@/lib/parents";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Your account",
  description: "Parent account for Bristol Youth Futsal League player memberships.",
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
            className="inline-flex h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-deep"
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
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Your players</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          These are the children registered with this email. The public players page still shows the first name only.
        </p>
        {players === null ? (
          <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            Your players could not be loaded. Try again in a moment.
          </p>
        ) : players.length === 0 ? (
          <p className="mt-4 text-base leading-7 text-muted">
            No players are on this account yet. A player is added after the {site.membershipPrice} payment succeeds.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-3xl border border-line bg-white">
            <table className="min-w-[640px] w-full border-collapse text-left text-sm">
              <thead className="bg-brand text-white">
                <tr>
                  {["Player", "Team", "Division", "Position", "No"].map((heading) => (
                    <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {players.map((player) => (
                  <tr key={player.id} className="border-t border-line odd:bg-white even:bg-soft">
                    <th scope="row" className="px-4 py-3 font-semibold text-foreground">
                      {player.fullName}
                    </th>
                    <td className="px-4 py-3">{player.team}</td>
                    <td className="px-4 py-3">{player.division}</td>
                    <td className="px-4 py-3">{player.position}</td>
                    <td className="px-4 py-3 tabular-nums">{player.number}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
              <li key={`${fixture.home}-${fixture.away}-${fixture.kickOff}`} className="rounded-3xl border border-line bg-white p-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-accent-deep">{fixture.ageGroup}</p>
                <p className="mt-3 text-lg font-semibold text-brand">
                  {fixture.home} v {fixture.away}
                </p>
                <p className="mt-2 text-sm text-muted">
                  {fixture.date} · {fixture.kickOff}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Results</h2>
        {results.length === 0 ? (
          <p className="mt-4 text-base text-muted">No Winter League results have been added for these teams yet.</p>
        ) : (
          <ul className="mt-4 overflow-hidden rounded-3xl border border-line bg-white">
            {results.map((result) => (
              <li
                key={`${result.date}-${result.home}-${result.away}`}
                className="border-t border-line px-5 py-4 first:border-t-0"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-accent-deep">{result.ageGroup}</p>
                <p className="mt-2 text-lg font-semibold text-brand">
                  {result.home} {result.homeScore}
                  <span className="px-1 text-muted">–</span>
                  {result.awayScore} {result.away}
                </p>
                <p className="mt-1 text-sm text-muted">{result.date}</p>
              </li>
            ))}
          </ul>
        )}
        <h3 className="mt-8 text-lg font-semibold text-brand">{previousSeason.name}</h3>
        {pastResults.length === 0 ? (
          <p className="mt-4 text-base text-muted">None of these teams have {previousSeason.name} results linked yet.</p>
        ) : (
          <ul className="mt-4 overflow-hidden rounded-3xl border border-line bg-white">
            {pastResults.map((result) => {
              const watch = veoUrlFor(result.id);
              const score =
                result.note === "score"
                  ? `${result.homeScore}–${result.awayScore}`
                  : result.note === "cancelled"
                    ? "Cancelled"
                    : "Walkover";
              return (
                <li key={result.id} className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-4 first:border-t-0">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-accent-deep">
                      {result.division}
                      {result.stage === "final" ? " · Final" : ""}
                    </p>
                    <p className="mt-2 text-lg font-semibold text-brand">
                      {result.home} {score} {result.away}
                    </p>
                    <p className="mt-1 text-sm text-muted">{result.displayDate}</p>
                  </div>
                  {watch ? (
                    <a
                      href={watch}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center rounded-full bg-brand px-4 text-sm font-semibold text-white"
                    >
                      Watch on Veo
                    </a>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
