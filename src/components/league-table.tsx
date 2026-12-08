"use client";

import { useState } from "react";
import {
  ageGroups,
  goalDifference,
  leagueTables,
  points,
  sortedStandings,
  type AgeGroup,
} from "@/data/demo";
import { SectionHeading } from "@/components/section-heading";
import { TeamName } from "@/components/team-name";

function formatDifference(value: number) {
  if (value > 0) return `+${value}`;
  return String(value);
}

export function LeagueTable() {
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("U9");
  const rows = sortedStandings(leagueTables[ageGroup]);
  const hasResults = rows.some((row) => row.played > 0);

  return (
    <section className="border-y border-line bg-soft" aria-labelledby="table-heading">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHeading
          id="table-heading"
          eyebrow="Standings"
          title="League table"
          description="All seven Winter League divisions, in the sheet order. No results have been added, so the sides are not ranked."
        />

        <div className="mt-8">
          <p id="age-group-label" className="text-sm font-semibold text-brand">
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

        <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
            <p className="text-lg font-semibold text-brand">{ageGroup} table</p>
            <p className="text-sm text-muted">Swipe sideways on small screens</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-[720px] w-full border-collapse text-left text-sm">
              <caption className="sr-only">
                {ageGroup} league table for the Bristol Youth Futsal League
              </caption>
              <thead className="bg-brand text-white">
                <tr>
                  {["Pos", "Team", "P", "W", "D", "L", "GD", "Pts"].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className={`px-4 py-3 font-semibold ${heading === "Team" ? "text-left" : "text-center"}`}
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
                    <tr key={row.team} className="border-t border-line odd:bg-white even:bg-soft">
                      <th
                        scope="row"
                        className="px-4 py-3 text-center font-semibold text-brand"
                      >
                        {position}
                      </th>
                      <td className="px-4 py-3 font-semibold text-foreground">
                        <TeamName name={row.team} />
                      </td>
                      <td className="px-4 py-3 text-center">{row.played}</td>
                      <td className="px-4 py-3 text-center">{row.won}</td>
                      <td className="px-4 py-3 text-center">{row.drawn}</td>
                      <td className="px-4 py-3 text-center">{row.lost}</td>
                      <td className="px-4 py-3 text-center font-medium">
                        {formatDifference(goalDifference(row))}
                      </td>
                      <td className="px-4 py-3 text-center text-base font-semibold text-brand">
                        {points(row)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="border-t border-line px-5 py-3 text-xs leading-5 text-muted">
            P played, W won, D drawn, L lost, GD goal difference, Pts points.
          </p>
        </div>
      </div>
    </section>
  );
}
