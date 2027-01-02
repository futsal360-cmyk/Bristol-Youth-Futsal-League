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
  StandingsHead,
  playoffNote,
  standingsCellClass,
  standingRowClass,
  standingsTableClass,
} from "@/components/standings-board";
import { TeamName } from "@/components/team-name";
import { WatchCamera } from "@/components/watch-camera";
import { fixtureWhen, goalDifference, points, sortedStandings, teamNamesForLookup, type AgeGroup, type Fixture } from "@/data/demo";
import { fixtureRecordKey } from "@/data/fixture-sheet";
import { matchPreviewHref } from "@/lib/match-preview";
import { veoUrlFor } from "@/data/match-videos";
import { mvpNote, type PreviousResult } from "@/data/previous-results";
import { previousDivisionLabel, previousSeason, wonPlayoffFinal, type PreviousPosition } from "@/data/previous-season";
import { resultNote, standingsWithResults, type SheetResult } from "@/data/result-sheet";
import { isCheltenhamSpaGirlsTeam, kitAccent, kitArtwork, teamKit } from "@/data/team-kits";
import type { HighlightClip } from "@/data/veo-highlights";
import { HighlightReel } from "@/components/highlight-reel";
import { MatchCentreNav } from "@/components/match-centre-nav";
import { SquadDirectory } from "@/components/squad-directory";
import type { ClubPlayer } from "@/lib/clubs";
import { clubEditWindowOpen, type PendingMatch } from "@/lib/match-entry";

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
  adminEntry = false,
  pending = [],
  accent = null,
  highlights = [],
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
  adminEntry?: boolean;
  pending?: PendingMatch[];
  accent?: string | null;
  highlights?: (HighlightClip & { label: string })[];
}) {
  const accentFor = matchAccent(teams, accent);
  const entryHref = (key: string) =>
    adminEntry ? `/record?game=${encodeURIComponent(key)}` : `/club/match?game=${encodeURIComponent(key)}`;
  const fixtureLabel = (date: string) => (adminEntry ? "Edit game" : clubEditWindowOpen(date) ? "Enter result" : "View game");
  const resultLabel = adminEntry ? "Edit game" : "View result";
  const pendingLabel = (date: string) => (adminEntry ? "Confirm result" : clubEditWindowOpen(date) ? "Edit result" : "View result");
  const latest = clubRecorded[0];
  const latestWatch = latest ? (latest.veo ?? veoUrlFor(latest.id)) : null;
  const nextFixture = fixtures.find((fixture) => !fixture.cancelled) ?? fixtures[0];

  return (
    <>
      <div className="mt-7 sm:mt-12">
        <h2 className="club-section-title text-lg font-semibold tracking-tight text-white sm:text-xl">Match centre</h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-5 text-white/70 sm:mt-2 sm:leading-6">
          The next game and the latest result for {name}.
        </p>
        {divisions.length > 0 ? (
          <div className="mt-3 grid gap-3 sm:mt-4">
            {divisions.map((division) => (
              <div key={division}>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--club,#f0b45a)]">{division}</p>
                <div className="mt-2">
                  <MatchCentreNav division={division} />
                </div>
              </div>
            ))}
          </div>
        ) : null}
        <div className="mt-3 grid gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--club,#f0b45a)]">Next match</h3>
            {nextFixture ? (
              <ul className="mt-3">
                <FixtureTicket
                  ageGroup={nextFixture.ageGroup}
                  home={nextFixture.home}
                  away={nextFixture.away}
                  when={fixtureWhen(nextFixture)}
                  cancelled={nextFixture.cancelled}
                  previewHref={nextFixture.cancelled ? undefined : matchPreviewHref(nextFixture)}
                  recordHref={canRecord && !nextFixture.cancelled ? entryHref(fixtureRecordKey(nextFixture)) : undefined}
                  recordLabel={fixtureLabel(nextFixture.date)}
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

      {pending.length > 0 ? (
        <div className="mt-7 sm:mt-12">
          <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
            {adminEntry ? "Waiting for confirmation" : "Waiting for the league"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
            {adminEntry
              ? "These club results stay off the public tables until you confirm them."
              : "These results stay off the public tables until the league confirms them. You can still change a result until then, within 7 days either side of the game."}
          </p>
          <RevealResults>
            {pending.map((result) => (
              <ResultTicket
                key={result.key}
                division={result.division}
                status="Waiting"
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
                accent={accentFor(result.home, result.away)}
                recordHref={canRecord ? entryHref(result.key) : undefined}
                recordLabel={pendingLabel(result.displayDate)}
              />
            ))}
          </RevealResults>
        </div>
      ) : null}

      <HighlightReel clips={highlights} />

      <div className="mt-7 sm:mt-12">
        <h2 className="club-section-title text-lg font-semibold tracking-tight text-white sm:text-xl">Squad</h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-5 text-white/70 sm:mt-2 sm:leading-6">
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
          <SquadDirectory players={players} showContacts={showContacts} accent={accent} filterByTeam={false} />
        )}
      </div>

      <div className="mt-7 sm:mt-12">
        <h2 className="club-section-title text-lg font-semibold tracking-tight text-white sm:text-xl">Fixtures</h2>
        {fixtures.length === 0 ? (
          <p className="mt-4 text-base text-white/70">No fixtures have been added for your teams yet.</p>
        ) : (
          <ul className="mt-3 grid gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-2">
            {fixtures.map((fixture) => (
              <FixtureTicket
                key={`${fixture.date}-${fixture.kickOff}-${fixture.home}-${fixture.away}`}
                ageGroup={fixture.ageGroup}
                home={fixture.home}
                away={fixture.away}
                when={fixtureWhen(fixture)}
                cancelled={fixture.cancelled}
                previewHref={fixture.cancelled ? undefined : matchPreviewHref(fixture)}
                recordHref={canRecord && !fixture.cancelled ? entryHref(fixtureRecordKey(fixture)) : undefined}
                recordLabel={fixtureLabel(fixture.date)}
                accent={accentFor(fixture.home, fixture.away)}
              />
            ))}
          </ul>
        )}
      </div>

      <div className="mt-7 sm:mt-12">
        <h2 className="club-section-title text-lg font-semibold tracking-tight text-white sm:text-xl">Recent results</h2>
        <p className="mt-1.5 text-sm leading-5 text-white/70 sm:mt-2 sm:leading-6">
          Scores for your teams. The Veo link for a game sits on that result.
        </p>
        {clubRecorded.length === 0 ? (
          <p className="mt-4 text-base text-white/70">No results have been recorded for your teams yet.</p>
        ) : (
          <RevealResults>
            {clubRecorded.map((result) => {
              const watch = result.veo ?? veoUrlFor(result.id);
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
                  recordHref={canRecord ? entryHref(result.key) : undefined}
                  recordLabel={resultLabel}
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
        <h3 className="mt-5 text-base font-semibold text-white sm:mt-8 sm:text-lg">{previousSeason.name} results</h3>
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
                  division={previousDivisionLabel(result.division)}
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
                  note={mvpNote(result)}
                  accent={accentFor(result.home, result.away)}
                  camera={watch ? <WatchCamera href={watch} home={result.home} away={result.away} tone="orange" /> : undefined}
                />
              );
            })}
          </RevealResults>
        )}
      </div>

      <div className="mt-7 sm:mt-12">
        <h2 className="club-section-title text-lg font-semibold tracking-tight text-white sm:text-xl">League tables</h2>
        {divisions.length === 0 ? (
          <p className="mt-4 text-base text-white/70">
            None of your teams are in the Winter League tables yet. The public tables are on the{" "}
            <Link href="/league-tables" className="font-semibold text-[var(--club,#f0b45a)] underline">
              league tables page
            </Link>
            .
          </p>
        ) : (
          <div className="mt-3 space-y-5 sm:mt-4 sm:space-y-8">
            {divisions.map((division) => (
              <DivisionTable
                key={division}
                division={division}
                teams={teams}
                rows={sortedStandings(standingsWithResults(division, recorded))}
                accent={accent}
              />
            ))}
          </div>
        )}
      </div>

      <div className="mt-7 sm:mt-12">
        <h2 className="club-section-title text-lg font-semibold tracking-tight text-white sm:text-xl">Past positions</h2>
        <p className="mt-1.5 text-sm leading-5 text-white/70 sm:mt-2 sm:leading-6">
          Finishing places from the {previousSeason.name} for the sides linked to this account. Older seasons are not on this site.
        </p>
        {pastPositions.length === 0 ? (
          <p className="mt-4 text-base text-white/70">None of your teams are linked to a {previousSeason.name} table.</p>
        ) : (
          <div className="mt-4">
            <StandingsBoard title="Past positions">
              <table className={`${standingsTableClass} min-w-[640px]`}>
                <thead>
                  <StandingsHead columns={["Pos", "Team", "Division", "P", "GD", "Pts"]} />
                </thead>
                <tbody>
                  {pastPositions.map((place) => (
                    <tr key={`${place.division}-${place.team}`} className={standingRowClass(place.position, place.division)}>
                      <td className="px-4 py-3 text-center">
                        <PositionBadge position={place.position} />
                      </td>
                      <td className="px-4 py-3 font-semibold text-white">
                        <TeamName name={place.team} champion={wonPlayoffFinal(place.team)} />
                      </td>
                      <td className="px-4 py-3 text-white/75">{previousDivisionLabel(place.division)}</td>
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

      <div className="mt-7 sm:mt-12">
        <h2 className="club-section-title text-lg font-semibold tracking-tight text-white sm:text-xl">Top goal scorers</h2>
        <p className="mt-1.5 text-sm leading-5 text-white/70 sm:mt-2 sm:leading-6">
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

export function ClubIdentity({
  teams,
  logoUrl = null,
  compact = false,
}: {
  teams: string[];
  logoUrl?: string | null;
  compact?: boolean;
}) {
  const kits = kitCards(teams);
  const showShirts = kits.length > 0 && kits.length <= 8;
  const crest = kits.find((kit) => kit.crest);
  if (!showShirts && !logoUrl) return null;
  const mark = compact ? "h-11 w-11 sm:h-16 sm:w-16" : "h-20 w-20 sm:h-24 sm:w-24";
  return (
    <div className={`${compact ? "" : "ml-auto"} flex shrink-0 items-center gap-2 sm:gap-3`}>
      {logoUrl ? (
        <img src={logoUrl} alt="" width={96} height={96} className={`${mark} rounded-2xl bg-white object-contain p-1`} />
      ) : crest?.crest ? (
        <img src={crest.crest} alt={crest.crestAlt} width={96} height={96} className={`${mark} object-contain`} />
      ) : null}
      {showShirts
        ? kits.map((kit) => (
            <FutsalShirt key={kit.artwork} team={kit.team} color={kit.color} className={compact ? "w-10 sm:w-14" : "w-16 sm:w-24"} />
          ))
        : null}
    </div>
  );
}

function teamAccent(team: string, fallback: string | null) {
  return kitAccent(team) ?? fallback;
}

function matchAccent(teams: string[], fallback: string | null) {
  const accents = new Map<string, string>();
  const names = new Set<string>();
  if (teams.length > 8) return (_home: string, _away: string) => null as string | null;
  for (const team of teams) {
    const aliases = [team, ...teamNamesForLookup([team])];
    for (const alias of aliases) names.add(alias.toLowerCase());
    const color = kitAccent(team);
    if (!color) continue;
    for (const alias of aliases) accents.set(alias.toLowerCase(), color);
  }
  return (home: string, away: string) => {
    const known = accents.get(home.toLowerCase()) ?? accents.get(away.toLowerCase());
    if (known) return known;
    if (!fallback) return null;
    if (names.has(home.toLowerCase()) || names.has(away.toLowerCase())) return fallback;
    return null;
  };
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
  if (/bradley\s*stoke/i.test(team)) return "Bradley Stoke Youth FC crest";
  if (isCheltenhamSpaGirlsTeam(team)) return "Cheltenham Spa Women FC crest";
  if (/\bclevedon(?:\s+united)?\b/i.test(team)) return "Clevedon United FC crest";
  if (/\bbanwell\b/i.test(team)) return "Banwell FC crest";
  return "";
}

function formatDifference(value: number) {
  if (value > 0) return `+${value}`;
  return String(value);
}

function DivisionTable({
  division,
  teams,
  rows,
  accent,
}: {
  division: AgeGroup;
  teams: string[];
  rows: ReturnType<typeof sortedStandings>;
  accent: string | null;
}) {
  const hasResults = rows.some((row) => row.played > 0);

  return (
    <StandingsBoard title={<DivisionName division={division} />} note={hasResults ? playoffNote(division) : undefined}>
      <table className={standingsTableClass}>
        <thead>
          <StandingsHead columns={["Pos", "Team", "P", "W", "D", "L", "GD", "Pts"]} />
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const mine = teams.includes(row.team);
            return (
              <tr
                key={row.team}
                className={standingRowClass(hasResults ? index + 1 : "–", division)}
                style={mine && teamAccent(row.team, accent) ? { boxShadow: `inset 3px 0 0 ${teamAccent(row.team, accent)}` } : undefined}
              >
                <td className="px-4 py-3 text-center">
                  <PositionBadge position={hasResults ? index + 1 : "–"} />
                </td>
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
