import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { signOutSenior } from "@/app/login/seniors/actions";
import { PageBand } from "@/components/page-band";
import { SeniorLogo } from "@/components/senior-logo";
import { SeniorsInstallHint } from "@/components/seniors-app";
import { SeniorPlayerHubTabs, SeniorSectionTabs, SeniorSideTabs, SeniorVeoGames } from "@/components/senior-veo-games";
import { loadSeniorFullGames } from "@/data/senior-veo";
import { loadPackingRecords } from "@/data/senior-leaderboard";
import { compareSnapshot, ratingGroups, seniorGoalContext, seniorRatings } from "@/data/senior-ratings";
import type { MatchResult } from "@/data/senior-profiles";
import { SeniorCompare } from "@/components/senior-compare";
import { SeniorPlayerTable } from "@/components/senior-player-table";
import { SeniorTeamSummary, type TeamSummary } from "@/components/senior-team-summary";
import { seniorSlug } from "@/data/seniors";
import {
  officialSideRecord,
  playersOnSide,
  averagePackingRating,
  minimumSideGames,
  ratedPackingMatches,
  profileForSide,
  sheetCountsFor,
  sideFromQuery,
  sideQuery,
  type SeniorSide,
  type SideGame,
} from "@/data/senior-teams";
import { loadFullTimeSquad } from "@/lib/fulltime";
import { loadNationalLeague } from "@/lib/national-league";
import { readSeniorAccess, readSeniorSession, seniorHome } from "@/lib/seniors";

export const metadata: Metadata = {
  title: "Futsal 360 Seniors",
  description: "Individual statistics for Futsal 360 senior players.",
  robots: { index: false, follow: false },
};

export default function SeniorsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[]; team?: string | string[]; board?: string | string[] }>;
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

function teamHref(side: SeniorSide, player: boolean) {
  const params = new URLSearchParams();
  if (player) params.set("board", "team");
  if (side !== "Seniors") params.set("team", sideQuery(side));
  const query = params.toString();
  return query ? `/seniors?${query}` : "/seniors";
}

function teamSummary(
  side: SeniorSide,
  players: string[],
  matches: readonly SideGame[],
  squad: Parameters<typeof officialSideRecord>[2],
  leagueSquad: Parameters<typeof officialSideRecord>[3],
): TeamSummary {
  const fixtures = new Map<string, { date: string; opponent: string; result?: MatchResult }>();
  for (const match of matches) {
    if (match.side !== side) continue;
    const key = `${match.date}|${match.opponent ?? ""}`;
    const current = fixtures.get(key);
    if (!current) fixtures.set(key, { date: match.date, opponent: match.opponent ?? "", result: match.result });
    else if (!current.result && match.result) current.result = match.result;
  }
  const ordered = [...fixtures.values()].sort((left, right) => left.date.localeCompare(right.date) || left.opponent.localeCompare(right.opponent, "en"));
  const results = ordered.flatMap((fixture) => (fixture.result ? [fixture.result] : []));
  const ratings = players.flatMap((player) => {
    const average = averagePackingRating(player, side, matches);
    return average == null ? [] : [average];
  });
  const rating = ratings.length === 0 ? null : Math.round((ratings.reduce((sum, value) => sum + value, 0) / ratings.length) * 10) / 10;
  const best = players
    .flatMap((player) => {
      const played = matches.filter((match) => match.side === side && match.name === player).length;
      if (played < minimumSideGames) return [];
      const average = averagePackingRating(player, side, matches);
      if (average == null) return [];
      return [{ name: player, href: `/seniors/${seniorSlug(player)}?team=${sideQuery(side)}`, rating: average, played }];
    })
    .sort((left, right) => right.rating - left.rating || right.played - left.played || left.name.localeCompare(right.name, "en"))[0];
  const scorer = players
    .flatMap((player) => {
      const official = officialSideRecord(player, side, squad, leagueSquad);
      const goals = official?.goals ?? 0;
      if (goals <= 0) return [];
      return [{ name: player, href: `/seniors/${seniorSlug(player)}?team=${sideQuery(side)}`, goals, appearances: official?.appearances ?? 0 }];
    })
    .sort((left, right) => right.goals - left.goals || right.appearances - left.appearances || left.name.localeCompare(right.name, "en"))[0];
  const improved = players
    .flatMap((player) => {
      const rated = ratedPackingMatches(player, side, matches).flatMap((match) =>
        match.rating == null || !match.date ? [] : [{ date: match.date, rating: match.rating }],
      );
      if (rated.length < minimumSideGames) return [];
      const chronological = [...rated].sort((left, right) => left.date.localeCompare(right.date));
      const half = Math.floor(chronological.length / 2);
      const mean = (rows: { rating: number }[]) => rows.reduce((sum, row) => sum + row.rating, 0) / rows.length;
      const change = Math.round((mean(chronological.slice(half)) - mean(chronological.slice(0, half))) * 10) / 10;
      return [{ name: player, href: `/seniors/${seniorSlug(player)}?team=${sideQuery(side)}`, change }];
    })
    .sort((left, right) => right.change - left.change || left.name.localeCompare(right.name, "en"))[0];
  return {
    played: ordered.length,
    won: results.filter((result) => result === "W").length,
    drawn: results.filter((result) => result === "D").length,
    lost: results.filter((result) => result === "L").length,
    rating,
    form: ordered.slice(-5).flatMap((fixture) => (fixture.result ? [fixture.result] : [])),
    best: best ? { name: best.name, href: best.href, rating: best.rating } : null,
    scorer: scorer ? { name: scorer.name, href: scorer.href, goals: scorer.goals } : null,
    improved: improved ? { name: improved.name, href: improved.href, change: improved.change } : null,
  };
}

async function SeniorsHome({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[]; team?: string | string[]; board?: string | string[] }>;
}) {
  const senior = await readSeniorAccess();
  if (!senior) redirect("/login/seniors");
  const params = await searchParams;
  const playerOnly = !senior.staff && Boolean(senior.player);
  if (playerOnly && one(params.board) !== "team" && one(params.tab) !== "veo") redirect(seniorHome(senior));
  const signedInHere = await readSeniorSession();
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
            <SeniorsInstallHint />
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

      {playerOnly ? (
        <SeniorPlayerHubTabs current="team" profileHref={seniorHome(senior)} teamHref={teamHref(side, true)} awardsHref={side === "Seniors" ? "/seniors/leaderboard" : `/seniors/leaderboard?team=${sideQuery(side)}`} />
      ) : (
        <SeniorSectionTabs current={games ? "games" : "stats"} statsHref={teamHref(side, false)} gamesHref={`/seniors?tab=veo&team=${sideQuery(side)}`} />
      )}
      {games ? null : <SeniorSideTabs current={side} hrefFor={(name) => teamHref(name as SeniorSide, playerOnly)} />}
      {games ? null : <SeniorTeamSummary summary={teamSummary(side, players, packing.matches, squad, leagueSquad)} linked={!playerOnly} />}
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
          linked={!playerOnly}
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
