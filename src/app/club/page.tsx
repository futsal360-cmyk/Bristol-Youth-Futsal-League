import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { ClubApprovals } from "@/components/club-approvals";
import { ClubDashboard } from "@/components/club-dashboard";
import { ClubIdentity } from "@/components/club-match-centre";
import { SquadDirectory } from "@/components/squad-directory";
import { MatchFeeLedger } from "@/components/match-fees";
import { SeniorApprovals } from "@/components/senior-approvals";
import { isSeniorStaff } from "@/data/senior-staff";
import { loadUpcomingFixtures } from "@/data/fixture-sheet";
import { loadClubPhotos } from "@/data/league-photos";
import { listPendingSeniors } from "@/lib/seniors";
import { ageGroups, fixturesForTeams, leagueTables, teamNamesForLookup } from "@/data/demo";
import { previousPositionsForTeams, previousResultsForTeams, previousScorersForTeams } from "@/data/previous-season";
import { loadRecordedResults, recordedScorers } from "@/data/result-sheet";
import { pendingMatchesForAdmin, pendingMatchesForTeams } from "@/lib/match-entry";
import { listPendingClubPages, listPendingClubSignups } from "@/lib/club-signups";
import { allRegisteredPlayers, isLeagueAdmin as leagueAdminAccount, listClubAccounts, playersForTeams, readClubSession } from "@/lib/clubs";
import { PageBand } from "@/components/page-band";
import { clubPageAccent } from "@/data/team-kits";
import { clipsForPlayer, loadVeoHighlights } from "@/data/veo-highlights";
import { clubFeeLedgers, loadMatchFeeRecords, loadPaidMatchFees, matchBills, teamPaysMatchFee } from "@/lib/match-fees";
import { completeMatchFeePayment, paymentConfigured } from "@/lib/payments";
import { selectedClubTeam } from "@/lib/club-week";

export const metadata: Metadata = {
  title: "Club",
  description: "Match centre for your club: next match, squad, fixtures, results, and tables.",
  robots: { index: false, follow: false },
};

export default function ClubPage({
  searchParams,
}: {
  searchParams: Promise<{
    seniors?: string | string[];
    club?: string | string[];
    view?: string | string[];
    fee?: string | string[];
    session_id?: string | string[];
    tab?: string | string[];
    team?: string | string[];
  }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading your club…" full />}>
      <ClubHome searchParams={searchParams} />
    </Suspense>
  );
}

