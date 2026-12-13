import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { LeaguePage } from "@/components/page-band";
import { LeagueTable } from "@/components/league-table";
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
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Tables</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">League tables</h1>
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
  return <LeagueTable division={division} path="/league-tables" framed={false} />;
}
