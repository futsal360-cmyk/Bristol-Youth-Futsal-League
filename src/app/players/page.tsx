import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PlayersExplorer } from "@/components/players-explorer";
import { players } from "@/data/players";
import { memberSignedIn } from "@/lib/parents";
import { listPublicPlayers } from "@/lib/registrations";

export const metadata: Metadata = {
  title: "Players",
  description:
    "Player profiles for the Bristol Youth Futsal League. Public cards show a child’s first name, team, number, and position.",
};

export default async function PlayersPage() {
  if (!(await memberSignedIn())) redirect("/login");

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Players</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-brand sm:text-5xl">
        Player profiles
      </h1>
      <div className="mt-8">
        <Suspense fallback={<p className="text-base text-muted">Loading players…</p>}>
          <PlayerDirectory />
        </Suspense>
      </div>
    </section>
  );
}

async function PlayerDirectory() {
  const directory = await listPublicPlayers();

  if (directory.source === "error") {
    return (
      <p className="rounded-3xl border border-line bg-white px-6 py-8 text-base leading-7 text-muted">
        Registered players could not be loaded. Refresh the page to try again.
      </p>
    );
  }

  if (directory.source === "sample") {
    return <PlayersExplorer players={players} registered={false} />;
  }

  return <PlayersExplorer players={directory.players} registered />;
}
