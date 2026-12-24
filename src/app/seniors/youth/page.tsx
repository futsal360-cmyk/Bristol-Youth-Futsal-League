import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutClub } from "@/app/login/actions";
import { signOutSenior } from "@/app/login/seniors/actions";
import { PageBand } from "@/components/page-band";
import { PageSkeleton } from "@/components/page-skeleton";
import { SeniorLogo } from "@/components/senior-logo";
import { SeniorSectionTabs, SeniorSideTabs } from "@/components/senior-veo-games";
import { loadYouthPacking, youthGroupFromSlug, youthGroupSlug } from "@/data/youth-packing";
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
  const players = packing.players.filter((player) => player.groups.includes(group));

  return (
    <PageBand className="seniors-stage">
      <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] px-3 py-5 shadow-[0_28px_70px_rgba(0,0,0,0.35)] sm:px-8 sm:py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
            <SeniorLogo className="h-20 w-20 sm:h-24 sm:w-24" />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360</p>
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
        {players.length === 0 ? (
          <p className="mt-6 text-sm leading-6 text-white/70">No players in this age group yet.</p>
        ) : (
          <ul className="mt-6 divide-y divide-white/10 overflow-hidden rounded-[1.5rem] border border-white/10">
            {players.map((player) => {
              const games = packing.totals
                .filter((row) => row.name === player.name && row.side === group)
                .reduce((sum, row) => sum + row.matches, 0);
              return (
                <li key={player.slug}>
                  <Link
                    href={`/seniors/youth/${player.slug}?team=${youthGroupSlug(group)}`}
                    className="flex items-center justify-between gap-4 px-4 py-3 text-white hover:bg-white/5"
                  >
                    <span className="font-semibold">{player.name}</span>
                    <span className="text-sm tabular-nums text-white/60">{games} {games === 1 ? "game" : "games"}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </PageBand>
  );
}
