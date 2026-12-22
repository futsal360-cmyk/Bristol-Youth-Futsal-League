import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { LeaguePage } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { LeagueTable } from "@/components/league-table";
import { MatchCentreNav } from "@/components/match-centre-nav";
import { selectedDivision } from "@/data/demo";
import { divisionMetadata, redirectDefaultDivision } from "@/lib/division-meta";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}): Promise<Metadata> {
  return divisionMetadata("/league-tables", (await searchParams).division, "table");
}

export default function LeagueTablesPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  return (
    <LeaguePage>
      <StagePanel>
        <PageHeading kicker="Tables" title="League tables" />
      </StagePanel>
      <div className="mt-8">
        <Suspense fallback={<PageSkeleton label="Loading the table…" />}>
          <SelectedTable searchParams={searchParams} />
        </Suspense>
      </div>
    </LeaguePage>
  );
}

async function SelectedTable({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  const divisionValue = (await searchParams).division;
  redirectDefaultDivision(divisionValue, "/league-tables");
  const division = selectedDivision(divisionValue);
  return (
    <>
      <MatchCentreNav current="table" division={division} />
      <div className="mt-6">
        <LeagueTable division={division} path="/league-tables" framed={false} />
      </div>
    </>
  );
}
