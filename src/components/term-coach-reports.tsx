import { CoachReportDownloads } from "@/components/coach-report-actions";
import { SeniorLogo } from "@/components/senior-logo";
import type { PackingReportMatch } from "@/data/packing-feedback";
import { seniorPortrait, type SeniorProfile } from "@/data/senior-profiles";
import {
  termCoachReportsForDownload,
  type OfficialSeasonLine,
  type TermCoachReport,
  type TermReportMatch,
} from "@/data/term-coach-report";

export function TermCoachReports({
  name,
  profile,
  side,
  matches = [],
  app = false,
  officialSeason = null,
}: {
  name: string;
  profile: SeniorProfile | null;
  side: string;
  matches?: readonly (PackingReportMatch | TermReportMatch)[];
  app?: boolean;
  officialSeason?: OfficialSeasonLine | null;
}) {
  const dated = matches.filter(isDatedMatch);
  const { terms, reports } = termCoachReportsForDownload({
    name,
    side,
    matches: dated,
    officialSeason,
  });
  const image = seniorPortrait(name);
  const title = profile?.name ?? name;
  const filenameBase = `${title} ${side} term coaches report`;

  return (
    <div className={app ? "scout-report-shell is-app" : "scout-report-shell"}>
      <div className="scout-report-toolbar">
        <CoachReportDownloads terms={terms} filenameBase={filenameBase} />
      </div>
      <div className="scout-report-print-store">
        {reports.map(({ term, report }) => (
          <ScoutReportDocument key={term.term} report={report} image={image} title={title} />
        ))}
      </div>
    </div>
  );
}

