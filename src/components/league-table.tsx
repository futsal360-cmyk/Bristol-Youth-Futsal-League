import {
  divisionLabel,
  goalDifference,
  points,
  sortedStandings,
  type AgeGroup,
} from "@/data/demo";
import { loadRecordedResults, standingsWithResults } from "@/data/result-sheet";
import { DivisionChips } from "@/components/division-chips";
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

export async function LeagueTable({
  division,
  path = "/",
  framed = true,
}: {
  division: AgeGroup;
  path?: string;
  framed?: boolean;
}) {
  const recorded = await loadRecordedResults();
  const rows = sortedStandings(standingsWithResults(division, recorded));
  const hasResults = rows.some((row) => row.played > 0);
  const body = (
    <>
      {framed ? (
        <SectionHeading id="table-heading" eyebrow="Standings" title="League table" onDark />
      ) : null}

      <div className={framed ? "mt-8" : ""}>
        <p id="age-group-label" className="text-sm font-semibold text-[#f0b45a]">
          Division
        </p>
        <DivisionChips selected={division} path={path} />
      </div>

        <div className="mt-6">
          <StandingsBoard
            title={<><DivisionName division={division} /> table</>}
            aside={<p className="text-sm text-white/55">Swipe sideways on small screens</p>}
            note={`P played, W won, D drawn, L lost, GD goal difference, Pts points.${hasResults ? ` ${playoffNote(division)}` : ""}`}
          >
            <table className={standingsTableClass}>
              <caption className="sr-only">
                {divisionLabel(division)} league table for the Bristol Youth Futsal League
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
                    <tr key={row.team} className={standingRowClass(position, division)}>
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
    </>
  );

  if (!framed) return body;

  return (
    <section className="band-b" aria-labelledby="table-heading">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">{body}</div>
    </section>
  );
}
