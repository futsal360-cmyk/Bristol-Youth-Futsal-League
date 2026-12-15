import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { signOutSenior } from "@/app/login/seniors/actions";
import { PageBand } from "@/components/page-band";
import { SeniorLogo } from "@/components/senior-logo";
import { SeniorSectionTabs, SeniorSideTabs, SeniorVeoGames } from "@/components/senior-veo-games";
import { loadSeniorFullGames } from "@/data/senior-veo";
import { loadPackingRecords } from "@/data/senior-leaderboard";
import { compareSnapshot, ratingGroups, seniorGoalContext, seniorRatings } from "@/data/senior-ratings";
import { SeniorCompare } from "@/components/senior-compare";
import { SeniorPlayerTable } from "@/components/senior-player-table";
import { seniorSlug } from "@/data/seniors";
import {
  officialSideRecord,
  playersOnSide,
  averagePackingRating,
  profileForSide,
  sheetCountsFor,
  sideFromQuery,
  sideQuery,
  type SeniorSide,
} from "@/data/senior-teams";
import { loadFullTimeSquad } from "@/lib/fulltime";
import { loadNationalLeague } from "@/lib/national-league";
import { readSeniorAccess, readSeniorSession } from "@/lib/seniors";

export const metadata: Metadata = {
  title: "Futsal 360 Seniors",
  description: "Individual statistics for Futsal 360 senior players.",
  robots: { index: false, follow: false },
};

export default function SeniorsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[]; team?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading seniors…" />}>
      <SeniorsHome searchParams={searchParams} />
    </Suspense>
  );
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function teamHref(side: SeniorSide) {
  return side === "Seniors" ? "/seniors" : `/seniors?team=${sideQuery(side)}`;
}

async function SeniorsHome({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[]; team?: string | string[] }>;
}) {
  const senior = await readSeniorAccess();
  if (!senior) redirect("/login/seniors");
  const signedInHere = await readSeniorSession();
  const params = await searchParams;
  const games = one(params.tab) === "veo";
  const side = sideFromQuery(one(params.team)) ?? "Seniors";
  const [squad, leagueSquad, packing] = await Promise.all([loadFullTimeSquad(), loadNationalLeague(), loadPackingRecords()]);
  const players = playersOnSide(side, packing.matches, squad, leagueSquad).sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
  const adjusted = (player: string) => profileForSide(player, packing.totals, side);
  const goalsFor = (player: string) => seniorGoalContext(squad, leagueSquad, player, players, side);

  return (
    <PageBand className="seniors-stage">
      <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] px-5 py-6 shadow-[0_28px_70px_rgba(0,0,0,0.35)] sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
          <SeniorLogo className="h-20 w-20 sm:h-24 sm:w-24" />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360</p>
            <h1 className="mt-2 text-4xl font-black uppercase tracking-tight text-white sm:text-5xl">Seniors</h1>
            <p className="mt-3 text-sm leading-6 text-[#9aa6b6]">
              Signed in as {senior.staff ? senior.email : senior.player}
            </p>
          </div>
        </div>
        <form action={signedInHere ? signOutSenior : signOutClub}>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-[#1a1204] transition hover:bg-[#f3d48a]"
          >
            Sign out
          </button>
        </form>
      </div>

      <SeniorSectionTabs current={games ? "games" : "stats"} statsHref={teamHref(side)} gamesHref={`/seniors?tab=veo&team=${sideQuery(side)}`} />
      {games ? null : <SeniorSideTabs current={side} hrefFor={(name) => teamHref(name as SeniorSide)} />}
      </div>

      {games ? (
        <SeniorVeoGames games={await loadSeniorFullGames()} />
      ) : (
      <div className="mt-8">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Squad</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-white">{side}</h2>
        {senior.staff ? (
          <>
            <SeniorCompare
              side={side}
              players={players.flatMap((player) => {
                const row = compareSnapshot(player, goalsFor(player), adjusted(player), false);
                return row ? [row] : [];
              })}
            />
          </>
        ) : null}
        <SeniorPlayerTable
          sortable={senior.staff}
          notice={
            squad === null || leagueSquad === null
              ? `${squad === null ? "The National Futsal Series record could not be loaded. " : ""}${leagueSquad === null ? "The National Futsal League statistics could not be loaded. " : ""}Refresh the page to read them again.`
              : null
          }
          columns={[
            { key: "matches", label: "Matches", score: false },
            { key: "rating", label: "Rating", score: false, digits: 1 },
            { key: "apps", label: side === "Seniors" ? "NFS Apps" : "NFL Apps", score: false },
            { key: "goals", label: side === "Seniors" ? "NFS Goals" : "NFL Goals", score: false },
            ...(senior.staff
              ? [{ key: "overall", label: "OVR", score: true }, ...ratingGroups.map((group) => ({ key: group.key, label: group.short, score: true }))]
              : []),
          ]}
          rows={players.map((player) => {
            const official = officialSideRecord(player, side, squad, leagueSquad);
            const ratings = senior.staff ? seniorRatings(player, goalsFor(player), adjusted(player), false) : null;
            const values: Record<string, number | null> = {
              matches: sheetCountsFor(player, packing.matches).get(side) ?? 0,
              rating: averagePackingRating(player, side, packing.matches),
              apps: official ? official.appearances : null,
              goals: official ? official.goals : null,
            };
            if (senior.staff) {
              values.overall = ratings?.overall ?? null;
              for (const group of ratingGroups) values[group.key] = ratings?.[group.key] ?? null;
            }
            return {
              player,
              href: `/seniors/${seniorSlug(player)}?team=${sideQuery(side)}`,
              highlight: player === senior.player,
              values,
            };
          })}
        />
      </div>
      )}
    </PageBand>
  );
}
