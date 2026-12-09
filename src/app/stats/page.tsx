import type { Metadata } from "next";
import { Suspense } from "react";
import { TeamName } from "@/components/team-name";
import type { PlayerProfile } from "@/data/players";
import { listPublicPlayers } from "@/lib/registrations";

export const metadata: Metadata = {
  title: "Stats",
  description: "Top appearances, MVPs, and top scorers in the Bristol Youth Futsal League.",
};

const boards = [
  { key: "games", title: "Top appearances", detail: "Games played" },
  { key: "mvp", title: "MVPs", detail: "MVP awards" },
  { key: "goals", title: "Top scorers", detail: "Goals" },
] as const;

export default function StatsPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">League</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-brand sm:text-5xl">Stats</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
        Top appearances, MVPs, and top scorers. These lists fill in as match stats are added.
      </p>
      <div className="mt-10">
        <Suspense fallback={<p className="text-base text-muted">Loading stats…</p>}>
          <StatBoards />
        </Suspense>
      </div>
    </section>
  );
}

async function StatBoards() {
  const directory = await listPublicPlayers();
  if (directory.source === "error") {
    return (
      <p className="rounded-3xl border border-line bg-white px-6 py-8 text-base leading-7 text-muted">
        Stats could not be loaded. Refresh the page to try again.
      </p>
    );
  }

  const players = directory.source === "registered" ? directory.players : [];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {boards.map((board) => {
        const rows = leaders(players, board.key);
        return (
          <section key={board.key} className="rounded-[2rem] border border-line bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold tracking-tight text-brand">{board.title}</h2>
            {rows.length === 0 ? (
              <p className="mt-4 text-base leading-7 text-muted">None recorded yet.</p>
            ) : (
              <ol className="mt-5 divide-y divide-line">
                {rows.map((player, index) => (
                  <li key={player.id} className="flex items-center justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-brand">
                        <span className="mr-2 tabular-nums text-muted">{index + 1}</span>
                        {player.name}
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        <TeamName name={player.team} />
                      </p>
                    </div>
                    <p className="text-2xl font-semibold tabular-nums text-brand">{player[board.key]}</p>
                  </li>
                ))}
              </ol>
            )}
            <p className="sr-only">{board.detail}</p>
          </section>
        );
      })}
    </div>
  );
}

function leaders(players: PlayerProfile[], key: "games" | "mvp" | "goals") {
  return players
    .filter((player) => player[key] > 0)
    .sort((a, b) => b[key] - a[key] || a.name.localeCompare(b.name, "en"))
    .slice(0, 10);
}
