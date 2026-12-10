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

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  return (
    <>
      <Hero />
      <ActionGallery />
      <CompetitionChampions />
      <Suspense fallback={<PageSkeleton label="Loading the division…" />}>
        <HomeDivision searchParams={searchParams} />
      </Suspense>
      <Venues />
      <Sponsorship />
    </>
  );
}

async function HomeDivision({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  const division = selectedDivision((await searchParams).division);
  return (
    <>
      <LeagueTable division={division} path="/" />
      <UpcomingFixtures division={division} />
      <LatestResults division={division} />
    </>
  );
}
