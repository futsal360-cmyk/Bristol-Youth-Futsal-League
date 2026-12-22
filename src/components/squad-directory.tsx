"use client";

import { useState } from "react";
import Link from "next/link";
import { AdminPlayerEditor } from "@/components/admin-player-editor";
import { TeamName } from "@/components/team-name";
import { kitAccent } from "@/data/team-kits";
import type { ClubPlayer } from "@/lib/clubs";

export function SquadDirectory({
  players,
  showContacts,
  accent,
  filterByTeam,
  canEdit = false,
}: {
  players: ClubPlayer[];
  showContacts: boolean;
  accent: string | null;
  filterByTeam: boolean;
  canEdit?: boolean;
}) {
  const [team, setTeam] = useState("All");
  const teams = [...new Set(players.map((player) => player.team))].sort((a, b) => a.localeCompare(b, "en"));
  const selected = teams.includes(team) ? team : "All";
  const visible = selected === "All" ? players : players.filter((player) => player.team === selected);

  return (
    <div>
      {filterByTeam && teams.length > 1 ? (
        <label className="mt-4 block max-w-sm">
          <span className="text-sm font-semibold text-[var(--club,#f0b45a)]">Team</span>
          <select
            value={selected}
            onChange={(event) => setTeam(event.target.value)}
            className="mt-2 block w-full rounded-full border border-white/20 bg-white px-4 py-2 text-sm font-semibold text-brand"
          >
            <option value="All">All teams ({players.length})</option>
            {teams.map((name) => (
              <option key={name} value={name}>
                {name} ({players.filter((player) => player.team === name).length})
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <ul className="mt-4 divide-y divide-white/10 overflow-hidden rounded-[1.5rem] border border-white/10">
        {visible.map((player) => (
          <li
            key={player.id}
            className="flex flex-wrap items-center justify-between gap-3 bg-white/5 px-5 py-4"
            style={rowAccent(player.team, accent) ? { boxShadow: `inset 3px 0 0 ${rowAccent(player.team, accent)}` } : undefined}
          >
            <div className="min-w-0">
              <p className="font-semibold text-white">
                {player.fullName}
                <span className="ml-2 text-sm font-medium text-white/55">#{player.number}</span>
              </p>
              <p className="mt-1 text-sm text-white/70">
                <TeamName name={player.team} />
                <span> · {player.division}</span>
              </p>
              {showContacts ? (
                <p className="mt-1 text-sm leading-6 text-white/70">
                  {player.parentName}
                  {player.parentEmail ? (
                    <>
                      {" "}
                      ·{" "}
                      <a href={`mailto:${player.parentEmail}`} className="font-semibold text-[var(--club,#f0b45a)] underline-offset-4 hover:underline">
                        {player.parentEmail}
                      </a>
                    </>
                  ) : null}
                  {player.parentPhone ? (
                    <>
                      {" "}
                      ·{" "}
                      <a href={`tel:${player.parentPhone.replace(/\s/g, "")}`} className="font-semibold text-[var(--club,#f0b45a)] underline-offset-4 hover:underline">
                        {player.parentPhone}
                      </a>
                    </>
                  ) : null}
                </p>
              ) : null}
            </div>
            <Link href={`/players?player=${encodeURIComponent(player.id)}`} className="text-sm font-semibold text-[var(--club,#f0b45a)] underline-offset-4 hover:underline">
              Profile
            </Link>
            {canEdit ? <AdminPlayerEditor player={player} /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function rowAccent(team: string, fallback: string | null) {
  return kitAccent(team) ?? fallback;
}