async function ClubHome({
  searchParams,
}: {
  searchParams: Promise<{
    seniors?: string | string[];
    club?: string | string[];
    view?: string | string[];
    fee?: string | string[];
    session_id?: string | string[];
    tab?: string | string[];
    team?: string | string[];
  }>;
}) {
  const club = await readClubSession();
  if (!club) redirect("/login");
  const params = await searchParams;
  const seniorsDecision = Array.isArray(params.seniors) ? params.seniors[0] : params.seniors;
  const clubDecision = Array.isArray(params.club) ? params.club[0] : params.club;
  const viewId = Array.isArray(params.view) ? params.view[0] : params.view;
  const feeFlag = Array.isArray(params.fee) ? params.fee[0] : params.fee;
  const sessionId = Array.isArray(params.session_id) ? params.session_id[0] : params.session_id;
  const feeResult = sessionId ? await completeMatchFeePayment(sessionId) : null;
  const isLeagueAdmin = leagueAdminAccount(club);
  const pendingSeniors = isLeagueAdmin ? await listPendingSeniors() : null;
  const pendingClubs = isLeagueAdmin ? await listPendingClubSignups() : null;
  const directory = isLeagueAdmin ? await listClubAccounts() : null;
  const waitingPages = isLeagueAdmin ? await listPendingClubPages() : null;
  const clubLinks = [
    ...(directory ?? []).map((entry) => ({
      key: entry.id,
      name: entry.name,
      waiting: !entry.approved,
      shown: {
        name: entry.name,
        teams: entry.teams,
        approved: entry.approved,
        kitColours: entry.kitColours,
        logoUrl: entry.logoUrl,
      },
    })),
    ...(waitingPages ?? [])
      .filter((page) => !(directory ?? []).some((entry) => entry.name.toLowerCase() === page.name.toLowerCase()))
      .map((page) => ({
        key: `signup:${page.id}`,
        name: page.name,
        waiting: true,
        shown: {
          name: page.name,
          teams: page.teams,
          approved: false,
          kitColours: page.kitColours,
          logoUrl: page.logoUrl,
        },
      })),
  ];
  const viewed = clubLinks.find((entry) => entry.key === viewId) ?? null;
  const shown = viewed?.shown ?? club;
  const tab = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  const teamParam = Array.isArray(params.team) ? params.team[0] : params.team;
  if (isLeagueAdmin && tab === "fees") {
    const { fixtures: allFixtures } = await loadUpcomingFixtures();
    const payments = await loadMatchFeeRecords();
    const ledger = clubFeeLedgers(
      clubLinks.map((entry) => ({
        name: entry.name,
        href: `/club?view=${encodeURIComponent(entry.key)}`,
        waiting: entry.waiting,
        teams: entry.shown.teams,
      })),
      allFixtures,
      payments,
    );
    return (
      <PageBand>
        <AdminHeading name="Match fees" detail="Outstanding balances, and the dates each club has already paid." signOut />
        <AdminTabs current="fees" />
        <MatchFeeLedger clubs={ledger.clubs} unassigned={ledger.unassigned} />
      </PageBand>
    );
  }

  if (isLeagueAdmin && tab === "players") {
    const everyone = await allRegisteredPlayers(true);
    return (
      <PageBand>
        <AdminHeading
          name="Players"
          detail="Every player registered in the league. Choose a team to see just that squad, or edit a player’s name, team, position, shirt number, and parent contact."
        />
        <AdminTabs current="players" />
        <div className="mt-8">
          {everyone === null ? (
            <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
              The player list could not be loaded. Try again in a moment.
            </p>
          ) : everyone.length === 0 ? (
            <p className="text-base text-white/70">No players are registered yet.</p>
          ) : (
            <SquadDirectory players={everyone} showContacts accent={null} filterByTeam canEdit />
          )}
        </div>
      </PageBand>
    );
  }

  const players = await playersForTeams(shown.teams, shown.approved);
  const veoClips = await loadVeoHighlights();
  const highlights = (players ?? []).flatMap((player) =>
    clipsForPlayer(veoClips, player.fullName).map((clip) => ({ ...clip, label: `${clip.kind} · ${player.fullName}` })),
  );
  const { fixtures: sheetFixtures } = await loadUpcomingFixtures();
  const fixtures = fixturesForTeams(shown.teams, sheetFixtures);
  const paidFees = await loadPaidMatchFees();
  const bills = matchBills(shown.teams, fixtures, paidFees);
  const squadNames = teamNamesForLookup(shown.teams);
  const feesWaived = squadNames.length > 0 && squadNames.every((team) => !teamPaysMatchFee(team));
  const pastResults = previousResultsForTeams(shown.teams);
  const divisions = ageGroups.filter((division) =>
    leagueTables[division].some((row) => shown.teams.includes(row.team)),
  );
  const pastPositions = previousPositionsForTeams(shown.teams);
  const recorded = await loadRecordedResults();
  const pending = isLeagueAdmin && !viewed ? await pendingMatchesForAdmin() : await pendingMatchesForTeams(shown.teams);
  const clubNames = new Set(teamNamesForLookup(shown.teams).map((name) => name.toLowerCase()));
  const clubRecorded = recorded.filter(
    (result) => clubNames.has(result.home.toLowerCase()) || clubNames.has(result.away.toLowerCase()),
  );
  const scorers = [
    ...recordedScorers(recorded).filter((scorer) => clubNames.has(scorer.team.toLowerCase())),
    ...previousScorersForTeams(shown.teams),
  ].sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name, "en"));
  const accent = clubPageAccent(shown.teams, shown.kitColours);
  const photos = await loadClubPhotos(shown.teams);
  const selectedTeam = selectedClubTeam(teamParam, shown.teams);
  const feeNotice =
    feeResult?.status === "paid"
      ? `${feeResult.team} is paid for ${feeResult.date}. That covers every game that team plays on the date.`
      : feeFlag === "cancelled"
        ? "The payment was cancelled. The match fee is still due."
        : feeFlag === "unavailable"
          ? "Card payment is not available yet. Nothing has been charged."
          : feeFlag === "paid"
            ? "That match date is already paid."
            : feeFlag === "invalid" || feeFlag === "error" || feeResult?.status === "error" || feeResult?.status === "invalid"
              ? "The match fee could not be taken. Nothing has been marked as paid."
              : undefined;

  return (
    <PageBand accent={accent}>
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div className="min-w-0 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--club,#f3d48a)]">Club</p>
          <h1 className="mt-2 text-4xl font-black uppercase tracking-tight text-white sm:text-5xl">{shown.name}</h1>
          <p className="mt-3 text-base leading-7 text-white/70">
            {viewed
              ? `This is the page ${shown.name} sees. Edit game still changes the score, scorers, MVP, and who played. Confirm a club result before it goes on the tables.`
              : isLeagueAdmin
                ? "League admin. Every team is included until you open a club. Edit game on a fixture or result changes the score, scorers, MVP, and who played. Confirm a club result to publish it."
                : club.teams.length > 1
                  ? "Open Home for this week’s fixtures, payments, and registered players. Choose a team for that squad, fixtures, and results."
                  : club.teams.length > 0
                    ? `Signed in for ${club.teams.join(", ")}. Enter a result from a fixture: score, who played, goal scorers, and MVP. Clubs can edit a game from 7 days before it until 7 days after it. The league confirms it before it goes on the tables.`
                    : "This account is not linked to a team yet."}
          </p>
          {viewed ? (
            <p className="mt-3">
              <Link href="/club" className="text-sm font-semibold text-[var(--club,#f0b45a)] underline-offset-4 hover:underline">
                Back to all clubs
              </Link>
            </p>
          ) : null}
          {shown.kitColours && shown.teams.length > 8 ? (
            <p className="mt-3 text-sm font-semibold text-[var(--club,#f0b45a)]">Kit colours: {shown.kitColours}</p>
          ) : null}
          <form action={signOutClub} className="mt-4">
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition hover:border-white"
            >
              Sign out
            </button>
          </form>
        </div>
        <ClubIdentity teams={selectedTeam ? [selectedTeam] : shown.teams} logoUrl={shown.logoUrl} />
      </div>

      {isLeagueAdmin ? <AdminTabs current="club" /> : null}

      {isLeagueAdmin ? (
        <div className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--club,#f0b45a)]">Clubs</h2>
          {directory === null && waitingPages === null ? (
            <p className="mt-3 text-base text-white/70">The club list could not be loaded. Refresh the page to try again.</p>
          ) : clubLinks.length === 0 ? (
            <p className="mt-3 text-base text-white/70">No clubs have signed up yet.</p>
          ) : (
            <ul className="mt-3 flex flex-wrap gap-2">
              {clubLinks.map((entry) => {
                const open = viewed?.key === entry.key;
                return (
                  <li key={entry.key}>
                    <Link
                      href={`/club?view=${encodeURIComponent(entry.key)}`}
                      aria-current={open ? "page" : undefined}
                      className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${
                        open ? "bg-white text-[#1a1204]" : "bg-white/10 text-white hover:bg-white/15"
                      }`}
                    >
                      {entry.name}
                      {entry.waiting ? " · waiting" : ""}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}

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

      <ClubDashboard
        path="/club"
        extraQuery={viewed ? { view: viewed.key } : undefined}
        name={shown.name}
        teams={shown.teams}
        selectedTeam={selectedTeam}
        players={players}
        fixtures={fixtures}
        recorded={recorded}
        clubRecorded={clubRecorded}
        pastResults={pastResults}
        divisions={divisions}
        pastPositions={pastPositions}
        scorers={scorers}
        bills={bills}
        photos={photos}
        showContacts={shown.approved}
        canRecord={isLeagueAdmin || club.approved}
        adminEntry={isLeagueAdmin}
        pending={pending}
        accent={accent}
        highlights={highlights}
        paymentsReady={paymentConfigured()}
        feesWaived={feesWaived}
        feeNotice={feeNotice}
      />
    </PageBand>
  );
}

function AdminTabs({ current }: { current: "club" | "players" | "fees" }) {
  const item = (on: boolean) =>
    `inline-flex rounded-full px-4 py-2 text-sm font-semibold ${on ? "bg-white text-[#1a1204]" : "bg-white/10 text-white hover:bg-white/15"}`;
  return (
    <nav className="mt-8 flex flex-wrap gap-2" aria-label="Admin">
      <Link href="/club" aria-current={current === "club" ? "page" : undefined} className={item(current === "club")}>
        Club page
      </Link>
      <Link href="/club?tab=players" aria-current={current === "players" ? "page" : undefined} className={item(current === "players")}>
        Players
      </Link>
      <Link href="/club?tab=fees" aria-current={current === "fees" ? "page" : undefined} className={item(current === "fees")}>
        Match fees
      </Link>
      <Link href="/seniors/leaderboard" className={item(false)}>
        Awards cabinet
      </Link>
    </nav>
  );
}

function AdminHeading({ name, detail }: { name: string; detail: string; signOut?: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">League admin</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">{name}</h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-white/70">{detail}</p>
      </div>
      <form action={signOutClub}>
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition hover:border-white"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}
