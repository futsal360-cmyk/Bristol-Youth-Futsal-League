import { PageBand } from "@/components/page-band";
import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { signOutSenior, signOutSeniorApp } from "@/app/login/seniors/actions";
import { HighlightReel } from "@/components/highlight-reel";
import { ManagerProfile } from "@/components/manager-profile";
import { PlayerIdentity } from "@/components/player-header-name";
import { PlayerProfileDashboard } from "@/components/player-profile-dashboard";
import { PlayerStatsBoard } from "@/components/player-stats-board";
import { averageSeniorRatings, compareSnapshot, seniorGoalContext, seniorRatings, type GoalContext, type SeniorRatings } from "@/data/senior-ratings";
import { SeniorCompare } from "@/components/senior-compare";
import { packingCoachReport, packingMission } from "@/data/packing-feedback";
import { playerHasPackingStats } from "@/data/packing-guide";
import { PackingGuide } from "@/components/packing-guide";
import { overviewAttributeDetails } from "@/data/overview-attribute-detail";
import { AwardSections, AwardsCabinet, CategoryNav } from "@/components/senior-awards";
import { PlayerOfTheMonthBoard } from "@/components/senior-leaderboard";
import { SeniorCoachReport } from "@/components/senior-coach-report";
import { TermCoachReports } from "@/components/term-coach-reports";
import { LeagueRecord, MatchRatingSummary, SeasonRecord, SeniorProfileView } from "@/components/senior-profile";
import { SeniorsAppMode, SeniorsDownloadApp, SeniorsPlayerAppNav } from "@/components/seniors-app";
import { SeniorPlayerHubTabs, SeniorProfileTabs, SeniorSideTabs, SeniorVeoGames } from "@/components/senior-veo-games";
import { TeamRadarProvider } from "@/components/team-radar-scope";
import { awardCategories, awardsCabinet, buildAwardBoards, totalPeriod, type CabinetAward } from "@/data/senior-awards";
import { isLeaderboardGoalkeeper, loadPackingRecords } from "@/data/senior-leaderboard";
import { playerProfileTab } from "@/data/player-profile-tab";
import { seniorPortrait, seniorProfile, type SeniorProfile } from "@/data/senior-profiles";
import { seniorBySlug, seniorPlayers, seniorSlug } from "@/data/seniors";
import {
  chosenSide,
  officialSideRecord,
  averageMatchRating,
  playersOfTheMonth,
  type PlayerOfTheMonth,
  isSeniorGoalkeeper,
  isYouthSide,
  leagueRecordForSide,
  playersOnSide,
  profileForSide,
  ratedPackingMatches,
  sheetCountsFor,
  sideFromQuery,
  sideQuery,
  sideRecordsFor,
  type SeniorSide,
} from "@/data/senior-teams";
import { loadSeniorFullGames } from "@/data/senior-veo";
import { loadYouthPacking, youthGamesFor, youthGroupFromSlug, youthGroupSlug, youthRowsFor, youthStatsForSenior, type YouthPacking } from "@/data/youth-packing";
import { clipsForPlayer, loadVeoHighlights } from "@/data/veo-highlights";
import { fullTimeRecord, loadFullTimeSquad, type FullTimeRecord } from "@/lib/fulltime";
import { loadNationalLeague, nationalLeagueRecord, type NationalLeagueRecord } from "@/lib/national-league";
import type { HighlightClip } from "@/data/veo-highlights";
import { readSeniorAccess, readSeniorSession, seniorHome } from "@/lib/seniors";

