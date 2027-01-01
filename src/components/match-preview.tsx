import type { CSSProperties } from "react";
import Link from "next/link";
import { DivisionName } from "@/components/division-name";
import { FutsalShirt, kitBadge } from "@/components/futsal-shirt";
import { matchCentreHref } from "@/components/match-centre-nav";
import { TeamName } from "@/components/team-name";
import { goalDifference, points } from "@/data/demo";
import { matchPreviewHref, type MatchPreview, type PreviewFormMark, type PreviewTeam } from "@/lib/match-preview";

export function MatchPreviewBoard({ preview }: { preview: MatchPreview }) {
  const { fixture, home, away } = preview;
  const style = {
    "--home": home.accent,
    "--away": away.accent,
  } as CSSProperties;

  return (
    <article className="match-preview" style={style}>
      <header className="match-preview-hero">
        <div className="match-preview-hero-wash" />
        <p className="match-preview-kicker">
          Match preview · <DivisionName division={preview.division} />
          {fixture.round ? ` · ${fixture.round}` : ""}
        </p>
        <div className="match-preview-hero-grid">
          <TeamHero team={home} align="home" />
          <div className="match-preview-centre">
            <p className="match-preview-vs">VS</p>
            <p className="match-preview-date">{fixture.date}</p>
            <p className="match-preview-time">{fixture.kickOff}</p>
            <p className="match-preview-venue">{preview.venueLine}</p>
            {fixture.cancelled ? <p className="match-preview-off">This fixture is cancelled</p> : null}
          </div>
          <TeamHero team={away} align="away" />
        </div>
      </header>

      <p className="match-preview-season-label">Winter League</p>
      <section className="match-preview-compare" aria-label="Season comparison">
        <CompareStat label="Position" home={rank(home.position)} away={rank(away.position)} />
        <CompareStat label="Points" home={String(home.points)} away={String(away.points)} />
        <CompareStat label="Played" home={String(home.played)} away={String(away.played)} />
        <CompareStat label="Goal difference" home={signed(home.goalDifference)} away={signed(away.goalDifference)} />
      </section>

      <div className="match-preview-grid">
        <FormCard team={home} />
        <HeadToHead preview={preview} />
        <FormCard team={away} />
      </div>

      <section className="match-preview-panel">
        <PanelHead title="League positions" href={matchCentreHref("/league-tables", preview.division)} action="Full table" />
        <div className="match-preview-table-wrap">
          <table className="match-preview-table">
            <thead>
              <tr>
                <th>Pos</th>
                <th>Team</th>
                <th>P</th>
                <th>W</th>
                <th>D</th>
                <th>L</th>
                <th>GD</th>
                <th>Pts</th>
              </tr>
            </thead>
            <tbody>
              {preview.table.map((row, index) => {
                const involved = row.team === home.name || row.team === away.name;
                return (
                  <tr key={row.team} className={involved ? "is-involved" : undefined}>
                    <td>{preview.tableHasResults ? index + 1 : "–"}</td>
                    <td>
                      <TeamName name={row.team} crestClassName="h-5 w-5" />
                    </td>
                    <td>{row.played}</td>
                    <td>{row.won}</td>
                    <td>{row.drawn}</td>
                    <td>{row.lost}</td>
                    <td>{signed(goalDifference(row))}</td>
                    <td>{points(row)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="match-preview-split">
        <ScorerCard team={home} />
        <ScorerCard team={away} />
      </div>

      <section className="match-preview-panel">
        <PanelHead title="Previous meetings" />
        {preview.meetings.length === 0 ? (
          <p className="match-preview-empty">These sides have not met in a recorded league game yet.</p>
        ) : (
          <ul className="match-preview-meetings">
            {preview.meetings.map((meeting) => (
              <li key={meeting.id}>
                <p className="match-preview-meeting-season">{meeting.season}</p>
                <p className="match-preview-meeting-teams">
                  <span>{meeting.home}</span>
                  <strong>{meeting.score}</strong>
                  <span>{meeting.away}</span>
                </p>
                <p className="match-preview-meeting-meta">
                  {meeting.date}
                  {meeting.note ? ` · ${meeting.note}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {home.squad.length > 0 || away.squad.length > 0 ? (
        <div className="match-preview-split">
          <SquadCard team={home} />
          <SquadCard team={away} />
        </div>
      ) : null}

      {preview.sameNight.length > 0 ? (
        <section className="match-preview-panel">
          <PanelHead title="Also on this night" href={matchCentreHref("/fixtures", preview.division)} action="All fixtures" />
          <ul className="match-preview-night">
            {preview.sameNight.map((item) => (
              <li key={`${item.date}-${item.kickOff}-${item.home}-${item.away}`}>
                <Link href={matchPreviewHref(item)} className="match-preview-night-link">
                  <span>
                    {item.home} vs {item.away}
                  </span>
                  <span>
                    {item.kickOff}
                    {item.venue ? ` · ${item.venue}` : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}

function TeamHero({ team, align }: { team: PreviewTeam; align: "home" | "away" }) {
  const body = (
    <>
      <FutsalShirt team={team.name} color={team.kit} badge={kitBadge(team.name)} className="match-preview-shirt" />
      <p className="match-preview-side">{align === "home" ? "Home" : "Away"}</p>
      <h1 className="match-preview-name">{team.name}</h1>
      <p className="match-preview-place">
        {team.position ? `${ordinal(team.position)} · ${team.points} pts` : team.autumnFinish ?? "Winter League"}
      </p>
      {team.description ? <p className="match-preview-kit">{team.description}</p> : null}
    </>
  );
  if (!team.href) return <div className={`match-preview-team is-${align}`}>{body}</div>;
  return (
    <Link href={team.href} className={`match-preview-team is-${align}`}>
      {body}
    </Link>
  );
}

function FormCard({ team }: { team: PreviewTeam }) {
  return (
    <section className="match-preview-panel">
      <PanelHead title={`${team.name} form`} />
      <p className="match-preview-season">{team.formSeason}</p>
      {team.form.length === 0 ? (
        <p className="match-preview-empty">No matches played yet.</p>
      ) : (
        <div className="match-preview-form">
          {team.form.map((mark, index) => (
            <FormMark key={`${team.name}-${mark}-${index}`} mark={mark} />
          ))}
        </div>
      )}
      <dl className="match-preview-record">
        <div>
          <dt>Won</dt>
          <dd>{team.formWon}</dd>
        </div>
        <div>
          <dt>Drawn</dt>
          <dd>{team.formDrawn}</dd>
        </div>
        <div>
          <dt>Lost</dt>
          <dd>{team.formLost}</dd>
        </div>
        <div>
          <dt>Goals</dt>
          <dd>
            {team.formGoalsFor}–{team.formGoalsAgainst}
          </dd>
        </div>
      </dl>
    </section>
  );
}

function HeadToHead({ preview }: { preview: MatchPreview }) {
  const { headToHead, home, away } = preview;
  return (
    <section className="match-preview-panel match-preview-h2h">
      <PanelHead title="Head to head" />
      <div className="match-preview-h2h-grid">
        <div>
          <p>{headToHead.homeWins}</p>
          <span>{home.name}</span>
        </div>
        <div>
          <p>{headToHead.draws}</p>
          <span>Draws</span>
        </div>
        <div>
          <p>{headToHead.awayWins}</p>
          <span>{away.name}</span>
        </div>
      </div>
    </section>
  );
}

function ScorerCard({ team }: { team: PreviewTeam }) {
  return (
    <section className="match-preview-panel">
      <PanelHead title={`${team.name} top scorers`} href={team.href ?? undefined} action="Team page" />
      <p className="match-preview-season">{team.scorerSeason}</p>
      {team.scorers.length === 0 ? (
        <p className="match-preview-empty">
          {team.scorerSeason === "Autumn League"
            ? "Autumn League results list team scores only, not who scored."
            : "No goals recorded yet."}
        </p>
      ) : (
        <ol className="match-preview-scorers">
          {team.scorers.map((scorer, index) => (
            <li key={`${team.name}-${scorer.name}`}>
              <span>
                <em>{index + 1}</em>
                {scorer.name}
              </span>
              <strong>{scorer.goals}</strong>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function SquadCard({ team }: { team: PreviewTeam }) {
  return (
    <section className="match-preview-panel">
      <PanelHead title={`${team.name} squad`} />
      {team.squad.length === 0 ? (
        <p className="match-preview-empty">No players registered yet.</p>
      ) : (
        <ul className="match-preview-squad">
          {team.squad.map((player) => (
            <li key={player.id}>
              <Link href={`/players?player=${encodeURIComponent(player.id)}`}>
                <span>{player.name}</span>
                <strong>{player.number}</strong>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function CompareStat({ label, home, away }: { label: string; home: string; away: string }) {
  return (
    <div className="match-preview-stat">
      <p>{home}</p>
      <span>{label}</span>
      <p>{away}</p>
    </div>
  );
}

function PanelHead({ title, href, action }: { title: string; href?: string; action?: string }) {
  return (
    <div className="match-preview-panel-head">
      <h2>{title}</h2>
      {href && action ? (
        <Link href={href} className="match-preview-action">
          {action}
        </Link>
      ) : null}
    </div>
  );
}

function FormMark({ mark }: { mark: PreviewFormMark }) {
  return <span className={`match-preview-mark is-${mark.toLowerCase()}`}>{mark}</span>;
}

function rank(position: number | null) {
  return position ? ordinal(position) : "–";
}

function signed(value: number) {
  return value > 0 ? `+${value}` : String(value);
}

function ordinal(value: number) {
  const remainder = value % 100;
  if (remainder >= 11 && remainder <= 13) return `${value}th`;
  if (value % 10 === 1) return `${value}st`;
  if (value % 10 === 2) return `${value}nd`;
  if (value % 10 === 3) return `${value}rd`;
  return `${value}th`;
}

export function MatchPreviewMissing() {
  return (
    <div className="match-preview-missing">
      <p>Match preview</p>
      <h1>That fixture could not be found</h1>
      <Link href="/fixtures">Back to fixtures</Link>
    </div>
  );
}
