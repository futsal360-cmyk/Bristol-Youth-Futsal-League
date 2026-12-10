import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { ClubApprovals } from "@/components/club-approvals";
import { ClubMatchCentre } from "@/components/club-match-centre";
import { SeniorApprovals } from "@/components/senior-approvals";
import { isSeniorStaff } from "@/data/senior-staff";
import { site } from "@/data/site";
import { loadUpcomingFixtures } from "@/data/fixture-sheet";
import { listPendingSeniors } from "@/lib/seniors";
import { ageGroups, fixturesForTeams, leagueTables, teamNamesForLookup } from "@/data/demo";
import { previousPositionsForTeams, previousResultsForTeams, previousScorersForTeams } from "@/data/previous-season";
import { loadRecordedResults, recordedScorers } from "@/data/result-sheet";
import { listPendingClubSignups } from "@/lib/club-signups";
import { isSiteAdmin, playersForTeams, readClubSession } from "@/lib/clubs";
import { PageBand } from "@/components/page-band";
import { sharedKitAccent } from "@/data/team-kits";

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
  const scorers = [
    ...recordedScorers(recorded).filter((scorer) => clubNames.has(scorer.team.toLowerCase())),
    ...previousScorersForTeams(club.teams),
  ].sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name, "en"));

  return (
    <PageBand accent={sharedKitAccent(club.teams)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--club,#f0b45a)]">Club</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">{club.name}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-white/70">
            {isSiteAdmin(club)
              ? "League admin. Every team is included. Edit game on a fixture or result changes the score, scorers, MVP, and who played."
              : club.teams.length > 0
                ? `Signed in for ${club.teams.join(", ")}.`
                : "This account is not linked to a team yet."}
          </p>
          {club.kitColours && club.teams.length > 8 ? (
            <p className="mt-3 text-sm font-semibold text-[var(--club,#f0b45a)]">Kit colours: {club.kitColours}</p>
          ) : null}
        </div>
        {club.logoUrl && club.teams.length > 8 ? (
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

      <ClubMatchCentre
        name={club.name}
        teams={club.teams}
        players={players}
        fixtures={fixtures}
        recorded={recorded}
        clubRecorded={clubRecorded}
        pastResults={pastResults}
        divisions={divisions}
        pastPositions={pastPositions}
        scorers={scorers}
        showContacts={club.approved}
        canRecord={isSiteAdmin(club)}
        logoUrl={club.logoUrl}
        kitColours={club.kitColours}
      />
    </PageBand>
  );
}
