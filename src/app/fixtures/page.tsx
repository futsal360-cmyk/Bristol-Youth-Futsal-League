import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { LeaguePage } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { FixtureList } from "@/components/upcoming-fixtures";
import { DivisionChips } from "@/components/division-chips";
import { MatchCentreNav } from "@/components/match-centre-nav";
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
      <StagePanel>
        <PageHeading kicker="Schedule" title="Fixtures" />
      </StagePanel>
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
      <MatchCentreNav current="fixtures" division={division} />
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-[#f3d48a]">Division</p>
      <DivisionChips selected={division} path="/fixtures" />
      <div className="mt-8">
        <FixtureList division={division} />
      </div>
    </>
  );
}
