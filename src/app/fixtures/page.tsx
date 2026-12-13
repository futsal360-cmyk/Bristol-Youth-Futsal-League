import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { LeaguePage } from "@/components/page-band";
import { FixtureList } from "@/components/upcoming-fixtures";
import { DivisionChips } from "@/components/division-chips";
import { selectedDivision } from "@/data/demo";
import { divisionMetadata, redirectDefaultDivision } from "@/lib/division-meta";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}): Promise<Metadata> {
  return divisionMetadata("/fixtures", (await searchParams).division, "fixtures");
}

export default function FixturesPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  return (
    <LeaguePage>
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Schedule</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Fixtures</h1>
      <div className="mt-8">
        <Suspense fallback={<PageSkeleton label="Loading fixtures…" />}>
          <SelectedFixtures searchParams={searchParams} />
        </Suspense>
      </div>
    </LeaguePage>
  );
}

async function SelectedFixtures({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  const divisionValue = (await searchParams).division;
  redirectDefaultDivision(divisionValue, "/fixtures");
  const division = selectedDivision(divisionValue);
  return (
    <>
      <p className="text-sm font-semibold text-[#f0b45a]">Division</p>
      <DivisionChips selected={division} path="/fixtures" />
      <div className="mt-8">
        <FixtureList division={division} />
      </div>
    </>
  );
}
