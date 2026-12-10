"use client";

import { useState } from "react";
import {
  ageGroups,
  divisionLabel,
  goalDifference,
  leagueTables,
  points,
  sortedStandings,
  type AgeGroup,
} from "@/data/demo";
import { DivisionName } from "@/components/division-name";
import { SectionHeading } from "@/components/section-heading";
import {
  differenceClass,
  PointsMark,
  PositionBadge,
  StandingsBoard,
  playoffNote,
  standingsCellClass,
  standingsHeadClass,
  standingRowClass,
  standingsTableClass,
} from "@/components/standings-board";
import { TeamName } from "@/components/team-name";
import { wonPlayoffFinal } from "@/data/previous-season";

function formatDifference(value: number) {
  if (value > 0) return `+${value}`;
  return String(value);
}

export function LeagueTable() {
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("U9/10s");
  const rows = sortedStandings(leagueTables[ageGroup]);
  const hasResults = rows.some((row) => row.played > 0);

  return (
    <section className="band-b" aria-labelledby="table-heading">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHeading
          id="table-heading"
          eyebrow="Standings"
          title="League table"
          onDark
        />

        <div className="mt-8">
          <p id="age-group-label" className="text-sm font-semibold text-[#f0b45a]">
            Division
          </p>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-labelledby="age-group-label">
            {ageGroups.map((group) => {
              const selected = group === ageGroup;
              return (
                <button
                  key={group}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setAgeGroup(group)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    selected
                      ? "bg-[#5c2d91] text-white"
                      : "border border-line bg-white text-brand hover:border-[#e89020]"
                  }`}
                >
                  <DivisionName division={group} surface={selected ? "dark" : "light"} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <StandingsBoard
            title={<><DivisionName division={ageGroup} /> table</>}
            aside={<p className="text-sm text-white/55">Swipe sideways on small screens</p>}
            note={`P played, W won, D drawn, L lost, GD goal difference, Pts points.${hasResults ? ` ${playoffNote(ageGroup)}` : ""}`}
          >
            <table className={standingsTableClass}>
              <caption className="sr-only">
                {divisionLabel(ageGroup)} league table for the Bristol Youth Futsal League
              </caption>
              <thead>
                <tr className={standingsHeadClass}>
                  {["Pos", "Team", "P", "W", "D", "L", "GD", "Pts"].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className={`px-4 py-3 ${heading === "Team" ? "text-left" : "text-center"}`}
                    >
                      <span className="sr-only">
                        {heading === "P"
                          ? "Played"
                          : heading === "W"
                            ? "Won"
                            : heading === "D"
                              ? "Drawn"
                              : heading === "L"
                                ? "Lost"
                                : heading === "GD"
                                  ? "Goal difference"
                                  : heading === "Pts"
                                    ? "Points"
                                    : heading === "Pos"
                                      ? "Position"
                                      : "Team"}
                      </span>
                      <span aria-hidden="true">{heading}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const position = hasResults ? index + 1 : "–";
                  return (
                    <tr key={row.team} className={standingRowClass(position, ageGroup)}>
                      <th scope="row" className="px-4 py-3 text-center">
                        <PositionBadge position={position} />
                      </th>
                      <td className="px-4 py-3 font-semibold text-white">
                        <TeamName name={row.team} champion={wonPlayoffFinal(row.team)} />
                      </td>
                      <td className={standingsCellClass}>{row.played}</td>
                      <td className={standingsCellClass}>{row.won}</td>
                      <td className={standingsCellClass}>{row.drawn}</td>
                      <td className={standingsCellClass}>{row.lost}</td>
                      <td className={differenceClass(goalDifference(row))}>
                        {formatDifference(goalDifference(row))}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <PointsMark value={points(row)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </StandingsBoard>
        </div>
      </div>
    </section>
  );
}
