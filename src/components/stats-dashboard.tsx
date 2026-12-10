"use client";

import { useState } from "react";
import { TeamName } from "@/components/team-name";
import type { PlayerProfile } from "@/data/players";
import { defenceRanking, goalsRanking, type TeamSeasonLine } from "@/lib/autumn-team-stats";

const playerBoards = [
  { key: "games", title: "Most appearances", detail: "Appearances" },
  { key: "wins", title: "Most wins", detail: "Wins" },
  { key: "mvp", title: "Most Player of the Match awards", detail: "Awards" },
] as const;

type BoardKey = (typeof playerBoards)[number]["key"];

export function StatsDashboard({
  matches,
  goals,
  teams,
  divisions,
  lines,
  players,
}: {
  matches: number;
  goals: number;
  teams: number;
  divisions: string[];
  lines: TeamSeasonLine[];
  players: PlayerProfile[];
}) {
  const [division, setDivision] = useState("All");
  const visible = division === "All" ? lines : lines.filter((line) => line.division === division);
  const attack = goalsRanking(visible).slice(0, division === "All" ? 6 : 8);
  const defencePool = division === "All" ? visible.filter((line) => line.played >= 3) : visible;
  const defence = defenceRanking(defencePool).slice(0, division === "All" ? 6 : 8);
  const scorerGroups = scorersByDivision(players);

  return (
    <div>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Headline value={String(matches)} label="Scored matches" bar="bg-[#f0b45a]" />
        <Headline value={String(goals)} label="Goals scored" bar="bg-[#e89020]" />
        <Headline value={String(teams)} label="Teams" bar="bg-[#c4b5fd]" />
        <Headline value={String(divisions.length)} label="Divisions" bar="bg-white" />
      </ul>

      <div className="mt-8 flex flex-wrap gap-2">
        <Chip active={division === "All"} onClick={() => setDivision("All")}>
          All divisions
        </Chip>
        {divisions.map((name) => (
          <Chip key={name} active={division === name} onClick={() => setDivision(name)}>
            {name}
          </Chip>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Ranking
          title="Team goals scored"
          note="Goals from Autumn League matches with a score."
          rows={attack.map((line) => ({
            id: `${line.division}-${line.team}`,
            name: line.team,
            meta: line.division,
            value: String(line.goalsFor),
            detail: `${line.played} matches`,
          }))}
        />
        <Ranking
          title="Best defensive records"
          note={
            division === "All"
              ? "Fewest goals against per match. Teams with fewer than 3 scored matches are left out of this list."
              : "Fewest goals against per match in this division."
          }
          rows={defence.map((line) => ({
            id: `${line.division}-${line.team}-def`,
            name: line.team,
            meta: line.division,
            value: rate(line.goalsAgainst, line.played),
            detail: `${line.goalsAgainst} conceded · ${line.played} matches`,
          }))}
        />
      </div>

      <div className="mt-10">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Players</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">Awards and scorers</h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-white/70">
          These lists use recorded match stats. None have been added yet, so the Winter League boards are waiting.
        </p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-[1.5rem] border border-white/10 bg-[#1c1428] p-6 lg:col-span-2">
          <h2 className="text-2xl font-semibold tracking-tight text-white">Top goal scorers by division</h2>
          {scorerGroups.length === 0 ? (
            <p className="mt-5 text-base leading-7 text-white/60">No goals have been recorded yet.</p>
          ) : (
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              {scorerGroups.map((group) => (
                <div key={group.division}>
                  <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#f0b45a]">{group.division}</h3>
                  <ol className="mt-2 divide-y divide-white/10">
                    {group.rows.map((row, index) => (
                      <li key={row.id} className="flex items-center justify-between gap-4 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <Rank n={index + 1} />
                          <div className="min-w-0">
                            <p className="font-semibold text-white">{row.name}</p>
                            <p className="mt-1 truncate text-sm text-white/55">
                              <TeamName name={row.team} />
                            </p>
                          </div>
                        </div>
                        <p className="text-right">
                          <span className="block text-2xl font-semibold tabular-nums text-[#e89020]">{row.value}</span>
                          <span className="text-xs font-semibold uppercase tracking-wide text-white/45">Goals</span>
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          )}
        </section>
        {playerBoards.map((board) => (
          <PlayerBoard key={board.key} title={board.title} detail={board.detail} rows={leaders(players, board.key)} />
        ))}
      </div>

      <article className="mt-4 rounded-[1.5rem] border border-[#f0b45a]/40 bg-[#241c12] p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Player of the month</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">Not named yet</h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-white/70">
          The award is named when the month’s votes are recorded.
        </p>
      </article>
    </div>
  );
}

function Headline({ value, label, bar }: { value: string; label: string; bar: string }) {
  return (
    <li className="rounded-[1.5rem] border border-white/10 bg-[#1c1428] px-6 py-7">
      <p className="text-4xl font-semibold tracking-tight text-white tabular-nums">{value}</p>
      <p className="mt-2 text-sm font-semibold uppercase tracking-[0.14em] text-white/60">{label}</p>
      <div className={`mt-5 h-1 w-12 rounded-full ${bar}`} />
    </li>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
        active ? "bg-[#5c2d91] text-white" : "bg-white/10 text-white hover:bg-white/15"
      }`}
    >
      {children}
    </button>
  );
}

function Ranking({
  title,
  note,
  rows,
}: {
  title: string;
  note: string;
  rows: { id: string; name: string; meta: string; value: string; detail: string }[];
}) {
  return (
    <section className="rounded-[1.5rem] border border-white/10 bg-[#1c1428] p-6">
      <h2 className="text-2xl font-semibold tracking-tight text-white">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-white/60">{note}</p>
      <ol className="mt-5 divide-y divide-white/10">
        {rows.map((row, index) => (
          <li key={row.id} className="flex items-center justify-between gap-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <Rank n={index + 1} />
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">
                  <TeamName name={row.name} />
                </p>
                <p className="mt-1 text-sm text-white/55">{row.meta}</p>
              </div>
            </div>
            <p className="text-right">
              <span className="block text-2xl font-semibold tabular-nums text-[#e89020]">{row.value}</span>
              <span className="text-xs font-semibold uppercase tracking-wide text-white/45">{row.detail}</span>
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function PlayerBoard({
  title,
  detail,
  rows,
}: {
  title: string;
  detail: string;
  rows: { id: string; name: string; team: string; division: string; value: number }[];
}) {
  return (
    <section className="rounded-[1.5rem] border border-white/10 bg-[#1c1428] p-6">
      <h2 className="text-2xl font-semibold tracking-tight text-white">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-5 text-base leading-7 text-white/60">No {detail.toLowerCase()} have been recorded yet.</p>
      ) : (
        <ol className="mt-5 divide-y divide-white/10">
          {rows.map((row, index) => (
            <li key={row.id} className="flex items-center justify-between gap-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <Rank n={index + 1} />
                <div className="min-w-0">
                  <p className="font-semibold text-white">{row.name}</p>
                  <p className="mt-1 truncate text-sm text-white/55">
                    <TeamName name={row.team} />
                    <span className="text-white/35"> · {row.division}</span>
                  </p>
                </div>
              </div>
              <p className="text-right">
                <span className="block text-2xl font-semibold tabular-nums text-[#e89020]">{row.value}</span>
                <span className="text-xs font-semibold uppercase tracking-wide text-white/45">{detail}</span>
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Rank({ n }: { n: number }) {
  const tone =
    n === 1 ? "bg-[#f0b45a] text-[#1a1204]" : n === 2 ? "bg-[#d9dde3] text-[#1a1204]" : n === 3 ? "bg-[#c4844a] text-[#1a1204]" : "bg-white/10 text-white";
  return (
    <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums ${tone}`}>
      {n}
    </span>
  );
}

function rate(conceded: number, played: number) {
  return (conceded / played).toFixed(2);
}

function leaders(players: PlayerProfile[], key: BoardKey) {
  return players
    .filter((player) => player[key] > 0)
    .sort((a, b) => b[key] - a[key] || a.name.localeCompare(b.name, "en"))
    .slice(0, 8)
    .map((player) => ({
      id: player.id,
      name: player.name,
      team: player.team,
      division: player.division,
      value: player[key],
    }));
}

function scorersByDivision(players: PlayerProfile[]) {
  const byDivision = new Map<string, PlayerProfile[]>();
  for (const player of players) {
    if (player.goals <= 0) continue;
    const group = byDivision.get(player.division) ?? [];
    group.push(player);
    byDivision.set(player.division, group);
  }
  return [...byDivision.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], "en"))
    .map(([division, group]) => ({
      division,
      rows: group
        .sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name, "en"))
        .slice(0, 5)
        .map((player) => ({
          id: player.id,
          name: player.name,
          team: player.team,
          value: player.goals,
        })),
    }));
}