function ScoutReportDocument({ report, image, title }: { report: TermCoachReport; image: string; title: string }) {
  return (
    <article className="coach-report scout-report" data-term={report.term}>
      <header className="scout-report-cover">
        <div className="scout-report-brand">
          <SeniorLogo className="scout-report-logo" />
          <div>
            <p className="scout-report-kicker">Futsal 360 · Confidential development report</p>
            <p className="scout-report-doc-type">Term coaches report</p>
          </div>
        </div>
        <div className="scout-report-identity">
          <div>
            <h1>{title}</h1>
            <p className="scout-report-meta">
              {report.side} · {report.termLabel}
              {report.inProgress ? " · term in progress" : ""}
            </p>
            <p className="scout-report-pool">{report.poolLine}</p>
          </div>
          {image ? <img src={image} alt="" width={120} height={144} className="scout-report-photo" /> : null}
        </div>
      </header>

      <section className="scout-report-section" aria-labelledby="scout-summary">
        <p className="scout-report-index">01</p>
        <h2 id="scout-summary">Summary</h2>
        <div className="scout-report-prose">
          {report.summary.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </section>

      <section className="scout-report-section" aria-labelledby="scout-player">
        <p className="scout-report-index">02</p>
        <h2 id="scout-player">The player this term</h2>
        <dl className="scout-report-figures">
          {report.figures.map((figure) => (
            <div key={figure.label}>
              <dt>{figure.label}</dt>
              <dd>{figure.player}</dd>
              <p>
                Squad {figure.squad} · {figure.rank}
              </p>
              <p className="scout-report-figure-note">{figure.note}</p>
            </div>
          ))}
        </dl>
        <p className="scout-report-rate-line">
          Net packing {report.netPerTwenty} per 20 minutes. Weighted packing {report.weightedPerTwenty} per 20 minutes.
          {report.shotsPerTwenty ? ` Shots ${report.shotsPerTwenty} per 20 minutes.` : ""}
        </p>
        {report.officialSeason ? (
          <p className="scout-report-season">
            Season official competition record: {report.officialSeason.appearances} appearances, {report.officialSeason.goals} goals. These are not term totals.
          </p>
        ) : (
          <p className="scout-report-season">Official competition goals are not recorded for this team on a term basis, so they are left out.</p>
        )}
      </section>

      <section className="scout-report-section" aria-labelledby="scout-evidence">
        <p className="scout-report-index">03</p>
        <h2 id="scout-evidence">The evidence</h2>
        <p className="scout-report-lead">Each figure is the player’s rate per 20 minutes in this term, set next to the ranking pool named above.</p>
        <div className="scout-report-table-wrap">
          <table className="scout-report-table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Player</th>
                <th>Squad</th>
                <th>Gap</th>
                <th>Rank</th>
              </tr>
            </thead>
            <tbody>
              {report.evidence.map((row) => (
                <tr key={row.label}>
                  <th scope="row">
                    {row.label}
                    {row.lowerIsBetter ? <span>Lower is stronger</span> : null}
                  </th>
                  <td>{row.playerText}</td>
                  <td>{row.squadText}</td>
                  <td className={row.favourable == null ? undefined : row.favourable ? "is-up" : "is-down"}>{row.gapText}</td>
                  <td>{row.rankText}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="scout-report-bars">
          {report.evidence.map((row) => (
            <li key={row.label}>
              <p>
                <span>{row.label}</span>
                <span>{row.playerText}</span>
              </p>
              <div className="scout-report-bar" aria-hidden="true">
                <span style={{ width: `${barWidth(row.playerRate, row.squadRate)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="scout-report-section" aria-labelledby="scout-strengths">
        <p className="scout-report-index">04</p>
        <h2 id="scout-strengths">Strengths and development</h2>
        {report.packingReport ? (
          <>
            <div className="scout-report-split">
              <div>
                <h3>Strengths</h3>
                {report.packingReport.strengths.length > 0 ? (
                  <ul className="scout-report-cards">
                    {report.packingReport.strengths.map((item) => {
                      const figure = report.evidence.find((row) => row.label === item.title);
                      return (
                        <li key={item.title}>
                          <p className="scout-report-card-kicker">Keep</p>
                          <h4>{item.title}</h4>
                          {figure ? (
                            <p className="scout-report-card-figure">
                              {figure.playerText} per 20 min · squad {figure.squadText} · {figure.rankText}
                            </p>
                          ) : null}
                          <p>{item.text}</p>
                          <p className="scout-report-card-benefit">{item.benefit}</p>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p>{report.packingReport.strength}</p>
                )}
              </div>
              <div>
                <h3>Development priorities</h3>
                {report.packingReport.priorities.length > 0 ? (
                  <ol className="scout-report-cards">
                    {report.packingReport.priorities.map((item, index) => {
                      const figure = report.evidence.find((row) => row.label === item.title);
                      return (
                        <li key={item.title}>
                          <p className="scout-report-card-kicker">{index === 0 ? "Main priority" : "Secondary"}</p>
                          <h4>{item.title}</h4>
                          {figure ? (
                            <p className="scout-report-card-figure">
                              {figure.playerText} per 20 min · squad {figure.squadText} · {figure.rankText}
                            </p>
                          ) : null}
                          <p>{item.issue}</p>
                          <p>{item.why}</p>
                          <p className="scout-report-card-benefit">{item.how}</p>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p>{report.packingReport.development}</p>
                )}
              </div>
            </div>
            <div className="scout-report-mission">
              <h3>Next coaching action</h3>
              <p>{report.packingReport.nextStep}</p>
            </div>
          </>
        ) : (
          <p>There are not enough comparable packing games in this term to rank strengths against the squad. The figures above still come from the games that were played.</p>
        )}
      </section>

      <section className="scout-report-section" aria-labelledby="scout-matches">
        <p className="scout-report-index">05</p>
        <h2 id="scout-matches">Matches in this term</h2>
        <div className="scout-report-table-wrap">
          <table className="scout-report-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Opponent</th>
                <th>Result</th>
                <th>Rating</th>
                <th>Time</th>
                <th>Net packing</th>
              </tr>
            </thead>
            <tbody>
              {report.matches.map((match) => (
                <tr key={`${match.date}-${match.opponent}`}>
                  <td>{match.dateLabel}</td>
                  <th scope="row">{match.opponent}</th>
                  <td>{match.result}</td>
                  <td>{match.rating}</td>
                  <td>{match.time}</td>
                  <td>{match.packing}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="scout-report-section" aria-labelledby="scout-awards">
        <p className="scout-report-index">06</p>
        <h2 id="scout-awards">Awards and recognition</h2>
        {report.playerOfTheTerm ? <p className="scout-report-award-lead">{report.playerOfTheTerm}</p> : null}
        {report.awards.length > 0 ? (
          <ul className="scout-report-awards">
            {report.awards.map((award) => (
              <li key={award.title}>
                <strong>{award.place}</strong> {award.title}
                <span>{award.stat}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>{report.playerOfTheTerm ? "No other term award placed this player in the top three." : "No term award placed this player in the top three."}</p>
        )}
        {report.inProgress ? <p>Player of the term is awarded only after the term has finished.</p> : null}
      </section>

      <section className="scout-report-section scout-report-notes" aria-labelledby="scout-notes">
        <p className="scout-report-index">07</p>
        <h2 id="scout-notes">Coach notes</h2>
        <p>This space is for the coach. The notes above are written only from the recorded term figures.</p>
        <div className="scout-report-write-lines" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </section>

      <footer className="scout-report-foot">
        <p>{report.dataNote}</p>
        <p>Prepared for player development. Futsal 360.</p>
      </footer>
    </article>
  );
}

function isDatedMatch(match: PackingReportMatch | TermReportMatch): match is TermReportMatch {
  return "date" in match && typeof match.date === "string" && match.date.length > 0 && "positive" in match && "negative" in match;
}

function barWidth(player: number, squad: number | null) {
  const peak = Math.max(Math.abs(player), Math.abs(squad ?? 0), 0.25);
  return Math.max(8, Math.min(100, (Math.abs(player) / peak) * 100));
}
