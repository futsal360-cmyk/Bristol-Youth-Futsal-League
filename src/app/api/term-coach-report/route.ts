import { loadPackingRecords } from "@/data/senior-leaderboard";
import { officialSideRecord, seniorSides, type SeniorSide } from "@/data/senior-teams";
import { termCoachReportResult } from "@/data/term-coach-report";
import { loadYouthPacking } from "@/data/youth-packing";
import { loadFullTimeSquad } from "@/lib/fulltime";
import { loadNationalLeague } from "@/lib/national-league";
import { canDownloadTermCoachReport } from "@/lib/term-coach-report-access";
import { termCoachReportFilename, termCoachReportPdf } from "@/lib/term-coach-report-pdf";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const source = url.searchParams.get("source") === "youth" ? "youth" : "seniors";
  const name = (url.searchParams.get("name") ?? "").trim();
  const side = (url.searchParams.get("side") ?? "").trim();
  const term = (url.searchParams.get("term") ?? "").trim();
  if (!name || !side || !/^\d{4}-\d{2}$/.test(term)) {
    return Response.json({ error: "Choose a player, team, and term." }, { status: 400 });
  }
  if (!(await canDownloadTermCoachReport({ source, name }))) {
    return Response.json({ error: "Sign in to download this report." }, { status: 401 });
  }

  const officialSeason =
    source === "seniors" && (seniorSides as readonly string[]).includes(side)
      ? await officialSeasonFor(name, side as SeniorSide)
      : null;
  const matches = source === "youth" ? (await loadYouthPacking()).matches : (await loadPackingRecords()).matches;
  const result = termCoachReportResult({
    name,
    side,
    matches,
    selectedTerm: term,
    officialSeason,
  });
  if (result.status === "empty" || result.selected.term !== term) {
    return Response.json({ error: "No packing games are recorded for this team in that term." }, { status: 404 });
  }
  if (result.status === "locked") {
    return Response.json(
      { error: `A term report can be downloaded after ${result.needed} games in that two-month term.` },
      { status: 403 },
    );
  }

  const pdf = termCoachReportPdf(result.report, result.report.name);
  const filename = termCoachReportFilename(result.report.name, result.report.side, result.report.termLabel);
  return new Response(pdf, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}

async function officialSeasonFor(name: string, side: SeniorSide) {
  const [squad, league] = await Promise.all([loadFullTimeSquad(), loadNationalLeague()]);
  return officialSideRecord(name, side, squad, league);
}
