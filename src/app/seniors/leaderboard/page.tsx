import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { signOutSenior } from "@/app/login/seniors/actions";
import { PageBand } from "@/components/page-band";
import { SeniorLogo } from "@/components/senior-logo";
import { BalanceBoard, FewestNegativesBoard, GoalBoard, MostImprovedBoard, TechniciaBoard } from "@/components/senior-leaderboard";
import { SeniorSectionTabs, SeniorSideTabs } from "@/components/senior-veo-games";
import {
  dribblingLeaderboard,
  fewestNegativesLeaderboard,
  isLeaderboardGoalkeeper,
  mostImprovedLeaderboard,
  isLeaderboardOutfield,
  loadPackingRecords,
  minimumLeaderboardMatches,
  passingLeaderboard,
  techniciaLeaderboard,
  type LeaderboardGroup,
} from "@/data/senior-leaderboard";
import { type SeniorPlayerName } from "@/data/seniors";
import { officialSideRecord, playersOnSide, sheetCountsFor, sideFromQuery, sideQuery, type SeniorSide } from "@/data/senior-teams";
import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { loadFullTimeSquad } from "@/lib/fulltime";
import { loadNationalLeague } from "@/lib/national-league";
import { readSeniorAccess, readSeniorSession } from "@/lib/seniors";

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ group?: string | string[]; team?: string | string[] }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const side = sideFromQuery(one(params.team)) ?? "Seniors";
  const keepers = one(params.group) === "goalkeepers";
  const title = keepers ? `${side} goalkeepers` : `${side} leaderboard`;
  const description = keepers
    ? `${side} goalkeeper appearances and goals for Futsal 360. A player needs three games for this team before these figures are counted.`
    : `${side} goalscorers, passers, and dribblers for Futsal 360. A player needs three games for this team before these figures are counted.`;
  const canonical = leaderboardHref(side, keepers ? "goalkeepers" : "outfield");
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [{ url: "/photos/hero-home.jpg", width: 1600, height: 900, alt: "A Futsoul player in purple runs with the ball during a Bristol youth futsal match." }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/photos/hero-home.jpg"] },
  };
}

export default function SeniorLeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string | string[]; team?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading the leaderboard…" />}>
      <Leaderboard searchParams={searchParams} />
    </Suspense>
  );
}

function leaderboardHref(side: SeniorSide, group: LeaderboardGroup) {
  const params = new URLSearchParams();
  if (side !== "Seniors") params.set("team", sideQuery(side));
  if (group === "goalkeepers") params.set("group", "goalkeepers");
  const query = params.toString();
  return query ? `/seniors/leaderboard?${query}` : "/seniors/leaderboard";
}

