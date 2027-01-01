import Link from "next/link";
import { DivisionName } from "@/components/division-name";
import { FutsalShirt, isDevelopTeam, isFutsal360Team, kitBadge } from "@/components/futsal-shirt";
import { FixtureTicket, ResultTicket } from "@/components/match-ticket";
import { matchCentreHref } from "@/components/match-centre-nav";
import { StagePanel } from "@/components/stage-panel";
import { TeamName } from "@/components/team-name";
import {
  differenceClass,
  playoffNote,
  pointsMarkHtml,
  positionBadgeHtml,
  StandingsBoard,
  standingsCellClass,
  standingsTableHtml,
  standingRowClass,
  teamCellHtml,
} from "@/components/standings-board";
import { fixtureWhen, goalDifference, points, sortedStandings, type AgeGroup } from "@/data/demo";
import { loadUpcomingFixtures } from "@/data/fixture-sheet";
import { matchPreviewHref } from "@/lib/match-preview";
import { loadRecordedResults, playersOnTeam, recordedScorers, resultNote, standingsWithResults } from "@/data/result-sheet";
import { kitDescription, teamKit } from "@/data/team-kits";
import { wonPlayoffFinal } from "@/data/previous-season";
import { listPublicPlayers } from "@/lib/registrations";
import { alsoEntered } from "@/lib/team-page";

function formatDifference(value: number) {
  if (value > 0) return `+${value}`;
  return String(value);
}

function outcome(team: string, home: string, homeScore: number, awayScore: number) {
  const scored = home === team ? homeScore : awayScore;
  const conceded = home === team ? awayScore : homeScore;
  if (scored > conceded) return "W";
  if (scored < conceded) return "L";
  return "D";
}

