import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ActionGallery } from "@/components/action-gallery";
import { CompetitionChampions } from "@/components/competition-champions";
import { Hero } from "@/components/hero";
import { HomeMatchSwipe } from "@/components/home-match-swipe";
import { HomeMembership } from "@/components/home-membership";
import { LatestResults } from "@/components/latest-results";
import { LeagueTable } from "@/components/league-table";
import { Sponsorship } from "@/components/sponsorship";
import { TeamOfTheWeek } from "@/components/team-of-the-week";
import { UpcomingFixtures } from "@/components/upcoming-fixtures";
import { Venues } from "@/components/venues";
import { loadRecordedResults, mvpAwardsFromResults, playersWithRecordedStats } from "@/data/result-sheet";
import { weeklyMvpAwards } from "@/data/weekly-mvps";
import { selectedDivision } from "@/data/demo";
import { divisionMetadata, redirectDefaultDivision } from "@/lib/division-meta";
import { listPublicPlayers } from "@/lib/registrations";
import { teamOfTheWeek, weekOf } from "@/lib/team-of-the-week";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}): Promise<Metadata> {
  return divisionMetadata("/", (await searchParams).division, "home");
}

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  return (
    <>
      <Hero />
      <ActionGallery />
      <section className="band-a" aria-label="Honours and Team of the Week">
        <div className="mx-auto grid max-w-7xl items-stretch gap-6 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-2">
          <CompetitionChampions />
          <div className="relative h-full min-h-64">
            <Suspense fallback={<div className="min-h-64 rounded-[2rem] bg-brand lg:absolute lg:inset-0" aria-busy="true" aria-label="Loading Team of the Week" />}>
              <HomeTeamOfTheWeek />
            </Suspense>
          </div>
        </div>
      </section>
      <Suspense fallback={<PageSkeleton label="Loading the division…" />}>
        <HomeDivision searchParams={searchParams} />
      </Suspense>
      <HomeMembership />
      <Sponsorship />
      <Venues />
    </>
  );
}

async function HomeTeamOfTheWeek() {
  const directory = await listPublicPlayers();
  const registered = directory.source === "registered" ? directory.players : [];
  const recorded = await loadRecordedResults();
  const players = playersWithRecordedStats(registered, recorded);
  const week = weekOf();
  const awards = [...weeklyMvpAwards, ...mvpAwardsFromResults(registered, recorded)];
  return <TeamOfTheWeek places={teamOfTheWeek(players, awards, week.id)} panel />;
}

async function HomeDivision({
  searchParams,
}: {
  searchParams: Promise<{ division?: string | string[] }>;
}) {
  const divisionValue = (await searchParams).division;
  redirectDefaultDivision(divisionValue, "/");
  const division = selectedDivision(divisionValue);
  return (
    <HomeMatchSwipe
      tables={<LeagueTable division={division} path="/" framed={false} />}
      fixtures={<UpcomingFixtures embedded />}
      results={<LatestResults division={division} embedded />}
    />
  );
}
