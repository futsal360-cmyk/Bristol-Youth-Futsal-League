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

export default function Home() {
  return (
    <>
      <Hero />
      <ActionGallery />
      <CompetitionChampions />
      <LeagueTable />
      <Suspense fallback={<PageSkeleton label="Loading fixtures…" />}>
        <UpcomingFixtures />
      </Suspense>
      <Suspense fallback={<PageSkeleton label="Loading results…" />}>
        <LatestResults />
      </Suspense>
      <Venues />
      <Sponsorship />
    </>
  );
}
