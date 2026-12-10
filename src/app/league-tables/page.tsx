import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { LeaguePage } from "@/components/page-band";
import { LeagueTable } from "@/components/league-table";
import { selectedDivision } from "@/data/demo";

export const metadata: Metadata = {
  title: "League Tables",
};

export default function LeagueTablesPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  return (
    <LeaguePage>
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Tables</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">League tables</h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-white/70">
        The table for the division you select. Winter League matches have not been played yet, so these places are not ranked.
      </p>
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
  const division = selectedDivision((await searchParams).division);
  return <LeagueTable division={division} path="/league-tables" framed={false} />;
}