type PageParams = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const player = seniorBySlug(slug);
  return {
    title: player ? `${player} · Futsal 360 Seniors` : "Futsal 360 Seniors",
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function SeniorPlayerPage({
  params,
  searchParams,
}: {
  params: Promise<PageParams>;
  searchParams: Promise<{ view?: string; team?: string | string[]; age?: string | string[]; app?: string | string[] }>;
}) {
  const query = await searchParams;
  const app = one(query.app) === "1";
  return (
    <Suspense fallback={<PageSkeleton label="Loading player…" brand={app ? "app" : "seniors"} full />}>
      <SeniorPlayer params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function SeniorPlayer({
  params,
  searchParams,
}: {
  params: Promise<PageParams>;
  searchParams: Promise<{ view?: string; team?: string | string[]; age?: string | string[]; app?: string | string[] }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const appMode = one(query.app) === "1";
  const senior = await readSeniorAccess();
  if (!senior) redirect(appMode ? "/seniors/app" : "/login/seniors");
  const signedInHere = await readSeniorSession();

  const player = seniorBySlug(slug);
  if (!player) notFound();
  const playerOnly = !senior.staff && Boolean(senior.player);
  if (playerOnly && seniorSlug(senior.player ?? "") !== slug) {
    redirect(appMode ? `/seniors/${seniorSlug(senior.player ?? "")}?app=1` : seniorHome(senior));
  }
  const appTab = query.view === "games" ? "games" : playerProfileTab(query.view, appMode);
  const view =
    query.view === "games"
      ? "games"
      : query.view === "reports"
        ? "reports"
        : query.view === "awards"
          ? "awards"
          : query.view === "youth"
            ? "youth"
            : query.view === "packing"
              ? "packing"
              : query.view === "profile"
                ? "profile"
                : "manager";
  const [squad, leagueSquad, clips, packing, games, youthPacking] = await Promise.all([
    loadFullTimeSquad(),
    loadNationalLeague(),
    loadVeoHighlights(),
    loadPackingRecords(),
    query.view === "games" ? loadSeniorFullGames() : Promise.resolve([]),
    loadYouthPacking(),
  ]);
  const youthStats = youthStatsForSenior(youthPacking, player);
  const youthGroup = youthGroupFromSlug(youthStats.groups, one(query.age)) ?? youthStats.groups[0] ?? null;
  const showingYouth = view === "youth" && youthGroup !== null;
  const played = sideRecordsFor(player, sheetCountsFor(player, packing.matches), squad, leagueSquad);
  const requested = sideFromQuery(one(query.team));
  const side = chosenSide(played, requested);
  const hasPackingStats =
    playerHasPackingStats(player, packing.matches, side) ||
    youthStats.groups.length > 0 ||
    playerHasPackingStats(player, youthPacking.matches);
  const roster = side ? playersOnSide(side, packing.matches, squad, leagueSquad) : [];
  const profile = side ? profileForSide(player, packing.totals, side, packing.recentMatches) : null;
  const packingRows = side && !profile ? ratedPackingMatches(player, side, packing.matches) : [];
  const packingAverage = averageMatchRating(packingRows);
  const highlights = clipsForPlayer(clips, player, seniorAliases(player));
  const record = side === "Seniors" ? fullTimeRecord(squad, player) : null;
  const league = side ? leagueRecordForSide(nationalLeagueRecord(leagueSquad, player), side) : null;
  const goals = side ? seniorGoalContext(squad, leagueSquad, player, roster, side) : null;
  const keeper = isLeaderboardGoalkeeper(player);
  const officialSeason = side ? officialSideRecord(player, side, squad, leagueSquad) : null;
  const teamAverage = side
    ? averageSeniorRatings(
        roster.flatMap((name) => {
          if (name === player || (keeper && !isLeaderboardGoalkeeper(name))) return [];
          const ratings = seniorRatings(
            name,
            seniorGoalContext(squad, leagueSquad, name, roster, side),
            profileForSide(name, packing.totals, side),
            false,
          );
          return ratings ? [ratings] : [];
        }),
      )
    : null;
  const averageLabel = keeper ? "Other keepers" : "Team average";
  const team = side ? sideQuery(side) : undefined;
  const awards = side ? playersOfTheMonth(side, packing.matches).filter((award) => award.name === player) : [];
  const cabinet = side
    ? awardsCabinet({
        name: player,
        side,
        matches: packing.matches,
        official:
          (side === "Seniors" ? squad !== null : leagueSquad !== null)
            ? roster.flatMap((name) => {
                const record = officialSideRecord(name, side, squad, leagueSquad);
                return record ? [{ name, appearances: record.appearances, goals: record.goals }] : [];
              })
            : null,
      })
    : null;

  if (appMode) {
    const ratings = seniorRatings(player, goals, profile, false);
    const coachReport = side ? packingCoachReport(player, side, packing.totals, packing.matches) : null;
    const packingRows = side && !profile ? ratedPackingMatches(player, side, packing.matches) : [];
    const packingAverage = averageMatchRating(packingRows);
    const average = profile?.averageRating ?? packingAverage;
    const matches = profile?.matches ?? packingRows;
    const highlights = clipsForPlayer(clips, player, seniorAliases(player));
    const monthAwards = side ? playersOfTheMonth(side, packing.matches) : [];
    const awardBoards = side
      ? buildAwardBoards({
          matches: packing.matches,
          side,
          group: keeper ? "goalkeepers" : "outfield",
          period: totalPeriod,
          official:
            (side === "Seniors" ? squad !== null : leagueSquad !== null)
              ? roster.flatMap((name) => {
                  const record = officialSideRecord(name, side, squad, leagueSquad);
                  return record ? [{ name, appearances: record.appearances, goals: record.goals }] : [];
                })
              : null,
        })
      : [];
    const visibleAwardBoards = awardBoards.filter((board) => board.standings.length > 0);
    const visibleAwardCategories = awardCategories.filter((category) => visibleAwardBoards.some((board) => board.category === category.id));
    return (
      <div className="seniors-stage seniors-app-shell player-profile-stage youth-pack-stage">
        <SeniorsAppMode />
        {side && played.length > 1 ? (
          <SeniorSideTabs
            current={side}
            sides={played.map((record) => record.side)}
            hrefFor={(name) => {
              const params = new URLSearchParams();
              if (appTab !== "attributes" && appTab !== "games") params.set("view", appTab);
              params.set("team", sideQuery(name as SeniorSide));
              params.set("app", "1");
              return `/seniors/${slug}?${params.toString()}`;
            }}
          />
        ) : null}
        <TeamRadarProvider>
          <PlayerProfileDashboard
            slug={slug}
            name={player}
            side={side ?? "Seniors"}
            image={seniorPortrait(player)}
            ratings={ratings}
            average={average}
            teamAverage={teamAverage}
            averageLabel={averageLabel}
            matches={matches}
            packingGames={side ? packing.matches.filter((game) => game.name === player && game.side === side) : []}
            showPackingGuide={hasPackingStats}
            team={team}
            nextStep={coachReport?.nextStep ?? null}
            nextStepArea={coachReport?.priorities[0]?.title ?? null}
            nextStepExplain={coachReport?.priorities[0]?.issue ?? coachReport?.priorities[0]?.why ?? null}
            attributeDetails={overviewAttributeDetails(
              side ? packing.totals.find((row) => row.name === player && row.side === side) ?? null : null,
              side ? packing.totals.filter((row) => row.side === side) : [],
              goals?.total ?? null,
            )}
            app
            signOut={signedInHere ? signOutSeniorApp : signOutClub}
            initialTab={appTab === "games" ? "attributes" : appTab === "packing" && !hasPackingStats ? "attributes" : appTab}
            extra={appTab === "games" ? <SeniorVeoGames games={games} /> : null}
            report={
              side ? (
                <>
                  <TermCoachReports
                    name={player}
                    profile={profile}
                    side={side}
                    matches={packing.matches}
                    app
                    officialSeason={officialSeason}
                  />
                  <SeniorCoachReport name={player} profile={profile} side={side} packing={packing.totals} matches={packing.matches} app />
                </>
              ) : (
                <p className="px-4 py-3 text-sm leading-6 text-[#c5d0dc]">A coaches report appears once this player has two games for one team.</p>
              )
            }
            cabinetPanel={
              cabinet ? (
                <AwardsCabinet awards={cabinet.awards} />
              ) : (
                <p className="mt-3 text-sm leading-6 text-[#9aa6b6]">Your awards appear once there are enough games for this team.</p>
              )
            }
            awardsPanel={
              side ? (
                <section>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Futsal 360 · {side}</p>
                  <h1 className="mt-2 text-2xl font-black tracking-tight text-white">Team awards</h1>
                  <p className="mt-2 text-sm leading-6 text-[#9aa6b6]">Awards for {side}, from every recorded game.</p>
                  {monthAwards.length > 0 ? (
                    <div className="mt-4">
                      <PlayerOfTheMonthBoard
                        awards={monthAwards}
                        linked={Boolean(senior.staff)}
                        team={team}
                        side={side}
                        cardFaces
                      />
                    </div>
                  ) : null}
                  {visibleAwardCategories.length > 0 ? <CategoryNav categories={visibleAwardCategories} /> : null}
                  <AwardSections
                    categories={visibleAwardCategories}
                    boards={visibleAwardBoards}
                    linked={Boolean(senior.staff)}
                    team={team}
                    focus={player}
                    side={side}
                    cardFaces
                  />
                  {monthAwards.length === 0 && visibleAwardBoards.length === 0 ? (
                    <p className="mt-4 text-sm leading-6 text-[#9aa6b6]">Awards appear here once players have enough games.</p>
                  ) : null}
                </section>
              ) : (
                <p className="text-sm leading-6 text-[#9aa6b6]">Team awards appear once this player has two games for one team.</p>
              )
            }
            compare={
              side && senior.staff ? (
                <SeniorCompare
                  side={side}
                  focus={player}
                  players={roster.flatMap((name) => {
                    const compared = profileForSide(name, packing.totals, side);
                    const row = compareSnapshot(name, seniorGoalContext(squad, leagueSquad, name, roster, side), compared, false);
                    return row ? [row] : [];
                  })}
                />
              ) : null
            }
            formExtra={
              <>
                <SeasonRecord record={record} unavailable={side === "Seniors" && squad === null} />
                <LeagueRecord record={league} unavailable={leagueSquad === null} />
                <HighlightReel clips={highlights.map((clip) => ({ ...clip, label: clip.kind }))} />
              </>
            }
          />
        </TeamRadarProvider>
      </div>
    );
  }

  return (
    <PageBand width="max-w-7xl" className="seniors-stage player-profile-stage youth-pack-stage">
      {appMode ? <SeniorsAppMode /> : null}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-full border border-white/10 bg-black/25 px-2 py-2 pl-4 backdrop-blur-sm">
        {playerOnly ? (
          <p className="text-sm font-semibold text-[#f3d48a]">Signed in as {senior.player}</p>
        ) : (
          <Link href="/seniors" className="text-sm font-semibold text-[#f3d48a] underline-offset-4 hover:underline">
            All seniors
          </Link>
        )}
        <form action={appMode && signedInHere ? signOutSeniorApp : signedInHere ? signOutSenior : signOutClub}>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-[#1a1204] transition hover:bg-[#f3d48a]"
          >
            Sign out
          </button>
        </form>
      </div>

      {playerOnly && !appMode ? <SeniorsDownloadApp /> : null}
      {playerOnly || appMode ? (
        <SeniorsPlayerAppNav
          slug={slug}
          view={view === "awards" ? "awards" : view === "reports" ? "reports" : "card"}
          team={team}
          app={appMode}
        />
      ) : null}
      <div className="seniors-web-only">
      {playerOnly ? (
        <SeniorPlayerHubTabs
          current="profile"
          profileHref={seniorHome(senior)}
          teamHref={side && side !== "Seniors" ? `/seniors?board=team&team=${sideQuery(side)}` : "/seniors?board=team"}
          awardsHref={side && side !== "Seniors" ? `/seniors/leaderboard?team=${sideQuery(side)}` : "/seniors/leaderboard"}
        />
      ) : null}
      <SeniorProfileTabs
        slug={slug}
        view={showingYouth ? "youth" : view === "awards" ? "profile" : view}
        manager={senior.staff}
        team={team}
        youthHref={youthStats.groups.length > 0 ? `/seniors/${slug}?view=youth` : undefined}
        packing={hasPackingStats}
      />
      </div>
      {showingYouth && youthGroup && youthStats.groups.length > 1 ? (
        <SeniorSideTabs
          current={youthGroup}
          sides={youthStats.groups}
          hrefFor={(name) => `/seniors/${slug}?view=youth&age=${youthGroupSlug(name)}`}
        />
      ) : null}
      {side && played.length > 1 && !showingYouth ? (
        <SeniorSideTabs
          current={side}
          sides={played.map((record) => record.side)}
          hrefFor={(name) => {
            const params = new URLSearchParams();
            if (view !== "manager") params.set("view", view);
            params.set("team", sideQuery(name as SeniorSide));
            if (appMode) params.set("app", "1");
            return `/seniors/${slug}?${params.toString()}`;
          }}
        />
      ) : null}
      {side && requested && requested !== side && !showingYouth ? (
        <p className="mt-6 max-w-2xl rounded-2xl border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-4 py-3 text-sm leading-6 text-[#f3d48a]">
          {requested} is not shown. This player needs two games for that team before those stats are counted. These figures are {side} games only.
        </p>
      ) : null}
      {!side && !showingYouth && view !== "packing" ? (
        <p className="mt-8 max-w-2xl rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm leading-6 text-white/70">
          Stats and comparisons start once a player has two games for one team. Games for a team they have played fewer times are not counted.
        </p>
      ) : null}
      <TeamRadarProvider>
      {showingYouth && youthGroup ? (
        <YouthOnSeniorProfile name={player} group={youthGroup} packing={youthPacking} />
      ) : null}
      {!showingYouth && side && senior.staff && view === "manager" ? (
        <SeniorCompare
          side={side}
          focus={player}
          players={roster.flatMap((name) => {
            const compared = profileForSide(name, packing.totals, side);
            const row = compareSnapshot(name, seniorGoalContext(squad, leagueSquad, name, roster, side), compared, false);
            return row ? [row] : [];
          })}
        />
      ) : null}
      {showingYouth ? null : view === "packing" && hasPackingStats ? (
        <PackingGuide />
      ) : view === "games" ? (
        <SeniorVeoGames games={games} />
      ) : !side ? null : view === "reports" ? (
        <>
          <TermCoachReports
            name={player}
            profile={profile}
            side={side}
            matches={packing.matches}
            officialSeason={officialSeason}
          />
          <SeniorCoachReport name={player} profile={profile} side={side} packing={packing.totals} matches={packing.matches} />
        </>
      ) : view === "awards" ? (
        <section className="mt-8 overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,#3a3154_0%,#2c2540_72%)] p-5 text-[#e7edf4] shadow-[0_28px_70px_rgba(0,0,0,0.35)] sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Futsal 360 · {side}</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-white">Awards</h2>
          {cabinet ? <AwardsCabinet awards={cabinet.awards} /> : <p className="mt-5 text-sm leading-6 text-[#9aa6b6]">No awards for this team yet.</p>}
          {appMode ? null : (
            <Link
              href={side !== "Seniors" ? `/seniors/leaderboard?team=${sideQuery(side)}` : "/seniors/leaderboard"}
              className="mt-5 inline-flex text-sm font-semibold text-[#f3d48a] underline-offset-4 hover:underline"
            >
              Team awards cabinet
            </Link>
          )}
        </section>
      ) : profile && view === "manager" ? (
        <ManagerProfile
          profile={profile}
          record={record}
          recordUnavailable={side === "Seniors" && squad === null}
          league={league}
          leagueUnavailable={leagueSquad === null}
          clips={highlights}
          goals={goals}
          side={side}
          packing={packing.totals}
          packingMatches={packing.matches}
          teamAverage={teamAverage}
          averageLabel={averageLabel}
          awards={awards}
          cabinet={cabinet}
        />
      ) : view === "profile" ? (
        <SeniorProfileView
          name={player}
          profile={profile}
          ratings={seniorRatings(player, goals, profile, false)}
          record={record}
          recordUnavailable={side === "Seniors" && squad === null}
          league={league}
          leagueUnavailable={leagueSquad === null}
          clips={highlights}
          side={side}
          packingMatches={packingRows}
          averageRating={packingAverage}
          teamAverage={teamAverage}
          averageLabel={averageLabel}
          awards={awards}
          cabinet={cabinet}
          mission={side ? packingMission(player, side, packing.totals, packing.matches) : null}
        />
      ) : (
        <ManagerRatings
          name={player}
          side={side}
          record={record}
          unavailable={side === "Seniors" && squad === null}
          league={league}
          leagueUnavailable={leagueSquad === null}
          clips={highlights}
          goals={goals}
          profile={profile}
          packingMatches={packingRows}
          packingAverage={packingAverage}
          teamAverage={teamAverage}
          averageLabel={averageLabel}
          awards={awards}
          cabinet={cabinet}
        />
      )}
      </TeamRadarProvider>
    </PageBand>
  );
}

function YouthOnSeniorProfile({ name, group, packing }: { name: string; group: string; packing: YouthPacking }) {
  const rows = youthRowsFor(packing.totals);
  const games = youthGamesFor(packing.matches);
  const side = group as SeniorSide;
  const profile = profileForSide(name, rows, side, games);
  const packingRows = ratedPackingMatches(name, side, games);
  const roster = [...new Set(packing.matches.filter((match) => match.side === group).map((match) => match.name))];
  const keeper = isSeniorGoalkeeper(name);
  const teamAverage = averageSeniorRatings(
    roster.flatMap((player) => {
      if (player === name || (keeper && !isSeniorGoalkeeper(player))) return [];
      const ratings = seniorRatings(player, null, profileForSide(player, rows, side, games), false);
      return ratings ? [ratings] : [];
    }),
  );
  return (
    <SeniorProfileView
      name={name}
      profile={profile}
      ratings={seniorRatings(name, null, profile, false)}
      record={null}
      recordUnavailable={false}
      league={null}
      leagueUnavailable={false}
      side={group}
      packingMatches={profile?.matches ?? packingRows}
      averageRating={averageMatchRating(profile ? profile.matches : packingRows)}
      teamAverage={teamAverage}
      averageLabel={keeper ? "Other keepers" : `${group} average`}
      mission={packingMission(name, side, packing.totals, packing.matches)}
    />
  );
}

function ManagerRatings({
  name,
  side,
  record,
  unavailable,
  league,
  leagueUnavailable,
  clips,
  goals,
  profile,
  packingMatches,
  packingAverage,
  teamAverage,
  averageLabel,
  awards,
  cabinet,
}: {
  name: string;
  side: SeniorSide;
  record: FullTimeRecord | null;
  unavailable: boolean;
  league: NationalLeagueRecord | null;
  leagueUnavailable: boolean;
  clips: HighlightClip[];
  goals: GoalContext | null;
  profile: SeniorProfile | null;
  packingMatches: { opponent: string; rating?: number }[];
  packingAverage: number | null;
  teamAverage: SeniorRatings | null;
  averageLabel: string;
  awards: PlayerOfTheMonth[];
  cabinet: { awards: CabinetAward[]; highest: CabinetAward[] } | null;
}) {
  const ratings = seniorRatings(name, goals, profile, false);
  return (
    <article className="player-dashboard seniors-board youth-pack-card mt-8 overflow-hidden rounded-[2rem] border border-white/10 text-[#e7edf4] shadow-[0_28px_70px_rgba(0,0,0,0.35)]">
      <div className="hidden h-1.5 bg-gradient-to-r from-[#7dffa8] via-[#f6d98a] to-[#c4b5fd] xl:block" />
      <div className={ratings ? "xl:grid xl:grid-cols-[18rem_minmax(0,1fr)] xl:items-start" : ""}>
        <PlayerIdentity name={name} side={side} image={seniorPortrait(name)} overall={ratings?.overall} awards={awards} youthCard={isYouthSide(side)} />
        {ratings ? (
          <PlayerStatsBoard
            ratings={ratings}
            name={name}
            average={packingAverage}
            teamAverage={teamAverage}
            averageLabel={averageLabel}
            chartFirst
            afterAverage={cabinet ? <AwardsCabinet awards={cabinet.awards} /> : null}
          />
        ) : null}
      </div>
      {!ratings ? (
        <section className="border-b border-white/10 p-5 sm:p-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Attributes</h2>
          <p className="mt-4 rounded-2xl border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-4 py-3 text-sm text-[#e6c15a]">No comparison yet. Attribute marks use only this team’s games, and only once there are three of them.</p>
          {cabinet ? <AwardsCabinet awards={cabinet.awards} /> : null}
        </section>
      ) : null}
      <div className="px-5 pb-6 sm:px-6">
        <MatchRatingSummary matches={packingMatches} average={packingAverage} dark />
        <SeasonRecord record={record} unavailable={unavailable} />
        <LeagueRecord record={league} unavailable={leagueUnavailable} />
        <HighlightReel clips={clips.map((clip) => ({ ...clip, label: clip.kind }))} />
      </div>
    </article>
  );
}

function seniorAliases(player: string) {
  const first = player.split(" ")[0] ?? "";
  const sameFirst = seniorPlayers.filter((name) => name.split(" ")[0]?.toLowerCase() === first.toLowerCase());
  const aliases = sameFirst.length === 1 ? [first] : [];
  const short = seniorProfile(seniorSlug(player))?.shortName;
  if (!short) return aliases;
  const sameShort = seniorPlayers.filter((name) => seniorProfile(seniorSlug(name))?.shortName.toLowerCase() === short.toLowerCase());
  if (sameShort.length === 1 && !aliases.some((alias) => alias.toLowerCase() === short.toLowerCase())) aliases.push(short);
  return aliases;
}
