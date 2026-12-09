import { PageSkeleton } from "@/components/page-skeleton";
import { Suspense } from "react";
import { ActionGallery } from "@/components/action-gallery";
import { CompetitionChampions } from "@/components/competition-champions";
import { Hero } from "@/components/hero";
import { LeagueWordmark } from "@/components/league-wordmark";
import { LatestResults } from "@/components/latest-results";
import { LeagueStats } from "@/components/league-stats";
import { LeagueTable } from "@/components/league-table";
import { MembershipPromo } from "@/components/membership-promo";
import { Sponsorship } from "@/components/sponsorship";
import { UpcomingFixtures } from "@/components/upcoming-fixtures";
import { Venues } from "@/components/venues";

export default function Home() {
  return (
    <>
      <LeagueWordmark className="w-full" />
      <Hero />
      <ActionGallery />
      <LeagueStats />
      <CompetitionChampions />
      <LeagueTable />
      <UpcomingFixtures />
      <Suspense fallback={<PageSkeleton label="Loading results…" />}>
        <LatestResults />
      </Suspense>
      <MembershipPromo />
      <Venues />
      <Sponsorship />
    </>
  );
}
