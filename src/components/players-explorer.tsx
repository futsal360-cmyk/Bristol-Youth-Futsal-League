"use client";

import { useState } from "react";
import Link from "next/link";
import { ageGroups, type AgeGroup } from "@/data/demo";
import type { PlayerProfile } from "@/data/players";
import { DemoNotice } from "@/components/demo-notice";
import { PlayerCard } from "@/components/player-card";
import { PlayerProfilePanel } from "@/components/player-profile";

export function PlayersExplorer({
  players,
  registered,
}: {
  players: PlayerProfile[];
  registered: boolean;
}) {
  const [division, setDivision] = useState<AgeGroup | "All">("All");
  const [selectedId, setSelectedId] = useState(players[0]?.id ?? "");
  const visible = players.filter((player) => division === "All" || player.division === division);
  const selected = visible.find((player) => player.id === selectedId) ?? visible[0];

  if (registered && players.length === 0) {
    return (
      <div className="rounded-3xl border border-line bg-white px-6 py-8">
        <p className="text-base leading-7 text-muted">
          No players have registered yet. After a parent signs up, the card here shows the child’s first name only.
        </p>
        <Link
          href="/membership"
          className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-white transition hover:bg-accent-deep"
        >
          Register a player
        </Link>
      </div>
    );
  }

  return (
    <div>
      {registered ? (
        <p className="rounded-2xl border border-line bg-white px-4 py-3 text-sm leading-6 text-muted">
          These are registered players. Each card uses the child’s first name. Futsal 360 shirts use the purple and gold kit. Other clubs stay on the plain shirt until their colours are confirmed. Stats stay at zero until results are added.
        </p>
      ) : (
        <DemoNotice detail="These names, numbers, and shirt colours are samples so the card can be reviewed. They are not registered players or real team kits." />
      )}

      <div className="mt-8">
        <p id="player-division-label" className="text-sm font-semibold text-brand">
          Division
        </p>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-labelledby="player-division-label">
          {(["All", ...ageGroups] as const).map((group) => {
            const selectedGroup = group === division;
            return (
              <button
                key={group}
                type="button"
                aria-pressed={selectedGroup}
                onClick={() => setDivision(group)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  selectedGroup
                    ? "bg-brand text-white"
                    : "border border-line bg-white text-brand hover:border-brand"
                }`}
              >
                {group}
              </button>
            );
          })}
        </div>
      </div>

      {selected ? (
        <div className="mt-10">
          <PlayerProfilePanel player={selected} registered={registered} />
        </div>
      ) : (
        <p className="mt-10 rounded-3xl border border-line bg-white px-6 py-8 text-base leading-7 text-muted">
          {registered ? "No registered players in this division yet." : "No sample profiles in this division yet."}
        </p>
      )}

      <h2 className="mt-12 text-2xl font-semibold tracking-tight text-brand">
        {registered ? "Registered players" : "Sample squad"}
      </h2>
      {visible.length === 0 ? null : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((player) => {
            const active = player.id === selected?.id;
            return (
              <li key={player.id}>
                <Link
                  href={`/players/${player.id}`}
                  onMouseEnter={() => setSelectedId(player.id)}
                  onFocus={() => setSelectedId(player.id)}
                  className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
                  aria-current={active ? "page" : undefined}
                >
                  <PlayerCard player={player} featured={active} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
