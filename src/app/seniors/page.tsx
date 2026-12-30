import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { signOutSenior } from "@/app/login/seniors/actions";
import { PageBand } from "@/components/page-band";
import { SeniorLogo } from "@/components/senior-logo";
import { SeniorsInstallHint } from "@/components/seniors-app";
import { SeniorPlayerHubTabs, SeniorSectionTabs, SeniorSideTabs, SeniorSquadViewTabs, SeniorVeoGames } from "@/components/senior-veo-games";
import { loadSeniorFullGames } from "@/data/senior-veo";
import { loadPackingRecords } from "@/data/senior-leaderboard";
import { compareSnapshot, seniorGoalContext } from "@/data/senior-ratings";
import { SeniorCompare } from "@/components/senior-compare";
import { TeamPackingBoard } from "@/components/team-packing-board";
import { seniorSlug } from "@/data/seniors";
import {
  officialSideRecord,
  playersOnSide,
  profileForSide,
  sideFromQuery,
  sideQuery,
  type SeniorSide,
} from "@/data/senior-teams";
import { loadFullTimeSquad } from "@/lib/fulltime";
import { loadNationalLeague } from "@/lib/national-league";
import { isLeagueAdmin } from "@/lib/clubs";
import { readSeniorAccess, readSeniorSession, seniorHome } from "@/lib/seniors";

export const metadata: Metadata = {
  title: "Futsal 360 Seniors",
  description: "Individual statistics for Futsal 360 senior players.",
  robots: { index: false, follow: false },
};

export default function SeniorsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[]; team?: string | string[]; board?: string | string[]; view?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading seniors…" brand="seniors" full />}>
      <SeniorsHome searchParams={searchParams} />
    </Suspense>
  );
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function teamHref(side: SeniorSide, player: boolean, teamStats = false) {
  const params = new URLSearchParams();
  if (player) params.set("board", "team");
  if (!player && teamStats) params.set("view", "team");
  if (side !== "Seniors") params.set("team", sideQuery(side));
  const query = params.toString();
  return query ? `/seniors?${query}` : "/seniors";
}

async function SeniorsHome({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[]; team?: string | string[]; board?: string | string[]; view?: string | string[] }>;
}) {
  const senior = await readSeniorAccess();
  if (!senior) redirect("/login/seniors");
  const params = await searchParams;
  const playerOnly = !senior.staff && Boolean(senior.player);
  if (playerOnly && one(params.board) !== "team" && one(params.tab) !== "veo") redirect(seniorHome(senior));
  const signedInHere = await readSeniorSession();
  const games = one(params.tab) === "veo";
  const teamStats = !playerOnly && one(params.view) === "team";
  const side = sideFromQuery(one(params.team)) ?? "Seniors";
  const [squad, leagueSquad, packing] = await Promise.all([loadFullTimeSquad(), loadNationalLeague(), loadPackingRecords()]);
  const players = playersOnSide(side, packing.matches, squad, leagueSquad).sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
  const adjusted = (player: string) => profileForSide(player, packing.totals, side);
  const goalsFor = (player: string) => seniorGoalContext(squad, leagueSquad, player, players, side);
  const scorer = players
    .flatMap((player) => {
      const official = officialSideRecord(player, side, squad, leagueSquad);
      const goals = official?.goals ?? 0;
      if (goals <= 0) return [];
      return [{ name: player, href: `/seniors/${seniorSlug(player)}?team=${sideQuery(side)}`, goals, appearances: official?.appearances ?? 0 }];
    })
    .sort((left, right) => right.goals - left.goals || right.appearances - left.appearances || left.name.localeCompare(right.name, "en"))[0];
  const recordNotice =
    squad === null || leagueSquad === null
      ? `${squad === null ? "The National Futsal Series record could not be loaded. " : ""}${leagueSquad === null ? "The National Futsal League statistics could not be loaded. " : ""}Refresh the page to read them again.`
      : null;

  return (
    <PageBand className="seniors-stage youth-pack-stage">
      <div className="youth-pack-card overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] px-3 py-5 shadow-[0_28px_70px_rgba(0,0,0,0.35)] sm:px-8 sm:py-6">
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
        <SeniorSectionTabs
          current={games ? "games" : "stats"}
          statsHref={teamHref(side, false)}
          gamesHref={`/seniors?tab=veo&team=${sideQuery(side)}`}
          youthHref={isLeagueAdmin(senior) ? "/seniors/youth" : undefined}
        />
      )}
      {games ? null : <SeniorSideTabs current={side} hrefFor={(name) => teamHref(name as SeniorSide, playerOnly, teamStats)} />}
      {games || playerOnly ? null : (
        <SeniorSquadViewTabs
          current={teamStats ? "team" : "squad"}
          squadHref={teamHref(side, false)}
          teamHref={teamHref(side, false, true)}
        />
      )}
      {games ? null : (
        <>
          {recordNotice ? <p className="mt-4 rounded-2xl border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-4 py-3 text-sm leading-6 text-[#f3d48a]">{recordNotice}</p> : null}
          {packing.fresh ? null : <p className="mt-4 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm leading-6 text-white/70">The packing sheet could not be loaded. Refresh the page to read it again.</p>}
          <TeamPackingBoard games={packing.matches} side={side} linked={!playerOnly} scorer={scorer ?? null} view={playerOnly ? "full" : teamStats ? "team" : "squad"} />
        </>
      )}
      </div>

      {games ? (
        <SeniorVeoGames games={await loadSeniorFullGames()} />
      ) : senior.staff && teamStats ? (
        <SeniorCompare
          side={side}
          players={players.flatMap((player) => {
            const row = compareSnapshot(player, goalsFor(player), adjusted(player), false);
            return row ? [row] : [];
          })}
        />
      ) : null}
    </PageBand>
  );
}