async function Leaderboard({
  searchParams,
}: {
  searchParams: Promise<{ group?: string | string[]; team?: string | string[] }>;
}) {
  const params = await searchParams;
  const group: LeaderboardGroup = one(params.group) === "goalkeepers" ? "goalkeepers" : "outfield";
  const side = sideFromQuery(one(params.team)) ?? "Seniors";
  const [senior, signedInHere, club, packing] = await Promise.all([
    readSeniorAccess(),
    readSeniorSession(),
    readClubSession(),
    loadPackingRecords(),
  ]);
  const admin = isLeagueAdmin(club);
  const [squad, leagueSquad] = await Promise.all([loadFullTimeSquad(), loadNationalLeague()]);
  const notice =
    squad === null || leagueSquad === null
      ? `${squad === null ? "The National Futsal Series record could not be loaded. " : ""}${leagueSquad === null ? "The National Futsal League statistics could not be loaded. " : ""}Refresh the page to read them again.`
      : null;
  const roster = playersOnSide(side, packing.matches, squad, leagueSquad);
  const sideTotals = packing.totals.filter((row) => row.side === side);
  const sideMatches = packing.matches.filter((match) => match.side === side);
  const goals = roster
    .flatMap((player) => {
      const official = officialSideRecord(player, side, squad, leagueSquad);
      const sheet = sheetCountsFor(player, packing.matches).get(side) ?? 0;
      if (squad === null && leagueSquad === null && sheet === 0) return [];
      const appearances = Math.max(sheet, official?.appearances ?? 0);
      const scored = official?.goals ?? 0;
      const inGroup = group === "goalkeepers" ? isLeaderboardGoalkeeper(player) : isLeaderboardOutfield(player);
      if (!inGroup || appearances < minimumLeaderboardMatches) return [];
      return [{ name: player as SeniorPlayerName, appearances, goals: scored }];
    })
    .sort((left, right) => right.goals - left.goals || left.appearances - right.appearances || left.name.localeCompare(right.name, "en"));

  return (
    <PageBand className="seniors-stage">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
          <SeniorLogo className="h-24 w-24 sm:h-28 sm:w-28" />
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Futsal 360 Seniors</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">Leaderboard</h1>
          </div>
        </div>
        {signedInHere || club ? (
          <form action={signedInHere ? signOutSenior : signOutClub}>
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition hover:border-white"
            >
              Sign out
            </button>
          </form>
        ) : null}
      </div>

      {senior ? <SeniorSectionTabs current="leaderboard" statsHref={side === "Seniors" ? "/seniors" : `/seniors?team=${sideQuery(side)}`} gamesHref={`/seniors?tab=veo&team=${sideQuery(side)}`} /> : null}
      <SeniorSideTabs current={side} hrefFor={(name) => leaderboardHref(name as SeniorSide, group)} />
      <p className="mt-6 max-w-2xl text-sm leading-6 text-white/70">
        Players need three games for {side} before they are counted. A game for another team is not included in these figures.
      </p>
      {packing.fresh ? null : (
        <p className="mt-6 max-w-2xl text-sm leading-6 text-white/70">
          The stats sheet could not be read just now, so the packing boards for this team are empty until it loads again.
        </p>
      )}
      {admin ? <AdminLeaderboardLink /> : null}
      <GroupTabs current={group} side={side} />

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
        <GoalBoard rows={goals} linked={Boolean(senior)} notice={notice} team={sideQuery(side)} />
        <BalanceBoard title="Best dribblers" skill="dribbles" rows={dribblingLeaderboard(sideTotals, group)} linked={Boolean(senior)} team={sideQuery(side)} />
        <BalanceBoard title="Top passers" skill="passes" rows={passingLeaderboard(sideTotals, group)} linked={Boolean(senior)} team={sideQuery(side)} />
        <FewestNegativesBoard rows={fewestNegativesLeaderboard(sideTotals, group)} linked={Boolean(senior)} team={sideQuery(side)} />
        <MostImprovedBoard rows={mostImprovedLeaderboard(sideMatches, group)} linked={Boolean(senior)} team={sideQuery(side)} />
        <TechniciaBoard rows={techniciaLeaderboard(sideTotals, group)} linked={Boolean(senior)} team={sideQuery(side)} />
      </div>
    </PageBand>
  );
}

function GroupTabs({ current, side }: { current: LeaderboardGroup; side: SeniorSide }) {
  const item = (on: boolean) =>
    `inline-flex rounded-full px-4 py-2 text-sm font-semibold ${on ? "bg-white text-[#1a1204]" : "bg-white/10 text-white hover:bg-white/15"}`;
  return (
    <nav className="mt-8 flex flex-wrap gap-2" aria-label="Leaderboard groups">
      <Link href={leaderboardHref(side, "outfield")} aria-current={current === "outfield" ? "page" : undefined} className={item(current === "outfield")}>
        Outfield
      </Link>
      <Link
        href={leaderboardHref(side, "goalkeepers")}
        aria-current={current === "goalkeepers" ? "page" : undefined}
        className={item(current === "goalkeepers")}
      >
        Goalkeepers
      </Link>
    </nav>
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
