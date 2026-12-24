import { SeniorLogo } from "@/components/senior-logo";
import { packingCoachReport, type PackingReportMatch } from "@/data/packing-feedback";
import type { PackingTotals } from "@/data/senior-leaderboard";
import { seniorPortrait, type SeniorProfile } from "@/data/senior-profiles";
import type { SeniorSide } from "@/data/senior-teams";

export function SeniorCoachReport({
  name,
  profile,
  side,
  packing,
  matches = [],
  app = false,
}: {
  name: string;
  profile: SeniorProfile | null;
  side: SeniorSide;
  packing: readonly PackingTotals[];
  matches?: readonly PackingReportMatch[];
  app?: boolean;
}) {
  const report = packingCoachReport(name, side, packing, matches);
  const image = seniorPortrait(name);
  const title = profile?.name ?? name;
  const pictureLines = report?.picture.split(/(?<=\.)\s+/).filter(Boolean) ?? [];
  return (
    <article className={app ? "coach-report coach-report-app" : "coach-report"}>
      <header className="coach-report-head">
        <div className="coach-report-identity">
          {app ? null : <SeniorLogo className="coach-report-logo" />}
          <div className="min-w-0">
            <p className="coach-report-kicker">Futsal 360 · {side}</p>
            <h1 className="coach-report-name">{title}</h1>
            <p className="coach-report-label">Coaches report</p>
          </div>
        </div>
        {image ? (
          <img src={image} alt="" width={app ? 96 : 160} height={app ? 112 : 192} className="coach-report-photo" />
        ) : null}
      </header>

      {report ? (
        <div className="coach-report-body">
          <section className="coach-report-picture" aria-labelledby="coach-report-picture">
            <h2 id="coach-report-picture">The big picture</h2>
            <div className="coach-report-picture-copy">
              {pictureLines.map((line, index) => (
                <p key={line} className={index === pictureLines.length - 1 ? "is-focus" : undefined}>
                  {line}
                </p>
              ))}
            </div>
          </section>

          <section className="coach-report-strengths" aria-labelledby="coach-report-strengths">
            <h2 id="coach-report-strengths">Your strengths</h2>
            {report.strengths.length > 0 ? (
              <ul className="coach-report-strength-grid">
                {report.strengths.map((item) => (
                  <li key={item.title} className="coach-report-strength">
                    <p className="coach-report-strength-mark" aria-hidden="true">
                      Keep
                    </p>
                    <h3>{item.title}</h3>
                    <p className="coach-report-strength-text">{item.text}</p>
                    <p className="coach-report-benefit">{item.benefit}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="coach-report-empty">{report.strength}</p>
            )}
          </section>

          <section className="coach-report-priorities" aria-labelledby="coach-report-priorities">
            <h2 id="coach-report-priorities">Your development priorities</h2>
            {report.priorities.length > 0 ? (
              <ol className="coach-report-priority-list">
                {report.priorities.map((item, index) => (
                  <li key={item.title} className="coach-report-priority">
                    <div className="coach-report-priority-head">
                      <span className="coach-report-priority-index">{String(index + 1).padStart(2, "0")}</span>
                      <div>
                        <p className="coach-report-priority-rank">{index === 0 ? "Main priority" : "Secondary"}</p>
                        <h3>{item.title}</h3>
                      </div>
                    </div>
                    <div className="coach-report-priority-parts">
                      <div className="coach-report-part">
                        <p className="coach-report-part-label">The issue</p>
                        <p>{item.issue}</p>
                      </div>
                      <div className="coach-report-part">
                        <p className="coach-report-part-label">Why it matters</p>
                        <p>{item.why}</p>
                      </div>
                      <div className="coach-report-how">
                        <p className="coach-report-part-label">
                          <svg viewBox="0 0 24 24" className="coach-report-target" aria-hidden="true">
                            <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
                            <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
                            <circle cx="12" cy="12" r="1.2" fill="currentColor" />
                          </svg>
                          Your coaching action
                        </p>
                        <p>{item.how}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="coach-report-empty">{report.development}</p>
            )}
          </section>

          <section className="coach-report-challenge" aria-labelledby="coach-report-challenge">
            <p className="coach-report-mission">Personal mission</p>
            <h2 id="coach-report-challenge">Your next match challenge</h2>
            <p className="coach-report-challenge-copy">{report.challenge}</p>
          </section>
        </div>
      ) : (
        <p className="coach-report-empty coach-report-empty-block">There is not enough packing data for this side to write feedback yet.</p>
      )}
    </article>
  );
}
