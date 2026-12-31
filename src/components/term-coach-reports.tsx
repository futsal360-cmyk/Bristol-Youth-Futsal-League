import { CoachReportDownloads } from "@/components/coach-report-actions";
import type { PackingReportMatch } from "@/data/packing-feedback";
import type { SeniorProfile } from "@/data/senior-profiles";
import { termOptionsFor, type OfficialSeasonLine, type TermReportMatch } from "@/data/term-coach-report";

export function TermCoachReports({
  name,
  profile,
  side,
  matches = [],
  app = false,
  source = "seniors",
}: {
  name: string;
  profile: SeniorProfile | null;
  side: string;
  matches?: readonly (PackingReportMatch | TermReportMatch)[];
  app?: boolean;
  officialSeason?: OfficialSeasonLine | null;
  source?: "seniors" | "youth";
}) {
  const dated = matches.filter(isDatedMatch);
  const terms = termOptionsFor(name, side, dated);
  const title = profile?.name ?? name;
  const filenameBase = `${title} ${side} term coaches report`;

  return (
    <div className={app ? "scout-report-shell is-app" : "scout-report-shell"}>
      <div className="scout-report-toolbar">
        <CoachReportDownloads terms={terms} filenameBase={filenameBase} source={source} name={name} side={side} />
      </div>
    </div>
  );
}

function isDatedMatch(match: PackingReportMatch | TermReportMatch): match is TermReportMatch {
  return "date" in match && typeof match.date === "string" && match.date.length > 0 && "positive" in match && "negative" in match;
}
