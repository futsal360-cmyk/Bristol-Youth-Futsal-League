"use client";

import { useState } from "react";
import { previousDivisions, previousSeason } from "@/data/previous-season";
import { resultsForDivision, type PreviousResult } from "@/data/previous-results";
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
import { WatchCamera } from "@/components/watch-camera";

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

export function PreviousSeasonTables({ videos = {} }: { videos?: Record<string, string> }) {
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
                    ? "bg-[#e89020] text-[#1a1204]"
                    : "border border-line bg-white text-brand hover:border-[#e89020]"
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <StandingsBoard
          title={division.name}
          aside={
            <a
              href={division.sourceUrl}
              className="text-sm font-semibold text-[#f0b45a] underline-offset-4 hover:underline"
            >
              Open this division on {previousSeason.sourceName}
            </a>
          }
          note={`Positions, results, and goal difference are shown as published. P played, W won, D drawn, L lost, GD goal difference, Pts points. ${playoffNote(division.name)}`}
        >
          <table className={standingsTableClass}>
            <caption className="sr-only">
              {previousSeason.name} {division.name} table from {previousSeason.sourceName}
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
              {division.rows.map((row, index) => (
                <tr key={row.team} className={standingRowClass(index + 1, division.name)}>
                  <th scope="row" className="px-4 py-3 text-center">
                    <PositionBadge position={index + 1} />
                  </th>
                  <td className="px-4 py-3 font-semibold text-white">
                    <TeamName name={row.team} />
                  </td>
                  <td className={standingsCellClass}>{row.played}</td>
                  <td className={standingsCellClass}>{row.won}</td>
                  <td className={standingsCellClass}>{row.drawn}</td>
                  <td className={standingsCellClass}>{row.lost}</td>
                  <td className={differenceClass(row.goalDifference)}>{formatDifference(row.goalDifference)}</td>
                  <td className="px-4 py-3 text-center">
                    <PointsMark value={row.points} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </StandingsBoard>
      </div>

      <div className="mt-8">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Results</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          {results.length} published {results.length === 1 ? "match" : "matches"}, newest first. Walkovers and cancellations are included.
        </p>
        <ul className="mt-4 overflow-hidden rounded-3xl border border-line bg-white">
          {results.map((result) => {
            const detail = scoreDetail(result);
            const watch = videos[result.id]?.startsWith("https://") ? videos[result.id] : null;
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
                  {result.hasVideo || watch ? <WatchCamera href={watch} home={result.home} away={result.away} /> : null}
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
