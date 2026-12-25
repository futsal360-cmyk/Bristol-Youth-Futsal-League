import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { signOutSenior } from "@/app/login/seniors/actions";
import { PageBand } from "@/components/page-band";
import { PageSkeleton } from "@/components/page-skeleton";
import { SeniorCompare } from "@/components/senior-compare";
import { SeniorLogo } from "@/components/senior-logo";
import { SeniorSectionTabs, SeniorSideTabs } from "@/components/senior-veo-games";
import { TeamPackingBoard } from "@/components/team-packing-board";
import { compareSnapshot } from "@/data/senior-ratings";
import { profileForSide } from "@/data/senior-teams";
import { loadYouthPacking, youthGamesFor, youthGroupFromSlug, youthGroupSlug, youthRowsFor } from "@/data/youth-packing";
import { readYouthAdmin } from "@/lib/youth-access";

export const metadata: Metadata = {
  title: "Futsal 360 Youth",
  description: "Futsal 360 youth player profiles.",
  robots: { index: false, follow: false },
};

export default function YouthPage({
  searchParams,
}: {
  searchParams: Promise<{ team?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading youth players…" brand="seniors" full />}>
      <YouthHome searchParams={searchParams} />
    </Suspense>
  );
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function YouthHome({ searchParams }: { searchParams: Promise<{ team?: string | string[] }> }) {
  const admin = await readYouthAdmin();
  if (!admin) redirect("/login/seniors");
  const packing = await loadYouthPacking();
  const requested = youthGroupFromSlug(packing.groups, one((await searchParams).team));
  const group = requested ?? packing.groups[0] ?? "";
  const games = youthGamesFor(packing.matches);
  const rows = youthRowsFor(packing.totals);
  const players = packing.players.filter((player) => player.groups.includes(group));
  const team = youthGroupSlug(group);
  const playerHrefs = Object.fromEntries(
    packing.players.map((player) => [player.name, `/seniors/youth/${player.slug}?team=${team}`]),
  );

  return (
    <PageBand className="seniors-stage youth-pack-stage">
      <div className="youth-pack-card overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] px-3 py-5 shadow-[0_28px_70px_rgba(0,0,0,0.35)] sm:px-8 sm:py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
            <SeniorLogo className="h-20 w-20 sm:h-24 sm:w-24" />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360 youth cards</p>
              <h1 className="mt-2 text-4xl font-black uppercase tracking-tight text-white sm:text-5xl">Youth</h1>
              <p className="mt-3 text-sm leading-6 text-[#9aa6b6]">Signed in as {admin.email}</p>
            </div>
          </div>
          <form action={admin.signedInHere ? signOutSenior : signOutClub}>
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-[#1a1204] transition hover:bg-[#f3d48a]"
            >
              Sign out
            </button>
          </form>
        </div>
        <SeniorSectionTabs current="youth" statsHref="/seniors" gamesHref="/seniors?tab=veo" youthHref="/seniors/youth" />
        {packing.groups.length > 0 ? (
          <SeniorSideTabs
            current={group}
            sides={packing.groups}
            hrefFor={(name) => `/seniors/youth?team=${youthGroupSlug(name)}`}
          />
        ) : null}
        {packing.fresh ? null : (
          <p className="mt-4 rounded-2xl border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-4 py-3 text-sm leading-6 text-[#f3d48a]">
            The youth packing sheet could not be loaded. Refresh the page to read it again.
          </p>
        )}
        {group ? (
          <TeamPackingBoard
            games={games}
            side={group}
            linked
            scorer={null}
            playerHrefs={playerHrefs}
            compareSides={packing.groups}
          />
        ) : (
          <p className="mt-6 text-sm leading-6 text-white/70">No players in this age group yet.</p>
        )}
      </div>

      {group ? (
        <SeniorCompare
          side={group}
          players={players.flatMap((player) => {
            const row = compareSnapshot(player.name, null, profileForSide(player.name, rows, group, games), false);
            return row ? [row] : [];
          })}
        />
      ) : null}
    </PageBand>
  );
}
