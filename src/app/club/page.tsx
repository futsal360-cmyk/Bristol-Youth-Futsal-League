import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { ClubApprovals } from "@/components/club-approvals";
import { DivisionName } from "@/components/division-name";
import { SeniorApprovals } from "@/components/senior-approvals";
import { isSeniorStaff } from "@/data/senior-staff";
import { site } from "@/data/site";
import { fixtureRecordKey, loadUpcomingFixtures } from "@/data/fixture-sheet";
import { listPendingSeniors } from "@/lib/seniors";
import {
  ageGroups,
  fixtureWhen,
  fixturesForTeams,
  goalDifference,
  leagueTables,
  points,
  sortedStandings,
  teamNamesForLookup,
  type AgeGroup,
} from "@/data/demo";
import { previousPositionsForTeams, previousResultsForTeams, previousScorersForTeams, previousSeason, wonPlayoffFinal } from "@/data/previous-season";
import { loadRecordedResults, recordedScorers, resultNote, standingsWithResults } from "@/data/result-sheet";
import { veoUrlFor } from "@/data/match-videos";
import { listPendingClubSignups } from "@/lib/club-signups";
import { isSiteAdmin, playersForTeams, readClubSession } from "@/lib/clubs";
import {
  differenceClass,
  PointsMark,
  PositionBadge,
  StandingsBoard,
  playoffNote,
  standingsCellClass,
  standingsHeadClass,
  standingRowClass,
  standingsTableClass,
} from "@/components/standings-board";
import { FixtureTicket, ResultTicket } from "@/components/match-ticket";
import { PageBand } from "@/components/page-band";
import { WatchCamera } from "@/components/watch-camera";
import { TeamName } from "@/components/team-name";

export const metadata: Metadata = {
  title: "Club",
  description: "Match centre for your club: next match, squad, fixtures, results, and tables.",
};

