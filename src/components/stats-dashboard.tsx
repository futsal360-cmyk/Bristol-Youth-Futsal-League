"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { DivisionName } from "@/components/division-name";
import { TeamName } from "@/components/team-name";
import { ageGroups, type AgeGroup } from "@/data/demo";
import { levelForXp, playerXp } from "@/data/player-xp";
import type { PlayerProfile } from "@/data/players";
import {
  defenceRanking,
  goalsRanking,
  teamKey,
  type TeamMatch,
  type TeamSeasonLine,
} from "@/lib/autumn-team-stats";

const tabs = [
  { id: "team", label: "Team" },
  { id: "players", label: "Players" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function StatsDashboard({
  matches,
  goals,
  teams,
  divisions,
  lines,
  matchesByTeam,
  players,
  teamOfTheWeek,
  playerAwards,
}: {
  matches: number;
  goals: number;
  teams: number;
  divisions: string[];
  lines: TeamSeasonLine[];
  matchesByTeam: Record<string, TeamMatch[]>;
  players: PlayerProfile[];
  teamOfTheWeek: ReactNode;
  playerAwards: ReactNode;
}) {
  const [tab, setTab] = useState<TabId>("team");
  const [division, setDivision] = useState("All");
  const [selected, setSelected] = useState<string | null>(null);
  const visible = division === "All" ? lines : lines.filter((line) => line.division === division);
  const attack = goalsRanking(visible);
  const defencePool = division === "All" ? visible.filter((line) => line.played >= 3) : visible;
  const defence = defenceRanking(defencePool);
  const chosen = lines.find((line) => teamKey(line.division, line.team) === selected) ?? null;
  const detailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selected) detailRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [selected]);

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Statistics">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`stats-tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`stats-panel-${item.id}`}
            onClick={() => setTab(item.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === item.id ? "bg-[#5c2d91] text-white" : "bg-white/10 text-white hover:bg-white/15"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div id="stats-panel-team" role="tabpanel" aria-labelledby="stats-tab-team" hidden={tab !== "team"} className="mt-8">
          <ul role="list" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Headline value={String(matches)} label="Scored matches" bar="bg-[#f0b45a]" />
            <Headline value={String(goals)} label="Goals scored" bar="bg-[#e89020]" />
            <Headline value={String(teams)} label="Teams" bar="bg-[#c4b5fd]" />
            <Headline value={String(divisions.length)} label="Divisions" bar="bg-white" />
          </ul>

          <div className="mt-8 flex flex-wrap gap-2">
            <Chip
              active={division === "All"}
              onClick={() => {
                setDivision("All");
                setSelected(null);
              }}
            >
              All divisions
            </Chip>
            {divisions.map((name) => (
              <Chip
                key={name}
                active={division === name}
                onClick={() => {
                  setDivision(name);
                  setSelected(null);
                }}
              >
                {name}
              </Chip>
            ))}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <TeamRanking
              title="Team goals scored"
              rows={attack.slice(0, division === "All" ? 6 : attack.length)}
              selected={selected}
              onSelect={setSelected}
              value={(line) => String(line.goalsFor)}
              detail={(line) => `${line.played} matches`}
            />
            <TeamRanking
              title="Best defensive records"
              rows={defence.slice(0, division === "All" ? 6 : defence.length)}
              selected={selected}
              onSelect={setSelected}
              value={(line) => (line.goalsAgainst / line.played).toFixed(2)}
              detail={(line) => `${line.goalsAgainst} conceded · ${line.played} matches`}
            />
          </div>

          <section className="mt-6 rounded-[1.5rem] border border-white/10 bg-[#1c1428] p-6">
            <h2 className="text-2xl font-semibold tracking-tight text-white">Every team</h2>
            <ul role="list" className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {[...visible]
                .sort((a, b) => a.team.localeCompare(b.team, "en"))
                .map((line) => {
                  const id = teamKey(line.division, line.team);
                  const active = selected === id;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => setSelected(id)}
                        aria-pressed={active}
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition ${
                          active ? "bg-[#5c2d91] text-white" : "bg-white/5 text-white hover:bg-white/10"
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">
                            <TeamName name={line.team} />
                          </span>
                          <span className={`mt-1 block text-sm ${active ? "text-white/75" : "text-white/50"}`}>{line.division}</span>
                        </span>
                        <span className="text-lg font-semibold tabular-nums text-[#e89020]">{line.goalsFor}</span>
                      </button>
                    </li>
                  );
                })}
            </ul>
          </section>

          {chosen ? (
            <div ref={detailRef} className="scroll-mt-28">
              <TeamDetail line={chosen} matches={matchesByTeam[teamKey(chosen.division, chosen.team)] ?? []} />
            </div>
          ) : null}
        </div>
      <div hidden={tab !== "players"}>
        <PlayerBoard players={players} teamOfTheWeek={teamOfTheWeek} playerAwards={playerAwards} />
      </div>
    </div>
  );
}

