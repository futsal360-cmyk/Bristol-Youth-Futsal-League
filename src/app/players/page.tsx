import type { Metadata } from "next";
import { Suspense } from "react";
import { PlayerProfilePanel } from "@/components/player-profile";
import { PlayersExplorer } from "@/components/players-explorer";
import { players, type PlayerProfile } from "@/data/players";
import { listPublicPlayers } from "@/lib/registrations";

const downendExample: PlayerProfile = {
  id: "example-downend",
  name: "Example",
  team: "Downend u10",
  division: "U11 Gold",
  position: "Ala",
  number: 10,
  shirtColor: "#f97316",
  games: 0,
  goals: 0,
  assists: 0,
  wins: 0,
  mvp: 0,
  cleanSheets: 0,
  form: [],
};

export const metadata: Metadata = {
  title: "Players",
  description:
    "Player profiles for the Bristol Youth Futsal League. Public cards show a child’s first name, team, number, and position.",
};

export default function PlayersPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Players</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-brand sm:text-5xl">
        Player profiles
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
        Registered cards show a child’s first name, team, shirt number, and position. Games, goals, and awards stay at zero until those stats are added.
      </p>
      <div className="mt-10 rounded-[2rem] border border-line bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-deep">Example</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-brand">A Downend player after registration</h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
          This is not a real player. A registered Downend card shows the child’s first name, the Saints badge, and the orange shirt with black trim. Games, goals, and awards stay at zero until those stats are added.
        </p>
        <div className="mt-8">
          <PlayerProfilePanel player={downendExample} registered />
        </div>
      </div>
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
