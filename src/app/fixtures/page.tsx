import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { LeaguePage } from "@/components/page-band";
import { FixtureList } from "@/components/upcoming-fixtures";
import { DivisionChips } from "@/components/division-chips";
import { selectedDivision } from "@/data/demo";

export const metadata: Metadata = {
  title: "Fixtures",
};

export default async function FixturesPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  const division = selectedDivision((await searchParams).division);
  return (
    <LeaguePage>
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Schedule</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Fixtures</h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-white/70">
        This list is read from the fixture sheet each time the page is opened. Only the selected division is shown.
      </p>
      <div className="mt-8">
        <p className="text-sm font-semibold text-[#f0b45a]">Division</p>
        <DivisionChips selected={division} path="/fixtures" />
      </div>
      <div className="mt-8">
        <Suspense fallback={<PageSkeleton label="Loading fixtures…" />}>
          <FixtureList division={division} />
        </Suspense>
      </div>
    </LeaguePage>
  );
}
