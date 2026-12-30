import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { signOutSenior } from "@/app/login/seniors/actions";
import { PageBand } from "@/components/page-band";
import { SeniorLogo } from "@/components/senior-logo";
import { AwardOverlapGraphs } from "@/components/award-overlap-graphs";
import { AwardCard, AwardHub } from "@/components/senior-awards";
import { PlayerOfTheMonthBoard } from "@/components/senior-leaderboard";
import { SeniorPlayerHubTabs, SeniorSectionTabs, SeniorSideTabs } from "@/components/senior-veo-games";
import { buildAwardOverlaps } from "@/data/award-overlaps";
import { awardCategories, buildAwardBoards, monthLabel, monthsIn, totalPeriod } from "@/data/senior-awards";
import { loadPackingRecords, type LeaderboardGroup } from "@/data/senior-leaderboard";
import { awardInPeriod, officialSideRecord, playersOfTheMonth, playersOnSide, seniorSides, sheetCountsFor, sideFromQuery, sideQuery, sideRecordsFor, type SeniorSide } from "@/data/senior-teams";
import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { loadFullTimeSquad } from "@/lib/fulltime";
import { loadNationalLeague } from "@/lib/national-league";
import { readSeniorAccess, readSeniorSession, seniorHome } from "@/lib/seniors";

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ group?: string | string[]; team?: string | string[]; month?: string | string[]; award?: string | string[]; category?: string | string[] }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const side = sideFromQuery(one(params.team)) ?? "Seniors";
  const keepers = one(params.group) === "goalkeepers";
  const title = keepers ? `${side} goalkeeper awards` : `${side} awards cabinet`;
  const description = keepers
    ? `${side} goalkeeper appearances and goals for Futsal 360. A player needs two games for this team before these figures are counted.`
    : `${side} goalscorers, passers, and dribblers for Futsal 360. A player needs two games for this team before these figures are counted.`;
  const canonical = leaderboardHref(side, keepers ? "goalkeepers" : "outfield");
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [{ url: "/photos/hero-home.jpg", width: 1600, height: 900, alt: "A Futsoul player in purple runs with the ball during a Bristol youth futsal match." }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/photos/hero-home.jpg"] },
    robots: { index: false, follow: false },
  };
}

export default function SeniorLeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string | string[]; team?: string | string[]; month?: string | string[]; award?: string | string[]; category?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading the awards cabinet…" brand="seniors" full />}>
      <Leaderboard searchParams={searchParams} />
    </Suspense>
  );
}

function leaderboardHref(side: SeniorSide, group: LeaderboardGroup, period = totalPeriod, award?: string, category?: string) {
  const params = new URLSearchParams();
  if (side !== "Seniors") params.set("team", sideQuery(side));
  if (group === "goalkeepers") params.set("group", "goalkeepers");
  if (period !== totalPeriod) params.set("month", period);
  if (category) params.set("category", category);
  if (award) params.set("award", award);
  const query = params.toString();
  return query ? `/seniors/leaderboard?${query}` : "/seniors/leaderboard";
}

