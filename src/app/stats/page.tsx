import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBand } from "@/components/page-band";
import { StatsDashboard } from "@/components/stats-dashboard";
import { previousSeason } from "@/data/previous-season";
import { autumnTeamTotals } from "@/lib/autumn-team-stats";
import { listPublicPlayers } from "@/lib/registrations";

export const metadata: Metadata = {
  title: "Stats",
  description: "Autumn League team goals and defensive records, plus player awards as match stats are added.",
};

export default function StatsPage() {
  return (
    <PageBand>
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">{previousSeason.name}</p>
      <h1 id="stats-heading" className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">Statistics</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-white/70">
        Team goals and defensive records come from {previousSeason.name} matches with a score. Walkovers and the playoff finals are left out. Player lists fill in when match stats are added.
      </p>
      <div className="mt-10">
        <Suspense fallback={<PageSkeleton label="Loading stats…" />}>
          <Dashboard />
        </Suspense>
      </div>
    </PageBand>
  );
}

async function Dashboard() {
  const directory = await listPublicPlayers();
  if (directory.source === "error") {
    return (
      <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
        Stats could not be loaded. Refresh the page to try again.
      </p>
    );
  }
  const totals = autumnTeamTotals();
  const players = directory.source === "registered" ? directory.players : [];
  return (
    <StatsDashboard
      matches={totals.matches}
      goals={totals.goals}
      teams={totals.teams}
      divisions={totals.divisions}
      lines={totals.lines}
      players={players}
    />
  );
}
