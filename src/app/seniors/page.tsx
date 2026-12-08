import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { signOutSenior } from "@/app/login/seniors/actions";
import { SeniorLogo } from "@/components/senior-logo";
import { seniorPlayers, seniorSlug } from "@/data/seniors";
import { fullTimeRecord, loadFullTimeSquad } from "@/lib/fulltime";
import { leagueTotal, loadNationalLeague, nationalLeagueRecord } from "@/lib/national-league";
import { readSeniorAccess, readSeniorSession } from "@/lib/seniors";

export const metadata: Metadata = {
  title: "Futsal 360 Seniors",
  description: "Individual statistics for Futsal 360 men’s players.",
};

export default function SeniorsPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-7xl px-5 py-16 text-base text-muted sm:px-8">Loading seniors…</p>}>
      <SeniorsHome />
    </Suspense>
  );
}

async function SeniorsHome() {
  const senior = await readSeniorAccess();
  if (!senior) redirect("/login/seniors");
  const signedInHere = await readSeniorSession();
  const [squad, leagueSquad] = await Promise.all([loadFullTimeSquad(), loadNationalLeague()]);
  const players = [...seniorPlayers].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));

  return (
    <section className="f360 mx-auto w-full max-w-7xl px-5 py-16 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
          <SeniorLogo className="h-24 w-24 sm:h-28 sm:w-28" />
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Futsal 360</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">Seniors</h1>
            <p className="mt-3 text-base leading-7 text-muted">
              Signed in as {senior.staff ? senior.email : senior.player}
            </p>
          </div>
        </div>
        <form action={signedInHere ? signOutSenior : signOutClub}>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-full border border-line px-5 text-sm font-semibold text-brand transition hover:border-brand"
          >
            Sign out
          </button>
        </form>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Player statistics</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Open a name to see that player’s page. Series figures are read from the National Futsal Series, and league figures from the National Futsal League, each time this list opens.
        </p>
        <div className="mt-4 overflow-x-auto rounded-3xl border border-line bg-white">
          <table className="min-w-[760px] w-full border-collapse text-left text-sm">
            <thead className="bg-brand text-white">
              <tr>
                {["Player", "Series apps", "Series goals", "Assists", "League apps", "League goals"].map((heading) => (
                  <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {squad === null || leagueSquad === null ? (
                <tr>
                  <td colSpan={6} className="px-4 py-4 text-amber-950">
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
                return (
                  <tr
                    key={player}
                    className={`border-t border-line ${player === senior.player ? "bg-accent/10" : "odd:bg-white even:bg-soft"}`}
                  >
                    <th scope="row" className="px-4 py-3 font-semibold text-foreground">
                      <Link
                        href={`/seniors/${seniorSlug(player)}`}
                        className="text-brand underline decoration-brand/40 underline-offset-4 hover:decoration-brand"
                      >
                        {player}
                      </Link>
                    </th>
                    <td className="px-4 py-3 tabular-nums">{squad === null ? "—" : record?.appearances ?? 0}</td>
                    <td className="px-4 py-3 tabular-nums">{squad === null ? "—" : record?.goals ?? 0}</td>
                    <td className="px-4 py-3 tabular-nums">{squad === null ? "—" : record?.assists ?? 0}</td>
                    <td className="px-4 py-3 tabular-nums">{leagueSquad === null ? "—" : leagueFigures?.appearances ?? 0}</td>
                    <td className="px-4 py-3 tabular-nums">{leagueSquad === null ? "—" : leagueFigures?.goals ?? 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
