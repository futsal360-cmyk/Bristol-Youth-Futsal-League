import { Hero } from "@/components/hero";
import { LeagueWordmark } from "@/components/league-wordmark";
import { LatestResults } from "@/components/latest-results";
import { LeagueStats } from "@/components/league-stats";
import { LeagueTable } from "@/components/league-table";
import { MembershipPromo } from "@/components/membership-promo";
import { UpcomingFixtures } from "@/components/upcoming-fixtures";
import { Venues } from "@/components/venues";

export default function Home() {
  return (
    <>
      <LeagueWordmark className="w-full" />
      <Hero />
      <LeagueStats />
      <Venues />
      <LeagueTable />
      <UpcomingFixtures />
      <LatestResults />
      <MembershipPromo />
    </>
  );
}
