import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { signOutSenior } from "@/app/login/seniors/actions";
import { HighlightReel } from "@/components/highlight-reel";
import { ManagerProfile } from "@/components/manager-profile";
import { SeniorAttributeCard, ratingListNote } from "@/components/senior-attributes";
import { compareSnapshot, seniorGoalContext, seniorRatings, type GoalContext } from "@/data/senior-ratings";
import { SeniorCompare } from "@/components/senior-compare";
import { LeagueRecord, SeasonRecord, SeniorProfileView } from "@/components/senior-profile";
import { SeniorProfileTabs, SeniorSideTabs, SeniorVeoGames } from "@/components/senior-veo-games";
import { loadPackingRecords } from "@/data/senior-leaderboard";
import { seniorProfile, type SeniorProfile } from "@/data/senior-profiles";
import { seniorBySlug, seniorPlayers, seniorSlug } from "@/data/seniors";
import {
  chosenSide,
  leagueRecordForSide,
  playersOnSide,
  profileForSide,
  sheetCountsFor,
  sideFromQuery,
  sideQuery,
  sideRecordsFor,
  type SeniorSide,
} from "@/data/senior-teams";
import { loadSeniorFullGames } from "@/data/senior-veo";
import { clipsForPlayer, loadVeoHighlights } from "@/data/veo-highlights";
import { fullTimeRecord, loadFullTimeSquad, type FullTimeRecord } from "@/lib/fulltime";
import { loadNationalLeague, nationalLeagueRecord, type NationalLeagueRecord } from "@/lib/national-league";
import type { HighlightClip } from "@/data/veo-highlights";
import { readSeniorAccess, readSeniorSession } from "@/lib/seniors";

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

export default function SeniorPlayerPage({
  params,
  searchParams,
}: {
  params: Promise<PageParams>;
  searchParams: Promise<{ view?: string; team?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading player…" />}>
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
  searchParams: Promise<{ view?: string; team?: string | string[] }>;
}) {
  const senior = await readSeniorAccess();
  if (!senior) redirect("/login/seniors");
  const signedInHere = await readSeniorSession();

  const { slug } = await params;
  const query = await searchParams;
  const player = seniorBySlug(slug);
  if (!player) notFound();
  const view = query.view === "games" ? "games" : query.view === "profile" ? "profile" : "manager";
  const [squad, leagueSquad, clips, packing, games] = await Promise.all([
    loadFullTimeSquad(),
    loadNationalLeague(),
    loadVeoHighlights(),
    loadPackingRecords(),
    view === "games" ? loadSeniorFullGames() : Promise.resolve([]),
  ]);
  const played = sideRecordsFor(player, sheetCountsFor(player, packing.matches), squad, leagueSquad);
  const requested = sideFromQuery(one(query.team));
  const side = chosenSide(played, requested);
  const roster = side ? playersOnSide(side, packing.matches, squad, leagueSquad) : [];
  const profile = side ? profileForSide(player, packing.totals, side, packing.recentMatches) : null;
  const highlights = clipsForPlayer(clips, player, seniorAliases(player));
  const record = side === "Seniors" ? fullTimeRecord(squad, player) : null;
  const league = side ? leagueRecordForSide(nationalLeagueRecord(leagueSquad, player), side) : null;
  const goals = side ? seniorGoalContext(squad, leagueSquad, player, roster, side) : null;
  const team = side ? sideQuery(side) : undefined;

  return (
    <section className="band-a seniors-stage">
      <div className="f360 mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/seniors" className="text-sm font-semibold text-[#f0b45a] underline-offset-4 hover:underline">
          All seniors
        </Link>
        <form action={signedInHere ? signOutSenior : signOutClub}>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition hover:border-white"
          >
            Sign out
          </button>
        </form>
      </div>

      <SeniorProfileTabs slug={slug} view={view} manager team={team} />
      {side && played.length > 1 ? (
        <SeniorSideTabs
          current={side}
          sides={played.map((record) => record.side)}
          hrefFor={(name) => {
            const params = new URLSearchParams();
            if (view !== "manager") params.set("view", view);
            params.set("team", sideQuery(name as SeniorSide));
            return `/seniors/${slug}?${params.toString()}`;
          }}
        />
      ) : null}
      {side && requested && requested !== side ? (
        <p className="mt-6 max-w-2xl text-sm leading-6 text-white/70">
          {requested} is not shown. This player needs three games for that team before those stats are counted. These figures are {side} games only.
        </p>
      ) : null}
      {!side ? (
        <p className="mt-8 max-w-2xl text-sm leading-6 text-white/70">
          Stats and comparisons start once a player has three games for one team. Games for a team they have played fewer times are not counted.
        </p>
      ) : null}
      {side && senior.staff && view === "manager" ? (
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
      {view === "games" ? (
        <SeniorVeoGames games={games} />
      ) : !side ? null : profile && view === "manager" ? (
        <ManagerProfile
          profile={profile}
          record={record}
          recordUnavailable={side === "Seniors" && squad === null}
          league={league}
          leagueUnavailable={leagueSquad === null}
          clips={highlights}
          goals={goals}
          side={side}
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
        />
      )}
      </div>
    </section>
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
}) {
  const ratings = seniorRatings(name, goals, profile, false);
  return (
    <article className="seniors-board mt-8 overflow-hidden rounded-lg border border-[#2a3344] text-[#e7edf4]">
      <header className="seniors-hero relative overflow-hidden">
        <div className="h-1.5 bg-[#e8b84a]" />
        <div className="px-5 py-6 sm:px-8 sm:py-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360 · {side}</p>
          <h1 className="mt-2 text-4xl font-black uppercase leading-none tracking-tight text-white sm:text-6xl">{name}</h1>
        </div>
      </header>
      <section className="p-5 sm:p-6">
        <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Attributes</h2>
        <p className="mt-1 text-xs text-[#9aa6b6]">75 is the average. Gaps from 75 are shown a little wider. Green is above it, amber is around it, red is a gap.</p>
        {ratings ? (
          <>
            <div className="mt-5">
              <SeniorAttributeCard ratings={ratings} name={name} />
            </div>
            <p className="mt-4 text-xs leading-5 text-[#9aa6b6]">{ratingListNote(ratings.basis)}</p>
          </>
        ) : (
          <p className="mt-4 text-sm text-[#e6c15a]">No comparison yet. Attribute marks use only this team’s games, and only once there are three of them.</p>
        )}
      </section>
      <div className="px-5 pb-6 sm:px-6">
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
