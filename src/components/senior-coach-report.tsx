import { PackingLeagueCard } from "@/components/packing-league-card";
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
  overall,
  app = false,
}: {
  name: string;
  profile: SeniorProfile | null;
  side: SeniorSide;
  packing: readonly PackingTotals[];
  matches?: readonly PackingReportMatch[];
  overall?: number | null;
  app?: boolean;
}) {
  const report = packingCoachReport(name, side, packing, matches);
  const image = seniorPortrait(name);
  const title = profile?.name ?? name;
  const pictureLines = report?.picture.split(/(?<=\.)\s+/).filter(Boolean) ?? [];
  const missionAction = report?.priorities[0]?.how ?? report?.challenge ?? "";
  const missionParts = missionAction.split(/(?<=\.)\s+/).filter(Boolean);
  const missionLead = missionParts[0] ?? missionAction;
  const missionSupport = missionParts.slice(1).join(" ");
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
        {app ? (
          <div className="coach-report-card">
            <PackingLeagueCard name={title} side={side} image={image} overall={overall} compact />
          </div>
        ) : image ? (
          <div className="coach-report-photo-wrap">
            <img src={image} alt="" width={160} height={192} className="coach-report-photo" />
          </div>
        ) : null}
      </header>

      {report ? (
        <div className="coach-report-body">
          <section className="coach-report-picture" aria-labelledby="coach-report-picture">
            <h2 id="coach-report-picture">The big picture</h2>
            <div className="coach-report-picture-copy">
              {pictureLines.map((line, index) => (
                <p
                  key={line}
                  className={
                    index === pictureLines.length - 1
                      ? "is-priority"
                      : line.startsWith("Your main strength")
                        ? "is-strength"
                        : "is-intro"
                  }
                >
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
                    <div className="coach-report-strength-top">
                      <span className="coach-report-strength-icon" aria-hidden="true">
                        <StrengthIcon title={item.title} />
                      </span>
                      <p className="coach-report-strength-mark">Keep</p>
                    </div>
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
                  <li key={item.title} className={index === 0 ? "coach-report-priority is-main" : "coach-report-priority is-secondary"}>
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
            <div className="coach-report-challenge-top">
              <h2 id="coach-report-challenge">Your mission</h2>
              <p className="coach-report-next-match">
                <span className="coach-report-mission-mark" aria-hidden="true" />
                Next match
              </p>
            </div>
            <p className="coach-report-challenge-copy">{report.priorities[0]?.title ?? report.challenge}</p>
            {missionLead ? <p className="coach-report-mission-lead">{missionLead}</p> : null}
            {missionSupport ? <p className="coach-report-mission-support">{missionSupport}</p> : null}
          </section>
        </div>
      ) : (
        <p className="coach-report-empty coach-report-empty-block">There is not enough packing data for this side to write feedback yet.</p>
      )}
    </article>
  );
}

function StrengthIcon({ title }: { title: string }) {
  if (title === "Forward passing") {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M4 12h12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M13 7.5 18.5 12 13 16.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (title === "Looking after the ball") {
    return (
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M12 8.2v7.6M8.4 12h7.2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (title === "Dribbling choices") {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M6 16.5c2.2-4.8 4.2-7.2 6-7.2 2.4 0 2.2 5.4 4.6 5.4 1.2 0 2.2-1.2 3.4-3.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }
  if (title === "Taking players on") {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M5 16.5 12 7.5l7 9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (title === "Finding space") {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M8 8H5.5V5.5M16 8h2.5V5.5M8 16H5.5v2.5M16 16h2.5v2.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="12" cy="12" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    );
  }
  if (title === "Reading the pass") {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M3.8 12s3.2-5.2 8.2-5.2S20.2 12 20.2 12s-3.2 5.2-8.2 5.2S3.8 12 3.8 12Z" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <circle cx="12" cy="12" r="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    );
  }
  if (title === "Timing the tackle") {
    return (
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="6.4" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M12 8.6V12l2.4 1.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24">
      <path d="M7 16.5c1.6-3.8 3.4-5.8 5.2-5.8 2.2 0 2.4 3.4 4.8 3.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M6 8.2h4.2M13.8 8.2H18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
