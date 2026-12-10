import { PageSkeleton } from "@/components/page-skeleton";
import { Suspense } from "react";
import { ActionGallery } from "@/components/action-gallery";
import { CompetitionChampions } from "@/components/competition-champions";
import { Hero } from "@/components/hero";
import { LatestResults } from "@/components/latest-results";
import { LeagueTable } from "@/components/league-table";
import { Sponsorship } from "@/components/sponsorship";
import { UpcomingFixtures } from "@/components/upcoming-fixtures";
import { Venues } from "@/components/venues";
import { selectedDivision } from "@/data/demo";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  const division = selectedDivision((await searchParams).division);
  return (
    <>
      <Hero />
      <ActionGallery />
      <CompetitionChampions />
      <LeagueTable division={division} path="/" />
      <Suspense fallback={<PageSkeleton label="Loading fixtures…" />}>
        <UpcomingFixtures division={division} />
      </Suspense>
      <Suspense fallback={<PageSkeleton label="Loading results…" />}>
        <LatestResults division={division} />
      </Suspense>
      <Venues />
      <Sponsorship />
    </>
  );
}