export async function TeamCentre({ division, team }: { division: AgeGroup; team: string }) {
  const [recorded, fixtures, listed] = await Promise.all([
    loadRecordedResults(),
    loadUpcomingFixtures(),
    listPublicPlayers(),
  ]);
  const rows = sortedStandings(standingsWithResults(division, recorded));
  const hasResults = rows.some((row) => row.played > 0);
  const place = rows.findIndex((row) => row.team === team);
  const standing = place >= 0 ? rows[place] : null;
  const position = standing && hasResults ? place + 1 : null;
  const matches = recorded.filter((result) => result.division === division && (result.home === team || result.away === team));
  const form = matches.slice(0, 5).reverse().map((result) => outcome(team, result.home, result.homeScore, result.awayScore));
  const upcoming = fixtures.fixtures.filter((fixture) => fixture.ageGroup === division && (fixture.home === team || fixture.away === team));
  const scorers = recordedScorers(recorded).filter((scorer) => scorer.division === division && scorer.team === team);
  const squad = listed.source === "registered" ? playersOnTeam(listed.players, team).filter((player) => player.division === division) : [];
  const kit = teamKit(team);
  const showShirt = Boolean(kit) || isFutsal360Team(team) || isDevelopTeam(team);
  const description = kitDescription(team);
  const others = alsoEntered(team, division);
  const tableHref = matchCentreHref("/league-tables", division);
  const fixturesHref = matchCentreHref("/fixtures", division);

  return (
    <>
      <StagePanel>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">
              <DivisionName division={division} />
            </p>
            <h1 className="mt-3 text-4xl font-black uppercase tracking-tight text-white sm:text-5xl">
              <TeamName name={team} crestClassName="h-12 w-12" champion={wonPlayoffFinal(team)} linked={false} />
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-[#9aa6b6]">
              {description ? `${description}. ` : ""}
              Winter League side in the {division}.
            </p>
            {others.length > 0 ? (
              <p className="mt-3 text-sm leading-6 text-white/75">
                Also entered as{" "}
                {others.map((other, index) => (
                  <span key={other.href}>
                    {index > 0 ? ", " : null}
                    <Link href={other.href} className="font-semibold text-[#f3d48a] underline-offset-4 hover:underline">
                      {other.team}
                    </Link>{" "}
                    in the {other.division}
                  </span>
                ))}
                .
              </p>
            ) : null}
          </div>
          {showShirt ? (
            <FutsalShirt team={team} color={kit?.shirt ?? "#1a1a1a"} badge={kitBadge(team)} className="w-32 shrink-0 sm:w-40" />
          ) : null}
        </div>
      </StagePanel>

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Position" value={position ? String(position) : "–"} />
        <Stat label="Points" value={standing ? String(points(standing)) : "0"} />
        <Stat label="Record" value={standing ? `${standing.won}-${standing.drawn}-${standing.lost}` : "0-0-0"} />
        <Stat label="Goal difference" value={standing ? formatDifference(goalDifference(standing)) : "0"} />
      </dl>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">Form</p>
        {form.length === 0 ? <p className="text-sm text-white/60">No matches played yet.</p> : form.map((mark, index) => <FormMark key={`${mark}-${index}`} mark={mark} />)}
      </div>

      <section className="mt-10">
        <SectionTitle title="Table" href={tableHref} action={`Full ${division} table`} />
        <div className="mt-4">
          <StandingsBoard title={<><DivisionName division={division} /> table</>} note={playoffNote(division)}>
            <div
              dangerouslySetInnerHTML={{
                __html: standingsTableHtml({
                  caption: `${team} in the ${division} table`,
                  columns: ["Pos", "Team", "P", "W", "D", "L", "GD", "Pts"],
                  rows: rows.map((row, index) => {
                    const rank = hasResults ? index + 1 : "–";
                    const highlight = row.team === team ? " ring-2 ring-inset ring-white" : "";
                    return {
                      className: `${standingRowClass(rank, division)}${highlight}`,
                      cells: [
                        { html: positionBadgeHtml(rank), className: "px-4 py-3 text-center" },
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
      </section>

      <section className="mt-10">
        <SectionTitle title="Fixtures" href={fixturesHref} action="All fixtures" />
        {fixtures.loaded && upcoming.length > 0 ? (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {upcoming.map((fixture, index) => (
              <FixtureTicket
                key={`${fixture.date}-${fixture.kickOff}-${fixture.home}-${fixture.away}-${index}`}
                ageGroup={fixture.ageGroup}
                home={fixture.home}
                away={fixture.away}
                when={fixtureWhen(fixture)}
                cancelled={fixture.cancelled}
                previewHref={fixture.cancelled ? undefined : matchPreviewHref(fixture)}
              />
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm leading-6 text-white/70">
            {fixtures.loaded ? "No fixtures listed for this team yet." : "The fixture sheet could not be opened. Refresh the page."}
          </p>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-black uppercase tracking-tight text-white">Results</h2>
        {matches.length > 0 ? (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {matches.slice(0, 6).map((result) => (
              <ResultTicket
                key={result.id}
                division={result.division}
                status="Full time"
                home={result.home}
                away={result.away}
                score={
                  <>
                    {result.homeScore}
                    <span className="px-1">–</span>
                    {result.awayScore}
                  </>
                }
                meta={result.displayDate}
                note={resultNote(result)}
              />
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm leading-6 text-white/70">No results recorded for this team yet.</p>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-black uppercase tracking-tight text-white">Top scorers</h2>
        {scorers.length > 0 ? (
          <ol className="mt-4 divide-y divide-white/10 overflow-hidden rounded-[1.5rem] border border-white/10 bg-black/25">
            {scorers.slice(0, 8).map((scorer, index) => (
              <li key={scorer.name} className="flex items-center justify-between gap-4 px-5 py-3">
                <p className="min-w-0 font-semibold text-white">
                  <span className="mr-3 text-sm tabular-nums text-white/45">{index + 1}</span>
                  {scorer.name}
                </p>
                <p className="text-lg font-black tabular-nums text-[#f3d48a]">{scorer.goals}</p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-4 text-sm leading-6 text-white/70">No goals recorded for this team yet.</p>
        )}
      </section>

      {squad.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-2xl font-black uppercase tracking-tight text-white">Squad</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {squad
              .slice()
              .sort((a, b) => a.number - b.number || a.name.localeCompare(b.name, "en"))
              .map((player) => (
                <li key={player.id} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 px-4 py-3">
                  <p className="min-w-0 font-semibold text-white">{player.name}</p>
                  <p className="text-sm font-black tabular-nums text-[#f3d48a]">{player.number}</p>
                </li>
              ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.25rem] border border-white/10 bg-black/25 px-4 py-4">
      <dt className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#f3d48a]">{label}</dt>
      <dd className="mt-2 text-2xl font-black tabular-nums text-white">{value}</dd>
    </div>
  );
}

function FormMark({ mark }: { mark: "W" | "D" | "L" }) {
  const tone = mark === "W" ? "bg-[#8fd14f] text-[#142006]" : mark === "L" ? "bg-[#e15b64] text-white" : "bg-white/20 text-white";
  return <span className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-black ${tone}`}>{mark}</span>;
}

function SectionTitle({ title, href, action }: { title: string; href: string; action: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <h2 className="text-2xl font-black uppercase tracking-tight text-white">{title}</h2>
      <Link href={href} className="text-sm font-semibold text-[#f3d48a] underline-offset-4 hover:underline">
        {action}
      </Link>
    </div>
  );
}