async function Leaderboard({
  searchParams,
}: {
  searchParams: Promise<{ group?: string | string[]; team?: string | string[]; month?: string | string[]; award?: string | string[]; category?: string | string[] }>;
}) {
  const params = await searchParams;
  const group: LeaderboardGroup = one(params.group) === "goalkeepers" ? "goalkeepers" : "outfield";
  const [senior, signedInHere, club] = await Promise.all([readSeniorAccess(), readSeniorSession(), readClubSession()]);
  const admin = isLeagueAdmin(club);
  if (!senior && !admin) redirect("/login/seniors");
  const playerOnly = Boolean(senior && !senior.staff && senior.player);
  const namesLinked = Boolean(senior?.staff) || admin;
  const packing = await loadPackingRecords();
  const [squad, leagueSquad] = await Promise.all([loadFullTimeSquad(), loadNationalLeague()]);
  const ownSides =
    playerOnly && senior?.player
      ? sideRecordsFor(senior.player, sheetCountsFor(senior.player, packing.matches), squad, leagueSquad).map((record) => record.side)
      : null;
  const requestedSide = sideFromQuery(one(params.team));
  const side = ownSides ? (requestedSide && ownSides.includes(requestedSide) ? requestedSide : ownSides[0]) : (requestedSide ?? "Seniors");
  if (!side) {
    return (
      <PageBand className="seniors-stage youth-pack-stage">
        <div className="youth-pack-card rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] px-5 py-6 sm:px-8">
          <h1 className="text-4xl font-black uppercase tracking-tight text-white">Awards cabinet</h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-[#9aa6b6]">Your team’s awards appear once you have two games for that team.</p>
        </div>
      </PageBand>
    );
  }
  const notice =
    squad === null || leagueSquad === null
      ? `${squad === null ? "The National Futsal Series record could not be loaded. " : ""}${leagueSquad === null ? "The National Futsal League statistics could not be loaded. " : ""}Refresh the page to read them again.`
      : null;
  const roster = playersOnSide(side, packing.matches, squad, leagueSquad);
  const sideMatches = packing.matches.filter((match) => match.side === side);
  const months = monthsIn(sideMatches);
  const requested = one(params.month);
  const period = requested && months.includes(requested) ? requested : totalPeriod;
  const goalsAvailable = side === "Seniors" ? squad !== null : leagueSquad !== null;
  const officialNames = [...new Set([...roster, ...sideMatches.map((match) => match.name)])];
  const official =
    goalsAvailable && period === totalPeriod
      ? officialNames.flatMap((player) => {
          const record = officialSideRecord(player, side, squad, leagueSquad);
          return record ? [{ name: player, appearances: record.appearances, goals: record.goals }] : [];
        })
      : null;
  const boards = buildAwardBoards({
    matches: packing.matches,
    side,
    group,
    period,
    official,
    goalsReason: period === totalPeriod && !goalsAvailable ? notice ?? "The official goal tally could not be loaded." : undefined,
  });
  const requestedAward = one(params.award);
  const selected = boards.find((board) => board.id === requestedAward);
  const showMonth = requestedAward === "player-of-the-term" || requestedAward === "player-of-the-month";
  const award = selected || showMonth ? requestedAward : undefined;
  const category = awardCategories.find((item) => item.id === one(params.category)) ?? (selected ? awardCategories.find((item) => item.id === selected.category) : undefined);
  const overlaps = buildAwardOverlaps({
    matches: packing.matches,
    side,
    group,
    period,
    official,
  });

  return (
    <PageBand className="seniors-stage youth-pack-stage">
      <div className="youth-pack-card overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] px-5 py-6 shadow-[0_28px_70px_rgba(0,0,0,0.35)] sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
          <SeniorLogo className="h-20 w-20 sm:h-24 sm:w-24" />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360 Seniors</p>
            <h1 className="mt-2 text-4xl font-black uppercase tracking-tight text-white sm:text-5xl">Awards cabinet</h1>
          </div>
        </div>
        {signedInHere || club ? (
          <form action={signedInHere ? signOutSenior : signOutClub}>
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-[#1a1204] transition hover:bg-[#f3d48a]"
            >
              Sign out
            </button>
          </form>
        ) : null}
      </div>

      {playerOnly && senior ? (
        <SeniorPlayerHubTabs
          current="awards"
          profileHref={seniorHome(senior)}
          teamHref={side === "Seniors" ? "/seniors?board=team" : `/seniors?board=team&team=${sideQuery(side)}`}
          awardsHref={side === "Seniors" ? "/seniors/leaderboard" : `/seniors/leaderboard?team=${sideQuery(side)}`}
        />
      ) : senior ? (
        <SeniorSectionTabs current="leaderboard" statsHref={side === "Seniors" ? "/seniors" : `/seniors?team=${sideQuery(side)}`} gamesHref={`/seniors?tab=veo&team=${sideQuery(side)}`} />
      ) : null}
      {ownSides && ownSides.length < 2 ? null : (
        <SeniorSideTabs
          current={side}
          sides={ownSides ?? undefined}
          hrefFor={(name) => leaderboardHref(name as SeniorSide, group, period, award, category?.id)}
        />
      )}
      <p className="mt-5 max-w-2xl text-sm leading-6 text-[#9aa6b6]">
        {period === totalPeriod ? `All recorded ${side} games.` : `${monthLabel(period)} for ${side}.`} Choose a category to see those awards.
      </p>
      <MonthTabs months={months} current={period} side={side} group={group} award={award} category={category?.id} />
      {packing.fresh ? null : (
        <p className="mt-4 max-w-2xl rounded-2xl border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-4 py-3 text-sm leading-6 text-[#f3d48a]">
          The stats sheet could not be read just now, so the packing boards for this team are empty until it loads again.
        </p>
      )}
      {admin ? <AdminLeaderboardLink /> : null}
      <GroupTabs current={group} side={side} period={period} award={award} category={category?.id} />
      </div>

      {category && !award ? (
        <div className="mt-8">
          <Link href={leaderboardHref(side, group, period)} className="text-sm font-semibold text-[#f3d48a] underline-offset-4 hover:underline">
            All categories
          </Link>
          <div className="mt-4">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">{category.title}</p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9aa6b6]">{category.summary}</p>
          </div>
          <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
            {boards
              .filter((board) => board.category === category.id && board.standings.length > 0)
              .map((board) => (
                <AwardCard key={board.id} board={board} linked={namesLinked} team={sideQuery(side)} />
              ))}
          </div>
        </div>
      ) : award ? (
        <div className="mt-8">
          <Link href={leaderboardHref(side, group, period, undefined, category?.id)} className="text-sm font-semibold text-[#f3d48a] underline-offset-4 hover:underline">
            {category ? category.title : "All categories"}
          </Link>
          <div className="mt-4">
            {showMonth ? (
              <PlayerOfTheMonthBoard
                awards={playersOfTheMonth(side, packing.matches).filter((row) => awardInPeriod(row, period))}
                linked={namesLinked}
                team={sideQuery(side)}
              />
            ) : selected ? (
              <AwardCard board={selected} linked={namesLinked} team={sideQuery(side)} />
            ) : null}
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6">
          <AwardHub
            hrefFor={(id) => leaderboardHref(side, group, period, undefined, id)}
            linked={namesLinked}
            teams={(ownSides ?? [...seniorSides]).map((name) => ({
              side: name,
              team: sideQuery(name),
              winners: playersOfTheMonth(name, packing.matches).filter((row) => awardInPeriod(row, period)),
            }))}
          />
          <AwardOverlapGraphs graphs={overlaps} linked={namesLinked} team={sideQuery(side)} />
        </div>
      )}
    </PageBand>
  );
}

function MonthTabs({
  months,
  current,
  side,
  group,
  award,
  category,
}: {
  months: string[];
  current: string;
  side: SeniorSide;
  group: LeaderboardGroup;
  award?: string;
  category?: string;
}) {
  const item = (on: boolean) =>
    `inline-flex shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-white text-[#1a1204]" : "text-white/80 hover:bg-white/10 hover:text-white"}`;
  return (
    <nav className="mt-4 flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/10 bg-black/30 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Month">
      <Link href={leaderboardHref(side, group, totalPeriod, award, category)} aria-current={current === totalPeriod ? "page" : undefined} className={item(current === totalPeriod)}>
        Total
      </Link>
      {months.map((month) => (
        <Link key={month} href={leaderboardHref(side, group, month, award, category)} aria-current={month === current ? "page" : undefined} className={item(month === current)}>
          {monthLabel(month)}
        </Link>
      ))}
    </nav>
  );
}

function GroupTabs({ current, side, period, award, category }: { current: LeaderboardGroup; side: SeniorSide; period: string; award?: string; category?: string }) {
  const item = (on: boolean) =>
    `inline-flex rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-white text-[#1a1204] shadow-[0_8px_20px_rgba(0,0,0,0.25)]" : "text-white/80 hover:bg-white/10 hover:text-white"}`;
  return (
    <nav className="mt-5 inline-flex max-w-full flex-wrap gap-1 rounded-full border border-white/10 bg-black/30 p-1" aria-label="Leaderboard groups">
      <Link href={leaderboardHref(side, "outfield", period, award, category)} aria-current={current === "outfield" ? "page" : undefined} className={item(current === "outfield")}>
        Outfield
      </Link>
      <Link
        href={leaderboardHref(side, "goalkeepers", period, award, category)}
        aria-current={current === "goalkeepers" ? "page" : undefined}
        className={item(current === "goalkeepers")}
      >
        Goalkeepers
      </Link>
    </nav>
  );
}

function AdminLeaderboardLink() {
  return (
    <nav className="mt-8 flex flex-wrap gap-2" aria-label="Admin">
      <Link href="/club" className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
        Club page
      </Link>
      <Link href="/club?tab=players" className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
        Players
      </Link>
      <Link href="/club?tab=fees" className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
        Match fees
      </Link>
      <span className="inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#1a1204]">Awards cabinet</span>
    </nav>
  );
}
