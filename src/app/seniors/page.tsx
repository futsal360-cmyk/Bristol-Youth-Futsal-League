import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutSenior } from "@/app/login/seniors/actions";
import { seniorPlayers } from "@/data/seniors";
import { readSeniorSession } from "@/lib/seniors";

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
  const senior = await readSeniorSession();
  if (!senior) redirect("/login/seniors");

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Futsal 360</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">Seniors</h1>
          <p className="mt-3 text-base leading-7 text-muted">Signed in as {senior.player}</p>
        </div>
        <form action={signOutSenior}>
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
          Every men’s player is listed. Games, goals, and assists stay at zero until those figures are added.
        </p>
        <div className="mt-4 overflow-x-auto rounded-3xl border border-line bg-white">
          <table className="min-w-[640px] w-full border-collapse text-left text-sm">
            <thead className="bg-brand text-white">
              <tr>
                {["Player", "Games", "Goals", "Assists"].map((heading) => (
                  <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {seniorPlayers.map((player) => (
                <tr
                  key={player}
                  className={`border-t border-line ${player === senior.player ? "bg-accent/10" : "odd:bg-white even:bg-soft"}`}
                >
                  <th scope="row" className="px-4 py-3 font-semibold text-foreground">
                    {player}
                  </th>
                  <td className="px-4 py-3 tabular-nums">0</td>
                  <td className="px-4 py-3 tabular-nums">0</td>
                  <td className="px-4 py-3 tabular-nums">0</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
