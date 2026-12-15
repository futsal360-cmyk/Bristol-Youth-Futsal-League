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
  pointsMarkHtml,
  positionBadgeHtml,
  StandingsBoard,
  playoffNote,
  standingsCellClass,
  standingsTableHtml,
  standingRowClass,
  teamCellHtml,
} from "@/components/standings-board";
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
        <p id="age-group-label" className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3d48a]">
          Division
        </p>
        <DivisionChips selected={division} path={path} />
        <p className="mt-4 max-w-3xl text-sm leading-6 text-white/70">
          {division} standings for the Bristol Youth Futsal League. Played, won, drawn, lost, goal difference, and points.
        </p>
      </div>

        <div className="mt-6">
          <StandingsBoard
            title={<><DivisionName division={division} /> table</>}
            aside={<p className="text-sm text-white/55">Swipe sideways on small screens</p>}
            note={`P played, W won, D drawn, L lost, GD goal difference, Pts points.${hasResults ? ` ${playoffNote(division)}` : ""}`}
          >
            <div
              dangerouslySetInnerHTML={{
                __html: standingsTableHtml({
                  caption: `${divisionLabel(division)} league table for the Bristol Youth Futsal League`,
                  columns: ["Pos", "Team", "P", "W", "D", "L", "GD", "Pts"],
                  rows: rows.map((row, index) => {
                    const position = hasResults ? index + 1 : "–";
                    return {
                      className: standingRowClass(position, division),
                      cells: [
                        { html: positionBadgeHtml(position), className: "px-4 py-3 text-center" },
                        { html: teamCellHtml(row.team, wonPlayoffFinal(row.team)), className: "px-4 py-3 font-semibold text-white" },
                        { html: String(row.played), className: standingsCellClass },
                        { html: String(row.won), className: standingsCellClass },
                        { html: String(row.drawn), className: standingsCellClass },
                        { html: String(row.lost), className: standingsCellClass },
                        { html: formatDifference(goalDifference(row)), className: differenceClass(goalDifference(row)) },
                        { html: pointsMarkHtml(points(row)), className: "px-4 py-3 text-center" },
                      ],
                    };
                  }),
                }),
              }}
            />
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
