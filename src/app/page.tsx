import { Hero } from "@/components/hero";
import { LatestResults } from "@/components/latest-results";
import { LeagueStats } from "@/components/league-stats";
import { LeagueTable } from "@/components/league-table";
import { MembershipPromo } from "@/components/membership-promo";
import { UpcomingFixtures } from "@/components/upcoming-fixtures";

export default function Home() {
  return (
    <>
      <Hero />
      <LeagueStats />
      <LeagueTable />
      <UpcomingFixtures />
      <LatestResults />
      <MembershipPromo />
    </>
  );
}