function TeamDetail({ line, matches }: { line: TeamSeasonLine; matches: TeamMatch[] }) {
  const lost = line.played - line.won - line.drawn;
  const difference = line.goalsFor - line.goalsAgainst;
  const stats = [
    ["Played", line.played],
    ["Won", line.won],
    ["Drawn", line.drawn],
    ["Lost", lost],
    ["Goals", line.goalsFor],
    ["Conceded", line.goalsAgainst],
    ["Difference", difference > 0 ? `+${difference}` : String(difference)],
  ] as const;

  return (
    <article className="mt-6 rounded-[1.5rem] border border-[#f0b45a]/40 bg-[#241c12] p-6">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">{line.division}</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
        <TeamName name={line.team} crestClassName="h-8 w-8" />
      </h2>
      <ul role="list" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {stats.map(([label, value]) => (
          <li key={label} className="rounded-2xl bg-black/20 px-3 py-4">
            <p className="text-2xl font-semibold tabular-nums text-white">{value}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-white/55">{label}</p>
          </li>
        ))}
      </ul>
      <ol role="list" className="mt-6 divide-y divide-white/10">
        {matches.map((match) => {
          const outcome = match.goalsFor > match.goalsAgainst ? "W" : match.goalsFor === match.goalsAgainst ? "D" : "L";
          const tone = outcome === "W" ? "bg-[#f0b45a] text-[#1a1204]" : outcome === "D" ? "bg-white/15 text-white" : "bg-white/10 text-white/70";
          return (
            <li key={match.id} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="font-semibold text-white">
                  <TeamName name={match.opponent} />
                </p>
                <p className="mt-1 text-sm text-white/55">{match.displayDate}</p>
              </div>
              <p className="flex items-center gap-3">
                <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${tone}`}>{outcome}</span>
                <span className="text-lg font-semibold tabular-nums text-white">
                  {match.goalsFor}–{match.goalsAgainst}
                </span>
              </p>
            </li>
          );
        })}
      </ol>
    </article>
  );
}

const playerBoards: {
  title: string;
  unit: string;
  accent: string;
  empty: string;
  value: (player: PlayerProfile) => number;
}[] = [
  { title: "Appearances", unit: "Apps", accent: "#7dd3fc", empty: "No appearances recorded yet.", value: (player) => player.games },
  { title: "Goals", unit: "Goals", accent: "#e89020", empty: "No goals recorded yet.", value: (player) => player.goals },
  { title: "MVPs", unit: "MVPs", accent: "#c4b5fd", empty: "No MVPs recorded yet.", value: (player) => player.mvp },
  { title: "Most XP", unit: "XP", accent: "#f0b45a", empty: "No XP recorded yet.", value: (player) => playerXp(player) },
];

const divisionPanelId = "stats-players-division";

function PlayerBoard({
  players,
  teamOfTheWeek,
  playerAwards,
}: {
  players: PlayerProfile[];
  teamOfTheWeek: ReactNode;
  playerAwards: ReactNode;
}) {
  const [group, setGroup] = useState<AgeGroup | "All">("All");
  const visible = group === "All" ? players : players.filter((player) => player.division === group);
  const ranked = [...visible].sort((a, b) => playerXp(b) - playerXp(a) || a.name.localeCompare(b.name, "en"));

  return (
    <div id="stats-panel-players" role="tabpanel" aria-labelledby="stats-tab-players" className="mt-8">
      {playerAwards}
      <div className="mt-12">{teamOfTheWeek}</div>
      <div className="mt-10 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Player divisions">
        <PlayerDivisionTab active={group === "All"} onClick={() => setGroup("All")} controls={divisionPanelId}>
          All Players
        </PlayerDivisionTab>
        {ageGroups.map((division) => (
          <PlayerDivisionTab
            key={division}
            active={group === division}
            onClick={() => setGroup(division)}
            controls={divisionPanelId}
          >
            <DivisionName division={division} />
          </PlayerDivisionTab>
        ))}
      </div>

      <div id={divisionPanelId} role="tabpanel" className="mt-8">
        <div className="grid gap-4 lg:grid-cols-2">
          {playerBoards.map((board) => {
            const rows = [...visible]
              .filter((player) => board.value(player) > 0)
              .sort((a, b) => board.value(b) - board.value(a) || a.name.localeCompare(b.name, "en"))
              .slice(0, 5);
            return (
              <section key={board.title} className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#1c1428]">
                <div className="h-1.5" style={{ background: board.accent }} />
                <div className="p-5 sm:p-6">
                  <h2 className="text-2xl font-semibold tracking-tight text-white">{board.title}</h2>
                  {rows.length === 0 ? (
                    <p className="mt-5 text-base leading-7 text-white/60">{board.empty}</p>
                  ) : (
                    <ol role="list" className="mt-4 divide-y divide-white/10">
                      {rows.map((player, index) => (
                        <li key={player.id} className="flex items-center justify-between gap-4 py-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <Rank n={index + 1} />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-white">{player.name}</p>
                              <p className="mt-1 truncate text-sm text-white/55">
                                <TeamName name={player.team} />
                                {group === "All" ? <span> · {player.division}</span> : null}
                              </p>
                            </div>
                          </div>
                          <p className="text-right">
                            <span className="block text-2xl font-semibold tabular-nums" style={{ color: board.accent }}>
                              {board.value(player)}
                            </span>
                            <span className="text-xs font-semibold uppercase tracking-wide text-white/45">{board.unit}</span>
                          </p>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {ranked.length === 0 ? (
          <p className="mt-8 text-base leading-7 text-white/60">
            {group === "All" ? "No players are registered yet." : "No players are registered in this division yet."}
          </p>
        ) : (
          <div className="mt-8">
            <h2 className="text-2xl font-semibold text-white">
              {group === "All" ? "All players" : <DivisionName division={group} />}
            </h2>
            <ul role="list" className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {ranked.map((player) => {
                const level = levelForXp(playerXp(player));
                return (
                  <li key={player.id} className="rounded-[1.5rem] border border-white/10 bg-[#101820] px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold text-white">{player.name}</p>
                        <p className="mt-1 truncate text-sm text-[#9aa6b6]">
                          <TeamName name={player.team} crestClassName="h-5 w-5" />
                        </p>
                        {group === "All" ? <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-[#9aa6b6]">{player.division}</p> : null}
                      </div>
                      <p className="text-right">
                        <span className="block text-lg font-black tabular-nums text-[#f3d48a]">{playerXp(player)}</span>
                        <span className="text-xs font-semibold uppercase tracking-wide text-[#9aa6b6]">Level {level.level}</span>
                      </p>
                    </div>
                    <dl className="mt-3 grid grid-cols-3 gap-2">
                      <PlayerStat value={player.games} label="Apps" />
                      <PlayerStat value={player.goals} label="Goals" />
                      <PlayerStat value={player.mvp} label="MVPs" />
                    </dl>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function PlayerDivisionTab({
  active,
  onClick,
  controls,
  children,
}: {
  active: boolean;
  onClick: () => void;
  controls: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      aria-controls={controls}
      onClick={onClick}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
        active ? "bg-[#5c2d91] text-white" : "bg-white/10 text-white hover:bg-white/15"
      }`}
    >
      {children}
    </button>
  );
}

function PlayerStat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-xl bg-black/35 px-2 py-2 text-center">
      <dt className="text-[0.65rem] font-semibold uppercase tracking-wide text-[#9aa6b6]">{label}</dt>
      <dd className="mt-0.5 text-lg font-black tabular-nums text-white">{value}</dd>
    </div>
  );
}

function TeamRanking({
  title,
  rows,
  selected,
  onSelect,
  value,
  detail,
}: {
  title: string;
  rows: TeamSeasonLine[];
  selected: string | null;
  onSelect: (id: string) => void;
  value: (line: TeamSeasonLine) => string;
  detail: (line: TeamSeasonLine) => string;
}) {
  return (
    <section className="rounded-[1.5rem] border border-white/10 bg-[#1c1428] p-6">
      <h2 className="text-2xl font-semibold tracking-tight text-white">{title}</h2>
      <ol role="list" className="mt-5 divide-y divide-white/10">
        {rows.map((line, index) => {
          const id = teamKey(line.division, line.team);
          const active = selected === id;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onSelect(id)}
                aria-pressed={active}
                className={`flex w-full items-center justify-between gap-4 py-3 text-left ${active ? "text-[#f0b45a]" : ""}`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Rank n={index + 1} />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-white">
                      <TeamName name={line.team} />
                    </span>
                    <span className="mt-1 block text-sm text-white/55">{line.division}</span>
                  </span>
                </span>
                <span className="text-right">
                  <span className="block text-2xl font-semibold tabular-nums text-[#e89020]">{value(line)}</span>
                  <span className="text-xs font-semibold uppercase tracking-wide text-white/45">{detail(line)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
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

function Rank({ n }: { n: number }) {
  const tone =
    n === 1 ? "bg-[#f0b45a] text-[#1a1204]" : n === 2 ? "bg-[#d9dde3] text-[#1a1204]" : n === 3 ? "bg-[#c4844a] text-[#1a1204]" : "bg-white/10 text-white";
  return (
    <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums ${tone}`}>
      {n}
    </span>
  );
}
