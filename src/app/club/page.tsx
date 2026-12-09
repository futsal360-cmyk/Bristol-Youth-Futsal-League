import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { ClubApprovals } from "@/components/club-approvals";
import { SeniorApprovals } from "@/components/senior-approvals";
import { isSeniorStaff } from "@/data/senior-staff";
import { site } from "@/data/site";
import { listPendingSeniors } from "@/lib/seniors";
import {
  ageGroups,
  fixturesForTeams,
  goalDifference,
  leagueTables,
  points,
  resultsForTeams,
  sortedStandings,
  type AgeGroup,
} from "@/data/demo";
import { previousPositionsForTeams, previousResultsForTeams, previousScorersForTeams, previousSeason } from "@/data/previous-season";
import { veoUrlFor } from "@/data/match-videos";
import { listPendingClubSignups } from "@/lib/club-signups";
import { playersForTeams, readClubSession } from "@/lib/clubs";
import { PlayerProfilePanel } from "@/components/player-profile";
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
import { TeamName } from "@/components/team-name";
import { registeredPlayerProfile } from "@/data/players";

export const metadata: Metadata = {
  title: "Club",
  description: "Club view of players, fixtures, results, league tables, past positions, and top goal scorers.",
};

export default function ClubPage({
  searchParams,
}: {
  searchParams: Promise<{ seniors?: string | string[]; club?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-7xl px-5 py-16 text-base text-muted sm:px-8">Loading your club…</p>}>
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
  const isLeagueAdmin = club.email.trim().toLowerCase() === site.contact.email;
  const pendingSeniors = isLeagueAdmin ? await listPendingSeniors() : null;
  const pendingClubs = isLeagueAdmin ? await listPendingClubSignups() : null;

  const players = await playersForTeams(club.teams, club.approved);
  const fixtures = fixturesForTeams(club.teams);
  const results = resultsForTeams(club.teams);
  const pastResults = previousResultsForTeams(club.teams);
  const divisions = ageGroups.filter((division) =>
    leagueTables[division].some((row) => club.teams.includes(row.team)),
  );
  const pastPositions = previousPositionsForTeams(club.teams);
  const scorers = previousScorersForTeams(club.teams);

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Club</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">{club.name}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
            {club.teams.length > 0
              ? `Signed in for ${club.teams.join(", ")}.`
              : "This account is not linked to a team yet."}
          </p>
          {club.kitColours ? (
            <p className="mt-3 text-sm font-semibold text-brand">Kit colours: {club.kitColours}</p>
          ) : null}
        </div>
        {club.logoUrl ? (
          <img src={club.logoUrl} alt="" className="h-20 w-20 rounded-2xl bg-white object-contain p-1" />
        ) : null}
        <form action={signOutClub}>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-full border border-line px-5 text-sm font-semibold text-brand transition hover:border-brand"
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
            className="inline-flex h-11 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-deep"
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
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Players</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          {club.approved
            ? "A card for every player registered to your teams. Parent contact details sit with that card."
            : "A card for every player registered to your teams. Parent names, emails, and phone numbers stay hidden until the league confirms this account."}
        </p>
        {players === null ? (
          <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            The player cards could not be loaded. Try again in a moment.
          </p>
        ) : players.length === 0 ? (
          <p className="mt-4 text-base text-muted">No players are registered for your teams yet.</p>
        ) : (
          <div className="mt-8 grid gap-10">
            {players.map((player) => (
              <div key={player.id}>
                <PlayerProfilePanel
                  player={registeredPlayerProfile({
                    id: player.id,
                    name: player.fullName,
                    team: player.team,
                    division: player.division,
                    position: player.position,
                    number: player.number,
                  })}
                  registered
                />
                {club.approved ? (
                  <p className="mt-4 text-sm leading-6 text-muted">
                    Parent: {player.parentName}
                    {player.parentEmail ? (
                      <>
                        {" "}
                        ·{" "}
                        <a href={`mailto:${player.parentEmail}`} className="font-semibold text-brand underline-offset-4 hover:underline">
                          {player.parentEmail}
                        </a>
                      </>
                    ) : null}
                    {player.parentPhone ? (
                      <>
                        {" "}
                        ·{" "}
                        <a href={`tel:${player.parentPhone.replace(/\s/g, "")}`} className="font-semibold text-brand underline-offset-4 hover:underline">
                          {player.parentPhone}
                        </a>
                      </>
                    ) : null}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Fixtures</h2>
        {fixtures.length === 0 ? (
          <p className="mt-4 text-base text-muted">No fixtures have been added for your teams yet.</p>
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
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Recent results</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Scores for your teams. The Veo link for a game sits on that result.
        </p>
        {results.length === 0 ? (
          <p className="mt-4 text-base text-muted">
            No Winter League results have been added for your teams yet.
          </p>
        ) : (
          <ul className="mt-4 overflow-hidden rounded-3xl border border-line bg-white">
            {results.map((result) => {
              const watch = result.veoUrl?.startsWith("https://") ? result.veoUrl : null;
              return (
                <li
                  key={`${result.date}-${result.home}-${result.away}`}
                  className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-4 first:border-t-0"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-accent-deep">{result.ageGroup}</p>
                    <p className="mt-2 text-lg font-semibold text-brand">
                      {result.home} {result.homeScore}
                      <span className="px-1 text-muted">–</span>
                      {result.awayScore} {result.away}
                    </p>
                    <p className="mt-1 text-sm text-muted">{result.date}</p>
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
                  ) : (
                    <p className="text-sm text-muted">Veo link not added yet</p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <h3 className="mt-8 text-lg font-semibold text-brand">{previousSeason.name} results</h3>
        {pastResults.length === 0 ? (
          <p className="mt-4 text-base text-muted">
            None of your teams have {previousSeason.name} results linked yet.
          </p>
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
                <li
                  key={result.id}
                  className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-4 first:border-t-0"
                >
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

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">League tables</h2>
        {divisions.length === 0 ? (
          <p className="mt-4 text-base text-muted">
            None of your teams are in the Winter League tables yet. The public tables are on the{" "}
            <Link href="/league-tables" className="font-semibold text-brand underline">
              league tables page
            </Link>
            .
          </p>
        ) : (
          <div className="mt-4 space-y-8">
            {divisions.map((division) => (
              <DivisionTable key={division} division={division} teams={club.teams} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Past positions</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Finishing places from the {previousSeason.name} for the sides linked to this account. Older seasons are not on this site.
        </p>
        {pastPositions.length === 0 ? (
          <p className="mt-4 text-base text-muted">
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
                        <TeamName name={place.team} />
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
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Top goal scorers</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Goal totals for players at your teams. The {previousSeason.name} records team scores only, not who scored.
        </p>
        {scorers.length === 0 ? (
          <p className="mt-4 text-base text-muted">No goal totals have been recorded for your teams yet.</p>
        ) : (
          <ol className="mt-4 overflow-hidden rounded-3xl border border-line bg-white">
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
    </section>
  );
}

function DivisionTable({ division, teams }: { division: AgeGroup; teams: string[] }) {
  const rows = sortedStandings(leagueTables[division]);
  const hasResults = rows.some((row) => row.played > 0);

  return (
    <StandingsBoard title={division} note={hasResults ? playoffNote(division) : undefined}>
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
                  <TeamName name={row.team} />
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
