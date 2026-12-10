import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageBand } from "@/components/page-band";
import { PlayersExplorer } from "@/components/players-explorer";
import { players } from "@/data/players";
import { memberSignedIn } from "@/lib/parents";
import { loadRecordedResults, playersWithRecordedStats } from "@/data/result-sheet";
import { listPublicPlayers } from "@/lib/registrations";

export const metadata: Metadata = {
  title: "Players",
  description:
    "Player profiles for the Bristol Youth Futsal League. Public cards show a child’s first name, team, number, and position.",
};

export default function PlayersPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading players…" />}>
      <PlayerDirectory />
    </Suspense>
  );
}

async function PlayerDirectory() {
  if (!(await memberSignedIn())) redirect("/login");

  const directory = await listPublicPlayers();
  const recorded = await loadRecordedResults();
  const content =
    directory.source === "error" ? (
      <p className="card px-6 py-8 text-base leading-7 text-muted">
        Registered players could not be loaded. Refresh the page to try again.
      </p>
    ) : directory.source === "sample" ? (
      <PlayersExplorer players={players} registered={false} />
    ) : (
      <PlayersExplorer players={playersWithRecordedStats(directory.players, recorded)} registered />
    );

  return (
    <PageBand>
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Players</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
        Player profiles
      </h1>
      <div className="mt-8">{content}</div>
    </PageBand>
  );
}
