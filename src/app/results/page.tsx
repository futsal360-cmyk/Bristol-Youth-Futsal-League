import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PreviousSeasonTables } from "@/components/previous-season-tables";
import { veoUrlsForMember } from "@/data/match-videos";
import { previousSeason } from "@/data/previous-season";
import { memberSignedIn } from "@/lib/parents";

export const metadata: Metadata = {
  title: "Results",
};

async function MemberResults() {
  const member = await memberSignedIn();
  return <PreviousSeasonTables videos={veoUrlsForMember(member)} />;
}

export default function ResultsPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Autumn League</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-brand sm:text-5xl">
        {previousSeason.name} tables
      </h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-muted">
        These are the published standings and every recorded match from the Bristol Futsal League. Every youth division is included. The University league is not. The Winter League divisions on this site, starting January 2027, are separate and still have no results.
      </p>
      <p className="mt-4">
        <a
          href={previousSeason.sourceUrl}
          className="text-base font-semibold text-brand underline-offset-4 hover:underline"
        >
          Bristol Futsal League on {previousSeason.sourceName}
        </a>
      </p>
      <div className="mt-10">
        <Suspense fallback={<PageSkeleton label="Loading results…" />}>
          <MemberResults />
        </Suspense>
      </div>
    </section>
  );
}
