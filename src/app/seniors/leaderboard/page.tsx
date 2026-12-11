import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { signOutSenior } from "@/app/login/seniors/actions";
import { PageBand } from "@/components/page-band";
import { SeniorLogo } from "@/components/senior-logo";
import { BalanceBoard, FewestNegativesBoard, GoalBoard } from "@/components/senior-leaderboard";
import { SeniorSectionTabs } from "@/components/senior-veo-games";
import { dribblingLeaderboard, fewestNegativesLeaderboard, minimumLeaderboardMatches, passingLeaderboard } from "@/data/senior-leaderboard";
import { seniorPlayers, type SeniorPlayerName } from "@/data/seniors";
import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { fullTimeRecord, loadFullTimeSquad } from "@/lib/fulltime";
import { leagueTotal, loadNationalLeague, nationalLeagueRecord } from "@/lib/national-league";
import { readSeniorAccess, readSeniorSession } from "@/lib/seniors";

export const metadata: Metadata = {
  title: "Seniors leaderboard",
  description: "Top goalscorers, dribblers, and passers for Futsal 360 seniors.",
};

export default function SeniorLeaderboardPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading the leaderboard…" />}>
      <Leaderboard />
    </Suspense>
  );
}

async function Leaderboard() {
  const [senior, signedInHere, club] = await Promise.all([readSeniorAccess(), readSeniorSession(), readClubSession()]);
  const admin = isLeagueAdmin(club);
  if (!senior && !admin) redirect(club ? "/club" : "/login/seniors");
  const [squad, leagueSquad] = await Promise.all([loadFullTimeSquad(), loadNationalLeague()]);
  const notice =
    squad === null || leagueSquad === null
      ? `${squad === null ? "The National Futsal Series record could not be loaded. " : ""}${leagueSquad === null ? "The National Futsal League statistics could not be loaded. " : ""}Refresh the page to read them again.`
      : null;
  const goals = seniorPlayers
    .flatMap((player) => {
      const series = fullTimeRecord(squad, player);
      const league = nationalLeagueRecord(leagueSquad, player);
      const leagueFigures = league ? leagueTotal(league) : null;
      if (squad === null && leagueSquad === null) return [];
      const appearances = (squad === null ? 0 : series?.appearances ?? 0) + (leagueSquad === null ? 0 : leagueFigures?.appearances ?? 0);
      const scored = (squad === null ? 0 : series?.goals ?? 0) + (leagueSquad === null ? 0 : leagueFigures?.goals ?? 0);
      if (appearances < minimumLeaderboardMatches) return [];
      return [{ name: player as SeniorPlayerName, appearances, goals: scored }];
    })
    .sort((left, right) => right.goals - left.goals || left.appearances - right.appearances || left.name.localeCompare(right.name, "en"));

  return (
    <PageBand className="seniors-stage">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
          <SeniorLogo className="h-24 w-24 sm:h-28 sm:w-28" />
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">{admin && !senior ? "League admin" : "Futsal 360"}</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">Leaderboard</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-white/70">
              The top five goalscorers, dribblers, passers, and the players with the fewest negatives. A player needs {minimumLeaderboardMatches} matches to be listed.
            </p>
          </div>
        </div>
        <form action={signedInHere ? signOutSenior : signOutClub}>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition hover:border-white"
          >
            Sign out
          </button>
        </form>
      </div>

      {senior ? <SeniorSectionTabs current="leaderboard" statsHref="/seniors" gamesHref="/seniors?tab=veo" /> : null}
      {admin ? <AdminLeaderboardLink /> : null}

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
        <GoalBoard rows={goals} linked={Boolean(senior)} notice={notice} />
        <BalanceBoard title="Best dribblers" skill="dribbles" rows={dribblingLeaderboard()} linked={Boolean(senior)} />
        <BalanceBoard title="Top passers" skill="passes" rows={passingLeaderboard()} linked={Boolean(senior)} />
        <FewestNegativesBoard rows={fewestNegativesLeaderboard()} linked={Boolean(senior)} />
      </div>
    </PageBand>
  );
}

function AdminLeaderboardLink() {
  return (
    <nav className="mt-8 flex flex-wrap gap-2" aria-label="Admin">
      <Link href="/club" className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
        Club page
      </Link>
      <Link href="/club?tab=players" className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
        Players
      </Link>
      <Link href="/club?tab=fees" className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
        Match fees
      </Link>
      <span className="inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#1a1204]">Leaderboard</span>
    </nav>
  );
}
