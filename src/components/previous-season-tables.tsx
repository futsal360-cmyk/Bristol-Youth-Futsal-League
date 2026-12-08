"use client";

import { useState } from "react";
import { previousDivisions, previousSeason } from "@/data/previous-season";
import { resultsForDivision, type PreviousResult } from "@/data/previous-results";
import { TeamName } from "@/components/team-name";

function VideoCamera() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
      <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h7A2.5 2.5 0 0 1 16 7.5V9l4.2-2.1a1 1 0 0 1 1.3.95v8.3a1 1 0 0 1-1.3.95L16 15v1.5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 4 16.5v-9Z" />
    </svg>
  );
}

function formatDifference(value: number) {
  if (value > 0) return `+${value}`;
  return String(value);
}

function scoreLabel(result: PreviousResult) {
  if (result.note === "cancelled") return "Cancelled";
  if (result.note === "home-walkover" || result.note === "away-walkover") return "Walkover";
  return `${result.homeScore}–${result.awayScore}`;
}

function scoreDetail(result: PreviousResult) {
  if (result.note === "home-walkover") return `Awarded to ${result.home}`;
  if (result.note === "away-walkover") return `Awarded to ${result.away}`;
  return null;
}

export function PreviousSeasonTables() {
  const [divisionName, setDivisionName] = useState(previousDivisions[0].name);
  const division = previousDivisions.find((item) => item.name === divisionName) ?? previousDivisions[0];
  const results = resultsForDivision(division.name);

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
                  <td className="px-4 py-3 font-semibold text-foreground">
                    <TeamName name={row.team} />
                  </td>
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

      <div className="mt-8">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Results</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          {results.length} published {results.length === 1 ? "match" : "matches"}, newest first. Walkovers and cancellations are included.
        </p>
        <ul className="mt-4 overflow-hidden rounded-3xl border border-line bg-white">
          {results.map((result) => {
            const detail = scoreDetail(result);
            const watch = result.veoUrl?.startsWith("https://") ? result.veoUrl : null;
            const scoreClass = "w-fit rounded-2xl bg-brand px-3 py-2 text-center text-sm font-semibold text-white";
            const score = (
              <>
                {scoreLabel(result)}
                {detail ? <span className="mt-1 block text-xs font-medium text-white/75">{detail}</span> : null}
              </>
            );
            return (
              <li
                key={result.id}
                className="grid gap-3 border-t border-line px-5 py-4 first:border-t-0 sm:grid-cols-[8rem_1fr_auto_1fr] sm:items-center"
              >
                <p className="text-sm text-muted">
                  {result.displayDate}
                  <span className="block">{result.time}</span>
                </p>
                <p className="font-semibold text-brand sm:text-right">
                  <TeamName name={result.home} className="sm:flex-row-reverse" />
                </p>
                <div className="flex flex-col items-start gap-2 sm:items-center">
                  {watch ? (
                    <a
                      href={watch}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Watch ${result.home} against ${result.away} on Veo`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand text-white transition hover:bg-brand-deep"
                    >
                      <VideoCamera />
                    </a>
                  ) : null}
                  <p className={scoreClass}>{score}</p>
                </div>
                <p className="font-semibold text-brand">
                  <TeamName name={result.away} />
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