export default function ClubPage({
  searchParams,
}: {
  searchParams: Promise<{ seniors?: string | string[]; club?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading your club…" />}>
      <ClubHome searchParams={searchParams} />
    </Suspense>
  );
}

function formatDifference(value: number) {
  if (value > 0) return `+${value}`;
  return String(value);
}

async function ClubHome({
  searchParams,
}: {
  searchParams: Promise<{ seniors?: string | string[]; club?: string | string[] }>;
}) {
  const club = await readClubSession();
  if (!club) redirect("/login");
  const params = await searchParams;
  const seniorsDecision = Array.isArray(params.seniors) ? params.seniors[0] : params.seniors;
  const clubDecision = Array.isArray(params.club) ? params.club[0] : params.club;
  const isLeagueAdmin = isSiteAdmin(club) || club.email.trim().toLowerCase() === site.contact.email;
  const pendingSeniors = isLeagueAdmin ? await listPendingSeniors() : null;
  const pendingClubs = isLeagueAdmin ? await listPendingClubSignups() : null;

  const players = await playersForTeams(club.teams, club.approved);
  const { fixtures: sheetFixtures } = await loadUpcomingFixtures();
  const fixtures = fixturesForTeams(club.teams, sheetFixtures);
  const pastResults = previousResultsForTeams(club.teams);
  const divisions = ageGroups.filter((division) =>
    leagueTables[division].some((row) => club.teams.includes(row.team)),
  );
  const pastPositions = previousPositionsForTeams(club.teams);
  const recorded = await loadRecordedResults();
  const clubNames = new Set(teamNamesForLookup(club.teams).map((name) => name.toLowerCase()));
  const clubRecorded = recorded.filter(
    (result) => clubNames.has(result.home.toLowerCase()) || clubNames.has(result.away.toLowerCase()),
  );
  const latest = clubRecorded[0];
  const latestWatch = latest ? veoUrlFor(latest.id) : null;
  const nextFixture = fixtures[0];
  const scorers = [
    ...recordedScorers(recorded).filter((scorer) => clubNames.has(scorer.team.toLowerCase())),
    ...previousScorersForTeams(club.teams),
  ].sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name, "en"));

  return (
    <PageBand>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Club</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">{club.name}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-white/70">
            {isSiteAdmin(club)
              ? "League admin. Every team is included. Edit game on a fixture or result changes the score, scorers, MVP, and who played."
              : club.teams.length > 0
                ? `Signed in for ${club.teams.join(", ")}.`
                : "This account is not linked to a team yet."}
          </p>
          {club.kitColours ? (
            <p className="mt-3 text-sm font-semibold text-[#f0b45a]">Kit colours: {club.kitColours}</p>
          ) : null}
        </div>
        {club.logoUrl ? (
          <img src={club.logoUrl} alt="" className="h-20 w-20 rounded-2xl bg-white object-contain p-1" />
        ) : null}
        <form action={signOutClub}>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition hover:border-white"
          >
            Sign out
          </button>
        </form>
      </div>

      {seniorsDecision === "approved" ? (
        <p className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
          That Futsal 360 Seniors account can now sign in.
        </p>
      ) : null}
      {seniorsDecision === "declined" ? (
        <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          That Futsal 360 Seniors sign-up was declined.
        </p>
      ) : null}
      {isSeniorStaff(club.email) ? (
        <p className="mt-6">
          <Link
            href="/seniors"
            className="btn h-11 px-5"
          >
            Men’s player statistics
          </Link>
        </p>
      ) : null}
      {clubDecision === "approved" ? (
        <p className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
          That club account is confirmed. They can sign in.
        </p>
      ) : null}
      {clubDecision === "declined" ? (
        <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          That club sign-up was declined.
        </p>
      ) : null}
      {isLeagueAdmin ? <ClubApprovals pending={pendingClubs} failed={pendingClubs === null} /> : null}
      {isLeagueAdmin ? <SeniorApprovals pending={pendingSeniors} failed={pendingSeniors === null} /> : null}

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Match centre</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
          The next game and the latest result for {club.name}.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#f0b45a]">Next match</h3>
            {nextFixture ? (
              <ul className="mt-3">
                <FixtureTicket
                  ageGroup={nextFixture.ageGroup}
                  home={nextFixture.home}
                  away={nextFixture.away}
                  when={fixtureWhen(nextFixture)}
                  recordHref={isSiteAdmin(club) ? `/record?game=${encodeURIComponent(fixtureRecordKey(nextFixture))}` : undefined}
                />
              </ul>
            ) : (
              <p className="mt-3 text-base text-white/70">No fixture is listed for your teams yet.</p>
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#f0b45a]">Latest result</h3>
            {latest ? (
              <ul className="mt-3">
                <ResultTicket
                  division={latest.division}
                  status="Full time"
                  home={latest.home}
                  away={latest.away}
                  score={
                    <>
                      {latest.homeScore}
                      <span className="px-1">–</span>
                      {latest.awayScore}
                    </>
                  }
                  meta={latest.displayDate}
                  note={resultNote(latest)}
                  camera={
                    latestWatch ? (
                      <WatchCamera href={latestWatch} home={latest.home} away={latest.away} tone="orange" />
                    ) : undefined
                  }
                />
              </ul>
            ) : (
              <p className="mt-3 text-base text-white/70">No result has been recorded for your teams yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Squad</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
          {club.approved
            ? "Players registered to your teams. Open a profile for the card and stats. Parent contact details stay on this list."
            : "Players registered to your teams. Parent names, emails, and phone numbers stay hidden until the league confirms this account."}
        </p>
        {players === null ? (
          <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            The squad could not be loaded. Try again in a moment.
          </p>
        ) : players.length === 0 ? (
          <p className="mt-4 text-base text-white/70">No players are registered for your teams yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/10 overflow-hidden rounded-[1.5rem] border border-white/10">
            {players.map((player) => (
              <li key={player.id} className="flex flex-wrap items-center justify-between gap-3 bg-white/5 px-5 py-4">
                <div className="min-w-0">
                  <p className="font-semibold text-white">
                    {player.fullName}
                    <span className="ml-2 text-sm font-medium text-white/55">#{player.number}</span>
                  </p>
                  <p className="mt-1 text-sm text-white/70">
                    <TeamName name={player.team} />
                    <span> · {player.division}</span>
                  </p>
                  {club.approved ? (
                    <p className="mt-1 text-sm leading-6 text-white/70">
                      {player.parentName}
                      {player.parentEmail ? (
                        <>
                          {" "}
                          ·{" "}
                          <a href={`mailto:${player.parentEmail}`} className="font-semibold text-[#f0b45a] underline-offset-4 hover:underline">
                            {player.parentEmail}
                          </a>
                        </>
                      ) : null}
                      {player.parentPhone ? (
                        <>
                          {" "}
                          ·{" "}
                          <a href={`tel:${player.parentPhone.replace(/\s/g, "")}`} className="font-semibold text-[#f0b45a] underline-offset-4 hover:underline">
                            {player.parentPhone}
                          </a>
                        </>
                      ) : null}
                    </p>
                  ) : null}
                </div>
                <Link href={`/players?player=${encodeURIComponent(player.id)}`} className="text-sm font-semibold text-[#f0b45a] underline-offset-4 hover:underline">
                  Profile
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Fixtures</h2>
        {fixtures.length === 0 ? (
          <p className="mt-4 text-base text-white/70">No fixtures have been added for your teams yet.</p>
        ) : (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {fixtures.map((fixture) => (
              <FixtureTicket
                key={`${fixture.date}-${fixture.kickOff}-${fixture.home}-${fixture.away}`}
                ageGroup={fixture.ageGroup}
                home={fixture.home}
                away={fixture.away}
                when={fixtureWhen(fixture)}
                recordHref={isSiteAdmin(club) ? `/record?game=${encodeURIComponent(fixtureRecordKey(fixture))}` : undefined}
              />
            ))}
          </ul>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Recent results</h2>
        <p className="mt-2 text-sm leading-6 text-white/70">
          Scores for your teams. The Veo link for a game sits on that result.
        </p>
        {clubRecorded.length === 0 ? (
          <p className="mt-4 text-base text-white/70">
            No results have been recorded for your teams yet.
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {clubRecorded.map((result) => {
              const watch = veoUrlFor(result.id);
              return (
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
                  recordHref={isSiteAdmin(club) ? `/record?game=${encodeURIComponent(result.key)}` : undefined}
                  camera={
                    watch ? (
                      <WatchCamera href={watch} home={result.home} away={result.away} tone="orange" />
                    ) : (
                      <p className="text-xs text-white/45">Veo link not added yet</p>
                    )
                  }
                />
              );
            })}
          </ul>
        )}
        <h3 className="mt-8 text-lg font-semibold text-white">{previousSeason.name} results</h3>
        {pastResults.length === 0 ? (
          <p className="mt-4 text-base text-white/70">
            None of your teams have {previousSeason.name} results linked yet.
          </p>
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

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">League tables</h2>
        {divisions.length === 0 ? (
          <p className="mt-4 text-base text-white/70">
            None of your teams are in the Winter League tables yet. The public tables are on the{" "}
            <Link href="/league-tables" className="font-semibold text-[#f0b45a] underline">
              league tables page
            </Link>
            .
          </p>
        ) : (
          <div className="mt-4 space-y-8">
            {divisions.map((division) => (
              <DivisionTable key={division} division={division} teams={club.teams} rows={sortedStandings(standingsWithResults(division, recorded))} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Past positions</h2>
        <p className="mt-2 text-sm leading-6 text-white/70">
          Finishing places from the {previousSeason.name} for the sides linked to this account. Older seasons are not on this site.
        </p>
        {pastPositions.length === 0 ? (
          <p className="mt-4 text-base text-white/70">
            None of your teams are linked to a {previousSeason.name} table.
          </p>
        ) : (
          <div className="mt-4">
            <StandingsBoard title="Past positions">
              <table className={`${standingsTableClass} min-w-[640px]`}>
                <thead>
                  <tr className={standingsHeadClass}>
                    {["Pos", "Team", "Division", "P", "GD", "Pts"].map((heading) => (
                      <th key={heading} scope="col" className={`px-4 py-3 ${heading === "Team" || heading === "Division" ? "text-left" : "text-center"}`}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pastPositions.map((place) => (
                    <tr key={`${place.division}-${place.team}`} className={standingRowClass(place.position, place.division)}>
                      <th scope="row" className="px-4 py-3 text-center">
                        <PositionBadge position={place.position} />
                      </th>
                      <td className="px-4 py-3 font-semibold text-white">
                        <TeamName name={place.team} champion={wonPlayoffFinal(place.team)} />
                      </td>
                      <td className="px-4 py-3 text-white/75">{place.division}</td>
                      <td className={standingsCellClass}>{place.played}</td>
                      <td className={differenceClass(place.goalDifference)}>{formatDifference(place.goalDifference)}</td>
                      <td className="px-4 py-3 text-center">
                        <PointsMark value={place.points} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </StandingsBoard>
          </div>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Top goal scorers</h2>
        <p className="mt-2 text-sm leading-6 text-white/70">
          Goal totals for players at your teams. The {previousSeason.name} records team scores only, not who scored.
        </p>
        {scorers.length === 0 ? (
          <p className="mt-4 text-base text-white/70">No goal totals have been recorded for your teams yet.</p>
        ) : (
          <ol className="mt-4 overflow-hidden card">
            {scorers.map((scorer, index) => (
              <li
                key={`${scorer.team}-${scorer.name}`}
                className="flex items-center justify-between gap-4 border-t border-line px-5 py-4 first:border-t-0"
              >
                <p className="font-semibold text-brand">
                  <span className="mr-3 text-muted">{index + 1}</span>
                  {scorer.name}
                  <span className="mt-1 block text-sm font-medium text-muted">
                    {scorer.team} · {scorer.division}
                  </span>
                </p>
                <p className="text-lg font-semibold text-brand">{scorer.goals}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </PageBand>
  );
}

function DivisionTable({ division, teams, rows }: { division: AgeGroup; teams: string[]; rows: ReturnType<typeof sortedStandings> }) {
  const hasResults = rows.some((row) => row.played > 0);

  return (
    <StandingsBoard title={<DivisionName division={division} />} note={hasResults ? playoffNote(division) : undefined}>
      <table className={standingsTableClass}>
        <thead>
          <tr className={standingsHeadClass}>
            {["Pos", "Team", "P", "W", "D", "L", "GD", "Pts"].map((heading) => (
              <th key={heading} scope="col" className={`px-4 py-3 ${heading === "Team" ? "text-left" : "text-center"}`}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const mine = teams.includes(row.team);
            return (
              <tr key={row.team} className={`${standingRowClass(hasResults ? index + 1 : "–", division)} ${mine ? "shadow-[inset_3px_0_0_#fff]" : ""}`}>
                <th scope="row" className="px-4 py-3 text-center">
                  <PositionBadge position={hasResults ? index + 1 : "–"} />
                </th>
                <td className="px-4 py-3 font-semibold text-white">
                  <TeamName name={row.team} champion={wonPlayoffFinal(row.team)} />
                </td>
                <td className={standingsCellClass}>{row.played}</td>
                <td className={standingsCellClass}>{row.won}</td>
                <td className={standingsCellClass}>{row.drawn}</td>
                <td className={standingsCellClass}>{row.lost}</td>
                <td className={differenceClass(goalDifference(row))}>{formatDifference(goalDifference(row))}</td>
                <td className="px-4 py-3 text-center">
                  <PointsMark value={points(row)} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </StandingsBoard>
  );
}
