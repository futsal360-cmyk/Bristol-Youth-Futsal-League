import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { SeniorLogo } from "@/components/senior-logo";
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
import { SeniorProfileTabs, SeniorVeoGames } from "@/components/senior-veo-games";
import { seniorProfile } from "@/data/senior-profiles";
import { seniorBySlug, seniorPlayers, seniorSlug } from "@/data/seniors";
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
  searchParams: Promise<{ view?: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading player…" />}>
      <SeniorPlayer params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function SeniorPlayer({
  params,
  searchParams,
}: {
  params: Promise<PageParams>;
  searchParams: Promise<{ view?: string }>;
}) {
  const senior = await readSeniorAccess();
  if (!senior) redirect("/login/seniors");
  const signedInHere = await readSeniorSession();

  const { slug } = await params;
  const { view: requested } = await searchParams;
  const player = seniorBySlug(slug);
  if (!player) notFound();
  const profile = seniorProfile(slug);
  const view = requested === "games" ? "games" : requested === "profile" ? "profile" : "manager";
  const [squad, leagueSquad, clips, games] = await Promise.all([
    loadFullTimeSquad(),
    loadNationalLeague(),
    loadVeoHighlights(),
    view === "games" ? loadSeniorFullGames() : Promise.resolve([]),
  ]);
  const highlights = clipsForPlayer(clips, player, seniorAliases(player));
  const record = fullTimeRecord(squad, player);
  const league = nationalLeagueRecord(leagueSquad, player);
  const goals = seniorGoalContext(squad, leagueSquad, player);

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

      <SeniorProfileTabs slug={slug} view={view} manager />
      {senior.staff && view === "manager" ? (
        <SeniorCompare
          focus={player}
          players={seniorPlayers.flatMap((name) => {
            const row = compareSnapshot(name, seniorGoalContext(squad, leagueSquad, name));
            return row ? [row] : [];
          })}
        />
      ) : null}
      {view === "games" ? (
        <SeniorVeoGames games={games} />
      ) : profile && view === "manager" ? (
        <ManagerProfile
          profile={profile}
          record={record}
          recordUnavailable={squad === null}
          league={league}
          leagueUnavailable={leagueSquad === null}
          clips={highlights}
          goals={goals}
        />
      ) : profile ? (
        <SeniorProfileView
          profile={profile}
          record={record}
          recordUnavailable={squad === null}
          league={league}
          leagueUnavailable={leagueSquad === null}
          clips={highlights}
        />
      ) : view === "manager" ? (
        <ManagerRatings
          name={player}
          record={record}
          unavailable={squad === null}
          league={league}
          leagueUnavailable={leagueSquad === null}
          clips={highlights}
          goals={goals}
        />
      ) : (
        <BlankProfile
          name={player}
          yours={player === senior.player}
          record={record}
          unavailable={squad === null}
          league={league}
          leagueUnavailable={leagueSquad === null}
          clips={highlights}
        />
      )}
      </div>
    </section>
  );
}

function ManagerRatings({
  name,
  record,
  unavailable,
  league,
  leagueUnavailable,
  clips,
  goals,
}: {
  name: string;
  record: FullTimeRecord | null;
  unavailable: boolean;
  league: NationalLeagueRecord | null;
  leagueUnavailable: boolean;
  clips: HighlightClip[];
  goals: GoalContext | null;
}) {
  const ratings = seniorRatings(name, goals);
  return (
    <article className="seniors-board mt-8 overflow-hidden rounded-lg border border-[#2a3344] text-[#e7edf4]">
      <header className="seniors-hero relative overflow-hidden">
        <div className="h-1.5 bg-[#e8b84a]" />
        <div className="px-5 py-6 sm:px-8 sm:py-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360 · Seniors</p>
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
          <p className="mt-4 text-sm text-[#e6c15a]">No attribute card for this player yet.</p>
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

function BlankProfile({
  name,
  yours,
  record,
  unavailable,
  league,
  leagueUnavailable,
  clips,
}: {
  name: string;
  yours: boolean;
  record: FullTimeRecord | null;
  unavailable: boolean;
  league: NationalLeagueRecord | null;
  leagueUnavailable: boolean;
  clips: HighlightClip[];
}) {
  return (
    <article className="mt-8">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
        <SeniorLogo className="h-24 w-24 sm:h-28 sm:w-28" />
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Futsal 360 Seniors</p>
          <h1 className="mt-3 text-5xl font-semibold tracking-tight text-white">{name}</h1>
        </div>
      </div>
      <p className="mt-3 text-sm font-semibold text-white/70">{yours ? "Your profile" : "Men’s squad"}</p>
      <SeasonRecord record={record} unavailable={unavailable} />
      <LeagueRecord record={league} unavailable={leagueUnavailable} />
      <HighlightReel clips={clips.map((clip) => ({ ...clip, label: clip.kind }))} />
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
