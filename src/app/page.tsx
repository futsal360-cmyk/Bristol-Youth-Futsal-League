import { PageSkeleton } from "@/components/page-skeleton";
import { Suspense } from "react";
import { ActionGallery } from "@/components/action-gallery";
import { CompetitionChampions } from "@/components/competition-champions";
import { Hero } from "@/components/hero";
import { LatestResults } from "@/components/latest-results";
import { LeagueTable } from "@/components/league-table";
import { Sponsorship } from "@/components/sponsorship";
import { TeamOfTheWeek } from "@/components/team-of-the-week";
import { UpcomingFixtures } from "@/components/upcoming-fixtures";
import { Venues } from "@/components/venues";
import { weeklyMvpAwards } from "@/data/weekly-mvps";
import { selectedDivision } from "@/data/demo";
import { listPublicPlayers } from "@/lib/registrations";
import { teamOfTheWeek, weekOf } from "@/lib/team-of-the-week";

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
      <Suspense fallback={<PageSkeleton label="Loading Team of the Week…" cards={5} />}>
        <HomeTeamOfTheWeek />
      </Suspense>
      <Suspense fallback={<PageSkeleton label="Loading the division…" />}>
        <HomeDivision searchParams={searchParams} />
      </Suspense>
      <Venues />
      <Sponsorship />
    </>
  );
}

async function HomeTeamOfTheWeek() {
  const directory = await listPublicPlayers();
  const players = directory.source === "registered" ? directory.players : [];
  const week = weekOf();
  return <TeamOfTheWeek places={teamOfTheWeek(players, weeklyMvpAwards, week.id)} weekLabel={week.label} />;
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
