"use client";

import { useState } from "react";
import { ageGroups, type AgeGroup } from "@/data/demo";
import { players } from "@/data/players";
import { DemoNotice } from "@/components/demo-notice";
import { PlayerCard } from "@/components/player-card";
import { PlayerProfilePanel } from "@/components/player-profile";

export function PlayersExplorer() {
  const [division, setDivision] = useState<AgeGroup | "All">("All");
  const [selectedId, setSelectedId] = useState(players[0].id);
  const visible = players.filter((player) => division === "All" || player.division === division);
  const selected = visible.find((player) => player.id === selectedId) ?? visible[0];

  return (
    <div>
      <DemoNotice detail="These names, numbers, and shirt colours are samples so the card can be reviewed. They are not registered players or real team kits." />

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
          <PlayerProfilePanel player={selected} />
        </div>
      ) : (
        <p className="mt-10 rounded-3xl border border-line bg-white px-6 py-8 text-base leading-7 text-muted">
          No sample profiles in this division yet.
        </p>
      )}

      <h2 className="mt-12 text-2xl font-semibold tracking-tight text-brand">Sample squad</h2>
      {visible.length === 0 ? null : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((player) => {
            const active = player.id === selected?.id;
            return (
              <li key={player.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(player.id)}
                  aria-pressed={active}
                  className="block w-full rounded-[1.75rem] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <PlayerCard player={player} featured={active} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
