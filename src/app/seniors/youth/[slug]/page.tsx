import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { signOutSenior } from "@/app/login/seniors/actions";
import { ManagerProfile } from "@/components/manager-profile";
import { PageBand } from "@/components/page-band";
import { PageSkeleton } from "@/components/page-skeleton";
import { PackingGuide } from "@/components/packing-guide";
import { SeniorCoachReport } from "@/components/senior-coach-report";
import { TermCoachReports } from "@/components/term-coach-reports";
import { LeagueRecord, MatchRatingSummary, SeasonRecord, SeniorProfileView } from "@/components/senior-profile";
import { PlayerIdentity } from "@/components/player-header-name";
import { SeniorProfileTabs, SeniorSideTabs, SeniorVeoGames } from "@/components/senior-veo-games";
import { TeamRadarProvider } from "@/components/team-radar-scope";
import { packingMission } from "@/data/packing-feedback";
import { seniorPortrait } from "@/data/senior-profiles";
import { averageSeniorRatings, seniorRatings } from "@/data/senior-ratings";
import {
  averageMatchRating,
  isSeniorGoalkeeper,
  profileForSide,
  ratedPackingMatches,
  type SeniorSide,
} from "@/data/senior-teams";
import {
  loadYouthPacking,
  youthGamesFor,
  youthGroupFromSlug,
  youthGroupSlug,
  youthPlayerBySlug,
  youthRowsFor,
} from "@/data/youth-packing";
import { readYouthAdmin } from "@/lib/youth-access";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const packing = await loadYouthPacking();
  const player = youthPlayerBySlug(packing.players, slug);
  return {
    title: player ? `${player.name} · Futsal 360 Youth` : "Futsal 360 Youth",
    robots: { index: false, follow: false },
  };
}

export default function YouthPlayerPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ view?: string | string[]; team?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading player…" brand="seniors" full />}>
      <YouthPlayer params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function YouthPlayer({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ view?: string | string[]; team?: string | string[] }>;
}) {
  const admin = await readYouthAdmin();
  if (!admin) redirect("/login/seniors");
  const { slug } = await params;
  const query = await searchParams;
  const packing = await loadYouthPacking();
  const player = youthPlayerBySlug(packing.players, slug);
  if (!player) notFound();
  const requested = youthGroupFromSlug(player.groups, one(query.team));
  const group = requested ?? player.groups[0];
  if (!group) notFound();
  const view =
    one(query.view) === "games"
      ? "games"
      : one(query.view) === "reports"
        ? "reports"
        : one(query.view) === "packing"
          ? "packing"
          : one(query.view) === "profile"
            ? "profile"
            : "manager";
  const rows = youthRowsFor(packing.totals);
  const games = youthGamesFor(packing.matches);
  const side = group as SeniorSide;
  const profile = profileForSide(player.name, rows, side, games);
  const packingRows = profile ? [] : ratedPackingMatches(player.name, side, games);
  const packingAverage = averageMatchRating(profile ? profile.matches : packingRows);
  const roster = packing.players.filter((entry) => entry.groups.includes(group)).map((entry) => entry.name);
  const keeper = isSeniorGoalkeeper(player.name);
  const teamAverage = averageSeniorRatings(
    roster.flatMap((name) => {
      if (name === player.name || (keeper && !isSeniorGoalkeeper(name))) return [];
      const ratings = seniorRatings(name, null, profileForSide(name, rows, side, games), false);
      return ratings ? [ratings] : [];
    }),
  );
  const ratings = seniorRatings(player.name, null, profile, false);
  const team = youthGroupSlug(group);

  return (
    <PageBand width="max-w-7xl" className="seniors-stage player-profile-stage youth-pack-stage">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-full border border-white/10 bg-black/25 px-2 py-2 pl-4 backdrop-blur-sm">
        <Link href={`/seniors/youth?team=${team}`} className="text-sm font-semibold text-[#f3d48a] underline-offset-4 hover:underline">
          All youth
        </Link>
        <form action={admin.signedInHere ? signOutSenior : signOutClub}>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-[#1a1204] transition hover:bg-[#f3d48a]"
          >
            Sign out
          </button>
        </form>
      </div>
      <SeniorProfileTabs slug={slug} view={view} manager team={team} base="/seniors/youth" packing />
      {player.groups.length > 1 ? (
        <SeniorSideTabs
          current={group}
          sides={player.groups}
          hrefFor={(name) => {
            const params = new URLSearchParams();
            if (view !== "manager") params.set("view", view);
            params.set("team", youthGroupSlug(name));
            return `/seniors/youth/${slug}?${params.toString()}`;
          }}
        />
      ) : null}
      <TeamRadarProvider>
        {view === "packing" ? (
          <PackingGuide />
        ) : view === "games" ? (
          <SeniorVeoGames games={[]} />
        ) : view === "reports" ? (
          <>
            <TermCoachReports
              name={player.name}
              profile={profile}
              side={side}
              matches={packing.matches}
              source="youth"
            />
            <SeniorCoachReport name={player.name} profile={profile} side={side} packing={packing.totals} matches={packing.matches} />
          </>
        ) : view === "profile" ? (
          <SeniorProfileView
            name={player.name}
            profile={profile}
            ratings={ratings}
            record={null}
            recordUnavailable={false}
            league={null}
            leagueUnavailable={false}
            side={group}
            packingMatches={profile?.matches ?? packingRows}
            averageRating={packingAverage}
            teamAverage={teamAverage}
            averageLabel={keeper ? "Other keepers" : `${group} average`}
            mission={packingMission(player.name, side, packing.totals, packing.matches)}
            youthCard
          />
        ) : profile ? (
          <ManagerProfile
            profile={profile}
            record={null}
            recordUnavailable={false}
            league={null}
            leagueUnavailable={false}
            side={side}
            packing={packing.totals}
            packingMatches={packing.matches}
            teamAverage={teamAverage}
            averageLabel={keeper ? "Other keepers" : `${group} average`}
          />
        ) : (
          <article className="player-dashboard seniors-board youth-pack-card mt-8 overflow-hidden rounded-[2rem] border border-white/10 text-[#e7edf4] shadow-[0_28px_70px_rgba(0,0,0,0.35)]">
            <div className="hidden h-1.5 bg-gradient-to-r from-[#7dffa8] via-[#f6d98a] to-[#c4b5fd] xl:block" />
            <PlayerIdentity name={player.name} side={group} image={seniorPortrait(player.name)} youthCard />
            <section className="border-b border-white/10 p-5 sm:p-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Attributes</h2>
              <p className="mt-4 rounded-2xl border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-4 py-3 text-sm text-[#e6c15a]">
                No comparison yet. Attribute marks use only this age group’s games, and only once there are two of them.
              </p>
            </section>
            <div className="px-5 pb-6 sm:px-6">
              <MatchRatingSummary matches={packingRows} average={packingAverage} dark />
              <SeasonRecord record={null} unavailable={false} />
              <LeagueRecord record={null} unavailable={false} />
            </div>
          </article>
        )}
      </TeamRadarProvider>
    </PageBand>
  );
}
