import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { SeniorLogo } from "@/components/senior-logo";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { signOutSenior } from "@/app/login/seniors/actions";
import { ManagerProfile } from "@/components/manager-profile";
import { LeagueRecord, SeasonRecord, SeniorProfileView } from "@/components/senior-profile";
import { seniorProfile } from "@/data/senior-profiles";
import { seniorBySlug } from "@/data/seniors";
import { fullTimeRecord, loadFullTimeSquad, type FullTimeRecord } from "@/lib/fulltime";
import { loadNationalLeague, nationalLeagueRecord, type NationalLeagueRecord } from "@/lib/national-league";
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
  const { view } = await searchParams;
  const manager = view === "manager";
  const player = seniorBySlug(slug);
  if (!player) notFound();
  const profile = seniorProfile(slug);
  const [squad, leagueSquad] = await Promise.all([loadFullTimeSquad(), loadNationalLeague()]);
  const record = fullTimeRecord(squad, player);
  const league = nationalLeagueRecord(leagueSquad, player);

  return (
    <section className="band-a">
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

      {profile ? (
        <>
          <p className="mt-6 text-sm font-semibold">
            <Link
              href={manager ? `/seniors/${slug}` : `/seniors/${slug}?view=manager`}
              className="text-[#f0b45a] underline-offset-4 hover:underline"
            >
              {manager ? "Current profile" : "Manager style"}
            </Link>
          </p>
          {manager ? (
            <ManagerProfile
              profile={profile}
              record={record}
              recordUnavailable={squad === null}
              league={league}
              leagueUnavailable={leagueSquad === null}
            />
          ) : (
            <SeniorProfileView
              profile={profile}
              record={record}
              recordUnavailable={squad === null}
              league={league}
              leagueUnavailable={leagueSquad === null}
            />
          )}
        </>
      ) : (
        <BlankProfile
          name={player}
          yours={player === senior.player}
          record={record}
          unavailable={squad === null}
          league={league}
          leagueUnavailable={leagueSquad === null}
        />
      )}
      </div>
    </section>
  );
}

function BlankProfile({
  name,
  yours,
  record,
  unavailable,
  league,
  leagueUnavailable,
}: {
  name: string;
  yours: boolean;
  record: FullTimeRecord | null;
  unavailable: boolean;
  league: NationalLeagueRecord | null;
  leagueUnavailable: boolean;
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
    </article>
  );
}
