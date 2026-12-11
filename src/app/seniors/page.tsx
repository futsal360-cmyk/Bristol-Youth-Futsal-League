import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { signOutSenior } from "@/app/login/seniors/actions";
import { PageBand } from "@/components/page-band";
import { SeniorLogo } from "@/components/senior-logo";
import { SeniorSectionTabs, SeniorVeoGames } from "@/components/senior-veo-games";
import { loadSeniorFullGames } from "@/data/senior-veo";
import { compareSnapshot, ratingGroups, seniorGoalContext, seniorRatings } from "@/data/senior-ratings";
import { RatingNumber } from "@/components/senior-attributes";
import { SeniorCompare } from "@/components/senior-compare";
import { seniorPlayers, seniorSlug } from "@/data/seniors";
import { fullTimeRecord, loadFullTimeSquad } from "@/lib/fulltime";
import { leagueTotal, loadNationalLeague, nationalLeagueRecord } from "@/lib/national-league";
import { readSeniorAccess, readSeniorSession } from "@/lib/seniors";

export const metadata: Metadata = {
  title: "Futsal 360 Seniors",
  description: "Individual statistics for Futsal 360 men’s players.",
};

export default function SeniorsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading seniors…" />}>
      <SeniorsHome searchParams={searchParams} />
    </Suspense>
  );
}

async function SeniorsHome({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const senior = await readSeniorAccess();
  if (!senior) redirect("/login/seniors");
  const signedInHere = await readSeniorSession();
  const tab = (await searchParams).tab;
  const games = (Array.isArray(tab) ? tab[0] : tab) === "veo";
  const [squad, leagueSquad] = await Promise.all([loadFullTimeSquad(), loadNationalLeague()]);
  const players = [...seniorPlayers].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));

  return (
    <PageBand className="seniors-stage">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
          <SeniorLogo className="h-24 w-24 sm:h-28 sm:w-28" />
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Futsal 360</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">Seniors</h1>
            <p className="mt-3 text-base leading-7 text-white/70">
              Signed in as {senior.staff ? senior.email : senior.player}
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

      <SeniorSectionTabs current={games ? "games" : "stats"} statsHref="/seniors" gamesHref="/seniors?tab=veo" />

      {games ? (
        <SeniorVeoGames games={await loadSeniorFullGames()} />
      ) : (
      <div className="mt-8">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Player statistics</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
          Open a name to see that player’s page. Series figures are read from the National Futsal Series, and league figures from the National Futsal League, each time this list opens.
        </p>
        {senior.staff ? (
          <>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#f0b45a]">
              75 is the squad average. Gaps from 75 are shown a little wider, so stronger and weaker players separate. Green is above it, amber is around it, and red is a gap. Shooting also moves by half a point for each goal above or below that average.
            </p>
            <SeniorCompare
              players={players.flatMap((player) => {
                const row = compareSnapshot(player, seniorGoalContext(squad, leagueSquad, player));
                return row ? [row] : [];
              })}
            />
          </>
        ) : null}
        <div className="seniors-panel mt-4 overflow-x-auto card">
          <table className={`${senior.staff ? "min-w-[1080px]" : "min-w-[760px]"} w-full border-collapse text-left text-sm`}>
            <thead className="bg-[#5c2d91] text-white">
              <tr>
                {["Player", ...(senior.staff ? ["OVR", ...ratingGroups.map((group) => group.short)] : []), "NFS Apps", "NFS Goals", "NFL Apps", "NFL Goals"].map((heading) => (
                  <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {squad === null || leagueSquad === null ? (
                <tr>
                  <td colSpan={senior.staff ? 12 : 5} className="px-4 py-4 text-amber-950">
                    {squad === null ? "The National Futsal Series record could not be loaded. " : ""}
                    {leagueSquad === null ? "The National Futsal League statistics could not be loaded. " : ""}
                    Refresh the page to read them again.
                  </td>
                </tr>
              ) : null}
              {players.map((player) => {
                const record = fullTimeRecord(squad, player);
                const league = nationalLeagueRecord(leagueSquad, player);
                const leagueFigures = league ? leagueTotal(league) : null;
                const ratings = senior.staff ? seniorRatings(player, seniorGoalContext(squad, leagueSquad, player)) : null;
                return (
                  <tr
                    key={player}
                    className={`border-t border-[#5c2d91]/15 ${player === senior.player ? "bg-[#5c2d91]/10" : "even:bg-white/35"}`}
                  >
                    <th scope="row" className="px-4 py-3 font-semibold text-foreground">
                      <Link
                        href={`/seniors/${seniorSlug(player)}`}
                        className="text-brand underline decoration-brand/40 underline-offset-4 hover:decoration-brand"
                      >
                        {player}
                      </Link>
                    </th>
                    {ratings ? (
                      <>
                        <td className="px-4 py-3 text-lg">
                          <RatingNumber value={ratings.overall} />
                        </td>
                        {ratingGroups.map((group) => (
                          <td key={group.key} className="px-4 py-3">
                            <RatingNumber value={ratings[group.key]} />
                          </td>
                        ))}
                      </>
                    ) : null}
                    <td className="px-4 py-3 tabular-nums">{squad === null ? "—" : record?.appearances ?? 0}</td>
                    <td className="px-4 py-3 tabular-nums">{squad === null ? "—" : record?.goals ?? 0}</td>
                    <td className="px-4 py-3 tabular-nums">{leagueSquad === null ? "—" : leagueFigures?.appearances ?? 0}</td>
                    <td className="px-4 py-3 tabular-nums">{leagueSquad === null ? "—" : leagueFigures?.goals ?? 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </PageBand>
  );
}
