"use client";

import { useState } from "react";
import Link from "next/link";
import { DivisionName } from "@/components/division-name";
import { ageGroups, type AgeGroup } from "@/data/demo";
import type { PlayerProfile } from "@/data/players";
import { DemoNotice } from "@/components/demo-notice";
import { PlayerCard } from "@/components/player-card";
import { PlayerProfilePanel } from "@/components/player-profile";

export function PlayersExplorer({
  players,
  registered,
  initialPlayerId = "",
  emptyMessage,
}: {
  players: PlayerProfile[];
  registered: boolean;
  initialPlayerId?: string;
  emptyMessage?: string;
}) {
  const groups = ageGroups.filter((group) => players.some((player) => player.division === group));
  const [division, setDivision] = useState<AgeGroup | "All">("All");
  const [team, setTeam] = useState("All");
  const [selectedId, setSelectedId] = useState(
    players.some((player) => player.id === initialPlayerId) ? initialPlayerId : (players[0]?.id ?? ""),
  );
  const inDivision = players.filter((player) => division === "All" || player.division === division);
  const teams = [...new Set(inDivision.map((player) => player.team))].sort((a, b) => a.localeCompare(b, "en"));
  const teamFilter = teams.includes(team) ? team : "All";
  const visible = teamFilter === "All" ? inDivision : inDivision.filter((player) => player.team === teamFilter);
  const selected = visible.find((player) => player.id === selectedId) ?? visible[0];

  if (registered && players.length === 0) {
    return (
      <div className="rounded-[1.5rem] border border-white/10 bg-[#101820] px-6 py-8">
        <p className="text-sm leading-6 text-[#9aa6b6]">
          {emptyMessage ?? "No players have registered yet. After a parent signs up, the card here shows the child’s first name only."}
        </p>
        {emptyMessage ? null : (
          <Link href="/membership" className="mt-6 btn">
            Register a player
          </Link>
        )}
      </div>
    );
  }

  return (
    <div>
      {registered ? null : (
        <DemoNotice detail="These names, numbers, and shirt colours are samples so the card can be reviewed. They are not registered players or real team kits." />
      )}

      <div className="mt-8">
        <p id="player-division-label" className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3d48a]">
          Division
        </p>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-labelledby="player-division-label">
          {(["All", ...groups] as const).map((group) => {
            const selectedGroup = group === division;
            return (
              <button
                key={group}
                type="button"
                aria-pressed={selectedGroup}
                onClick={() => {
                  setDivision(group);
                  setTeam("All");
                }}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  selectedGroup
                    ? "bg-white text-[#1a1204]"
                    : "border border-white/10 bg-[#101820] text-white hover:border-[#e8b84a]/50"
                }`}
              >
                {group === "All" ? "All" : <DivisionName division={group} surface={selectedGroup ? "light" : "dark"} />}
              </button>
            );
          })}
        </div>
        {teams.length > 1 ? (
          <label className="mt-6 block max-w-sm">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3d48a]">Team</span>
            <select
              value={teamFilter}
              onChange={(event) => setTeam(event.target.value)}
              className="mt-3 block w-full rounded-full border border-white/15 bg-[#101820] px-4 py-2 text-sm font-semibold text-white"
            >
              <option value="All">All teams</option>
              {teams.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      {selected ? (
        <div className="mt-10">
          <PlayerProfilePanel player={selected} registered={registered} />
        </div>
      ) : (
        <p className="mt-10 rounded-[1.5rem] border border-white/10 bg-[#101820] px-6 py-8 text-sm leading-6 text-[#9aa6b6]">
          {registered ? "No registered players in this division yet." : "No sample profiles in this division yet."}
        </p>
      )}

      <h2 className="mt-12 text-xs font-bold uppercase tracking-[0.18em] text-[#f3d48a]">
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
