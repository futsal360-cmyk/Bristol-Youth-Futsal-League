"use client";

import { useState } from "react";
import { previousDivisions, previousSeason, wonPlayoffFinal } from "@/data/previous-season";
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
import { MatchBoard, ScorePill } from "@/components/match-ticket";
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
  if (result.mvp) return `MVP ${result.mvp}`;
  return null;
}

export function PreviousSeasonTables({ videos = {} }: { videos?: Record<string, string> }) {
  const [divisionName, setDivisionName] = useState(previousDivisions[0].name);
  const division = previousDivisions.find((item) => item.name === divisionName) ?? previousDivisions[0];
  const results = resultsForDivision(division.name);

  return (
    <div>
      <div>
        <p id="previous-division-label" className="text-sm font-semibold text-[#f0b45a]">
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
                    ? "bg-[#5c2d91] text-white"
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
                    <TeamName name={row.team} champion={wonPlayoffFinal(row.team)} />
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
        <h2 className="text-2xl font-semibold tracking-tight text-white">Results</h2>
        <p className="mt-2 text-sm leading-6 text-white/70">
          {results.length} published {results.length === 1 ? "match" : "matches"}, newest first. Walkovers and cancellations are included.
        </p>
        <div className="mt-4">
          <MatchBoard>
            <ul>
              {results.map((result) => {
                const detail = scoreDetail(result);
                const watch = videos[result.id]?.startsWith("https://") ? videos[result.id] : null;
                const played = result.note === "score";
                const homeWon = played && (result.homeScore ?? 0) > (result.awayScore ?? 0);
                const awayWon = played && (result.awayScore ?? 0) > (result.homeScore ?? 0);
                return (
                  <li
                    key={result.id}
                    className={`grid gap-3 border-t px-4 py-4 first:border-t-0 sm:grid-cols-[7.5rem_minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:px-5 ${
                      result.stage === "final"
                        ? "border-[#f0c14a]/40 bg-[#3a2c12] shadow-[inset_6px_0_0_#f0c14a]"
                        : "border-white/10"
                    }`}
                  >
                    <p>
                      <span className="block text-xs font-bold uppercase tracking-[0.14em] text-[#f0b45a]">{result.displayDate}</span>
                      {result.time ? <span className="mt-1 block text-sm text-white/50">{result.time}</span> : null}
                    </p>
                    <p className={`flex sm:justify-end ${homeWon ? "font-black text-white" : played && awayWon ? "font-medium text-white/45" : "font-semibold text-white"}`}>
                      <TeamName name={result.home} className="sm:flex-row-reverse" />
                    </p>
                    <div className="flex flex-col items-start gap-2 sm:items-center">
                      {result.hasVideo || watch ? (
                        <WatchCamera href={watch} home={result.home} away={result.away} tone="orange" />
                      ) : null}
                      <ScorePill quiet={!played} champion={result.stage === "final"}>
                        {scoreLabel(result)}
                        {detail ? <span className="mt-1 block text-[0.65rem] font-semibold uppercase tracking-wide">{detail}</span> : null}
                      </ScorePill>
                      {result.stage === "final" ? (
                        <p className="rounded-full bg-[#f0c14a] px-2 py-0.5 text-[0.65rem] font-black uppercase tracking-[0.16em] text-[#241804]">Playoff final</p>
                      ) : null}
                    </div>
                    <p className={awayWon ? "font-black text-white" : played && homeWon ? "font-medium text-white/45" : "font-semibold text-white"}>
                      <TeamName name={result.away} />
                    </p>
                  </li>
                );
              })}
            </ul>
          </MatchBoard>
        </div>
      </div>
    </div>
  );
}
