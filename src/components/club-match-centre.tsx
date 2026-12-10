import Link from "next/link";
import { DivisionName } from "@/components/division-name";
import { FutsalShirt, teamCrest } from "@/components/futsal-shirt";
import { FixtureTicket, ResultTicket } from "@/components/match-ticket";
import { RevealResults } from "@/components/reveal-results";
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
import { fixtureWhen, goalDifference, points, sortedStandings, teamNamesForLookup, type AgeGroup, type Fixture } from "@/data/demo";
import { fixtureRecordKey } from "@/data/fixture-sheet";
import { veoUrlFor } from "@/data/match-videos";
import type { PreviousResult } from "@/data/previous-results";
import { previousSeason, wonPlayoffFinal, type PreviousPosition } from "@/data/previous-season";
import { resultNote, standingsWithResults, type SheetResult } from "@/data/result-sheet";
import { kitAccent, kitArtwork, teamKit } from "@/data/team-kits";
import type { ClubPlayer } from "@/lib/clubs";

export function ClubMatchCentre({
  name,
  teams,
  players,
  fixtures,
  recorded,
  clubRecorded,
  pastResults,
  divisions,
  pastPositions,
  scorers,
  showContacts,
  canRecord,
  logoUrl = null,
  kitColours = "",
}: {
  name: string;
  teams: string[];
  players: ClubPlayer[] | null;
  fixtures: Fixture[];
  recorded: SheetResult[];
  clubRecorded: SheetResult[];
  pastResults: PreviousResult[];
  divisions: AgeGroup[];
  pastPositions: PreviousPosition[];
  scorers: { name: string; team: string; division: string; goals: number }[];
  showContacts: boolean;
  canRecord: boolean;
  logoUrl?: string | null;
  kitColours?: string;
}) {
  const accentFor = matchAccent(teams);
  const latest = clubRecorded[0];
  const latestWatch = latest ? veoUrlFor(latest.id) : null;
  const nextFixture = fixtures[0];

  const kits = kitCards(teams);

  return (
    <>
      {kits.length > 0 && kits.length <= 8 ? (
        <div className="mt-8">
          <h2 className="text-2xl font-semibold tracking-tight text-white">Kit</h2>
          <ul className="mt-4 flex flex-wrap gap-4">
            {logoUrl ? (
              <li className="flex w-44 flex-col items-center justify-center rounded-[1.5rem] border border-white/10 bg-white px-4 py-5">
                <img src={logoUrl} alt="" className="h-28 w-28 object-contain" />
                <p className="mt-3 text-center text-sm font-semibold text-brand">{name}</p>
              </li>
            ) : null}
            {kits.map((kit) => (
              <li
                key={kit.artwork}
                className={
                  kit.crest
                    ? "flex items-center gap-5 rounded-[1.5rem] border bg-white/5 px-5 py-5"
                    : "flex w-44 flex-col items-center rounded-[1.5rem] border bg-white/5 px-4 py-5"
                }
                style={{ borderColor: kitAccent(kit.team) ?? "rgb(255 255 255 / 0.1)" }}
              >
                {kit.crest ? (
                  <img src={kit.crest} alt={kit.crestAlt} className="h-32 w-32 shrink-0 object-contain" />
                ) : null}
                <FutsalShirt team={kit.team} color={kit.color} className="w-32 shrink-0" />
                <p className={`text-sm font-semibold leading-5 text-white ${kit.crest ? "text-left" : "mt-3 text-center"}`}>
                  {kit.names.map((team) => (
                    <span key={team} className="block">
                      {team}
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </ul>
          {kitColours ? <p className="mt-3 text-sm font-semibold text-[var(--club,#f0b45a)]">Kit colours: {kitColours}</p> : null}
        </div>
      ) : null}

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Match centre</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
          The next game and the latest result for {name}.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--club,#f0b45a)]">Next match</h3>
            {nextFixture ? (
              <ul className="mt-3">
                <FixtureTicket
                  ageGroup={nextFixture.ageGroup}
                  home={nextFixture.home}
                  away={nextFixture.away}
                  when={fixtureWhen(nextFixture)}
                  recordHref={canRecord ? `/record?game=${encodeURIComponent(fixtureRecordKey(nextFixture))}` : undefined}
                  accent={accentFor(nextFixture.home, nextFixture.away)}
                />
              </ul>
            ) : (
              <p className="mt-3 text-base text-white/70">No fixture is listed for your teams yet.</p>
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--club,#f0b45a)]">Latest result</h3>
            {latest ? (
              <ul className="mt-3">
                <ResultTicket
                  division={latest.division}
                  status="Full time"
                  home={latest.home}
                  away={latest.away}
                  score={
                    <>
                      {latest.homeScore}
                      <span className="px-1">–</span>
                      {latest.awayScore}
                    </>
                  }
                  meta={latest.displayDate}
                  note={resultNote(latest)}
                  accent={accentFor(latest.home, latest.away)}
                  camera={
                    latestWatch ? (
                      <WatchCamera href={latestWatch} home={latest.home} away={latest.away} tone="orange" />
                    ) : undefined
                  }
                />
              </ul>
            ) : (
              <p className="mt-3 text-base text-white/70">No result has been recorded for your teams yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Squad</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
          {showContacts
            ? "Players registered to your teams. Open a profile for the card and stats. Parent contact details stay on this list."
            : "Players registered to your teams. Parent names, emails, and phone numbers stay hidden until the league confirms this account."}
        </p>
        {players === null ? (
          <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            The squad could not be loaded. Try again in a moment.
          </p>
        ) : players.length === 0 ? (
          <p className="mt-4 text-base text-white/70">No players are registered for your teams yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/10 overflow-hidden rounded-[1.5rem] border border-white/10">
            {players.map((player) => (
              <li
                key={player.id}
                className="flex flex-wrap items-center justify-between gap-3 bg-white/5 px-5 py-4"
                style={kitAccent(player.team) ? { boxShadow: `inset 3px 0 0 ${kitAccent(player.team)}` } : undefined}
              >
                <div className="min-w-0">
                  <p className="font-semibold text-white">
                    {player.fullName}
                    <span className="ml-2 text-sm font-medium text-white/55">#{player.number}</span>
                  </p>
                  <p className="mt-1 text-sm text-white/70">
                    <TeamName name={player.team} />
                    <span> · {player.division}</span>
                  </p>
                  {showContacts ? (
                    <p className="mt-1 text-sm leading-6 text-white/70">
                      {player.parentName}
                      {player.parentEmail ? (
                        <>
                          {" "}
                          ·{" "}
                          <a href={`mailto:${player.parentEmail}`} className="font-semibold text-[var(--club,#f0b45a)] underline-offset-4 hover:underline">
                            {player.parentEmail}
                          </a>
                        </>
                      ) : null}
                      {player.parentPhone ? (
                        <>
                          {" "}
                          ·{" "}
                          <a href={`tel:${player.parentPhone.replace(/\s/g, "")}`} className="font-semibold text-[var(--club,#f0b45a)] underline-offset-4 hover:underline">
                            {player.parentPhone}
                          </a>
                        </>
                      ) : null}
                    </p>
                  ) : null}
                </div>
                <Link href={`/players?player=${encodeURIComponent(player.id)}`} className="text-sm font-semibold text-[var(--club,#f0b45a)] underline-offset-4 hover:underline">
                  Profile
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Fixtures</h2>
        {fixtures.length === 0 ? (
          <p className="mt-4 text-base text-white/70">No fixtures have been added for your teams yet.</p>
        ) : (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {fixtures.map((fixture) => (
              <FixtureTicket
                key={`${fixture.date}-${fixture.kickOff}-${fixture.home}-${fixture.away}`}
                ageGroup={fixture.ageGroup}
                home={fixture.home}
                away={fixture.away}
                when={fixtureWhen(fixture)}
                recordHref={canRecord ? `/record?game=${encodeURIComponent(fixtureRecordKey(fixture))}` : undefined}
                accent={accentFor(fixture.home, fixture.away)}
              />
            ))}
          </ul>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Recent results</h2>
        <p className="mt-2 text-sm leading-6 text-white/70">
          Scores for your teams. The Veo link for a game sits on that result.
        </p>
        {clubRecorded.length === 0 ? (
          <p className="mt-4 text-base text-white/70">No results have been recorded for your teams yet.</p>
        ) : (
          <RevealResults>
            {clubRecorded.map((result) => {
              const watch = veoUrlFor(result.id);
              return (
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
                  accent={accentFor(result.home, result.away)}
                  recordHref={canRecord ? `/record?game=${encodeURIComponent(result.key)}` : undefined}
                  camera={
                    watch ? (
                      <WatchCamera href={watch} home={result.home} away={result.away} tone="orange" />
                    ) : (
                      <p className="text-xs text-white/45">Veo link not added yet</p>
                    )
                  }
                />
              );
            })}
          </RevealResults>
        )}
        <h3 className="mt-8 text-lg font-semibold text-white">{previousSeason.name} results</h3>
        {pastResults.length === 0 ? (
          <p className="mt-4 text-base text-white/70">
            None of your teams have {previousSeason.name} results linked yet.
          </p>
        ) : (
          <RevealResults>
            {pastResults.map((result) => {
              const watch = veoUrlFor(result.id);
              const played = result.note === "score";
              return (
                <ResultTicket
                  key={result.id}
                  division={result.division}
                  status={result.stage === "final" ? "Final" : played ? "Full time" : result.note === "cancelled" ? "Cancelled" : "Walkover"}
                  home={result.home}
                  away={result.away}
                  quiet={!played}
                  highlight={result.stage === "final"}
                  score={
                    played ? (
                      <>
                        {result.homeScore}
                        <span className="px-1">–</span>
                        {result.awayScore}
                      </>
                    ) : result.note === "cancelled" ? (
                      "Cancelled"
                    ) : (
                      "Walkover"
                    )
                  }
                  meta={result.displayDate}
                  accent={accentFor(result.home, result.away)}
                  camera={watch ? <WatchCamera href={watch} home={result.home} away={result.away} tone="orange" /> : undefined}
                />
              );
            })}
          </RevealResults>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">League tables</h2>
        {divisions.length === 0 ? (
          <p className="mt-4 text-base text-white/70">
            None of your teams are in the Winter League tables yet. The public tables are on the{" "}
            <Link href="/league-tables" className="font-semibold text-[var(--club,#f0b45a)] underline">
              league tables page
            </Link>
            .
          </p>
        ) : (
          <div className="mt-4 space-y-8">
            {divisions.map((division) => (
              <DivisionTable key={division} division={division} teams={teams} rows={sortedStandings(standingsWithResults(division, recorded))} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Past positions</h2>
        <p className="mt-2 text-sm leading-6 text-white/70">
          Finishing places from the {previousSeason.name} for the sides linked to this account. Older seasons are not on this site.
        </p>
        {pastPositions.length === 0 ? (
          <p className="mt-4 text-base text-white/70">None of your teams are linked to a {previousSeason.name} table.</p>
        ) : (
          <div className="mt-4">
            <StandingsBoard title="Past positions">
              <table className={`${standingsTableClass} min-w-[640px]`}>
                <thead>
                  <tr className={standingsHeadClass}>
                    {["Pos", "Team", "Division", "P", "GD", "Pts"].map((heading) => (
                      <th key={heading} scope="col" className={`px-4 py-3 ${heading === "Team" || heading === "Division" ? "text-left" : "text-center"}`}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pastPositions.map((place) => (
                    <tr key={`${place.division}-${place.team}`} className={standingRowClass(place.position, place.division)}>
                      <th scope="row" className="px-4 py-3 text-center">
                        <PositionBadge position={place.position} />
                      </th>
                      <td className="px-4 py-3 font-semibold text-white">
                        <TeamName name={place.team} champion={wonPlayoffFinal(place.team)} />
                      </td>
                      <td className="px-4 py-3 text-white/75">{place.division}</td>
                      <td className={standingsCellClass}>{place.played}</td>
                      <td className={differenceClass(place.goalDifference)}>{formatDifference(place.goalDifference)}</td>
                      <td className="px-4 py-3 text-center">
                        <PointsMark value={place.points} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </StandingsBoard>
          </div>
        )}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Top goal scorers</h2>
        <p className="mt-2 text-sm leading-6 text-white/70">
          Goal totals for players at your teams. The {previousSeason.name} records team scores only, not who scored.
        </p>
        {scorers.length === 0 ? (
          <p className="mt-4 text-base text-white/70">No goal totals have been recorded for your teams yet.</p>
        ) : (
          <ol className="mt-4 overflow-hidden card">
            {scorers.map((scorer, index) => (
              <li
                key={`${scorer.team}-${scorer.name}`}
                className="flex items-center justify-between gap-4 border-t border-line px-5 py-4 first:border-t-0"
              >
                <p className="font-semibold text-brand">
                  <span className="mr-3 text-muted">{index + 1}</span>
                  {scorer.name}
                  <span className="mt-1 block text-sm font-medium text-muted">
                    {scorer.team} · {scorer.division}
                  </span>
                </p>
                <p className="text-lg font-semibold text-brand">{scorer.goals}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}

function matchAccent(teams: string[]) {
  const accents = new Map<string, string>();
  if (teams.length > 8) return (_home: string, _away: string) => null as string | null;
  for (const team of teams) {
    const color = kitAccent(team);
    if (!color) continue;
    for (const alias of [team, ...teamNamesForLookup([team])]) accents.set(alias.toLowerCase(), color);
  }
  return (home: string, away: string) => accents.get(home.toLowerCase()) ?? accents.get(away.toLowerCase()) ?? null;
}

function kitCards(teams: string[]) {
  const groups = new Map<string, { artwork: string; team: string; color: string; crest: string | null; crestAlt: string; names: string[] }>();
  for (const team of teams) {
    const artwork = kitArtwork(team);
    const current = groups.get(artwork);
    if (current) {
      current.names.push(team);
      if (!current.crest) {
        current.crest = teamCrest(team);
        current.crestAlt = crestAlt(team);
      }
      continue;
    }
    groups.set(artwork, {
      artwork,
      team,
      color: teamKit(team)?.shirt ?? "#1a1a1a",
      crest: teamCrest(team),
      crestAlt: crestAlt(team),
      names: [team],
    });
  }
  return [...groups.values()];
}

function crestAlt(team: string) {
  if (/valley\s*futsal|futsal\s*valley/i.test(team)) return "Futsal Valley Wales Academy crest";
  return "";
}

function formatDifference(value: number) {
  if (value > 0) return `+${value}`;
  return String(value);
}

function DivisionTable({ division, teams, rows }: { division: AgeGroup; teams: string[]; rows: ReturnType<typeof sortedStandings> }) {
  const hasResults = rows.some((row) => row.played > 0);

  return (
    <StandingsBoard title={<DivisionName division={division} />} note={hasResults ? playoffNote(division) : undefined}>
      <table className={standingsTableClass}>
        <thead>
          <tr className={standingsHeadClass}>
            {["Pos", "Team", "P", "W", "D", "L", "GD", "Pts"].map((heading) => (
              <th key={heading} scope="col" className={`px-4 py-3 ${heading === "Team" ? "text-left" : "text-center"}`}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const mine = teams.includes(row.team);
            return (
              <tr
                key={row.team}
                className={standingRowClass(hasResults ? index + 1 : "–", division)}
                style={mine && kitAccent(row.team) ? { boxShadow: `inset 3px 0 0 ${kitAccent(row.team)}` } : undefined}
              >
                <th scope="row" className="px-4 py-3 text-center">
                  <PositionBadge position={hasResults ? index + 1 : "–"} />
                </th>
                <td className="px-4 py-3 font-semibold text-white">
                  <TeamName name={row.team} champion={wonPlayoffFinal(row.team)} />
                </td>
                <td className={standingsCellClass}>{row.played}</td>
                <td className={standingsCellClass}>{row.won}</td>
                <td className={standingsCellClass}>{row.drawn}</td>
                <td className={standingsCellClass}>{row.lost}</td>
                <td className={differenceClass(goalDifference(row))}>{formatDifference(goalDifference(row))}</td>
                <td className="px-4 py-3 text-center">
                  <PointsMark value={points(row)} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </StandingsBoard>
  );
}
