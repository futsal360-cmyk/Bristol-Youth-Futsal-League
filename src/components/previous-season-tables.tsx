"use client";

import { useState } from "react";
import { previousDivisions, previousSeason } from "@/data/previous-season";

function formatDifference(value: number) {
  if (value > 0) return `+${value}`;
  return String(value);
}

export function PreviousSeasonTables() {
  const [divisionName, setDivisionName] = useState(previousDivisions[0].name);
  const division = previousDivisions.find((item) => item.name === divisionName) ?? previousDivisions[0];

  return (
    <div>
      <div>
        <p id="previous-division-label" className="text-sm font-semibold text-brand">
          Division
        </p>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-labelledby="previous-division-label">
          {previousDivisions.map((item) => {
            const selected = item.name === division.name;
            return (
              <button
                key={item.name}
                type="button"
                aria-pressed={selected}
                onClick={() => setDivisionName(item.name)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  selected
                    ? "bg-brand text-white"
                    : "border border-line bg-white text-brand hover:border-brand"
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg font-semibold text-brand">{division.name}</p>
          <a
            href={division.sourceUrl}
            className="text-sm font-semibold text-brand underline-offset-4 hover:underline"
          >
            Open this division on {previousSeason.sourceName}
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-[720px] w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              {previousSeason.name} {division.name} table from {previousSeason.sourceName}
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
              {division.rows.map((row, index) => (
                <tr key={row.team} className="border-t border-line odd:bg-white even:bg-soft">
                  <th scope="row" className="px-4 py-3 text-center font-semibold text-brand">
                    {index + 1}
                  </th>
                  <td className="px-4 py-3 font-semibold text-foreground">{row.team}</td>
                  <td className="px-4 py-3 text-center">{row.played}</td>
                  <td className="px-4 py-3 text-center">{row.won}</td>
                  <td className="px-4 py-3 text-center">{row.drawn}</td>
                  <td className="px-4 py-3 text-center">{row.lost}</td>
                  <td className="px-4 py-3 text-center font-medium">{formatDifference(row.goalDifference)}</td>
                  <td className="px-4 py-3 text-center text-base font-semibold text-brand">{row.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-5 py-3 text-xs leading-5 text-muted">
          Positions, results, and goal difference are shown as published. P played, W won, D drawn, L lost, GD goal difference, Pts points.
        </p>
      </div>
    </div>
  );
}
