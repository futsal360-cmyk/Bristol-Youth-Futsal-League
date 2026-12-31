import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { SeniorCoachReport } from "@/components/senior-coach-report";
import { TermCoachReports } from "@/components/term-coach-reports";
import { loadPackingRecords } from "@/data/senior-leaderboard";
import { profileForSide, type SeniorSide } from "@/data/senior-teams";
import { termCoachReportResult } from "@/data/term-coach-report";
import { loadYouthPacking, youthGamesFor, youthPlayerBySlug, youthRowsFor } from "@/data/youth-packing";

export const metadata: Metadata = {
  title: "Coaches report preview",
  robots: { index: false, follow: false },
};

export default function CoachReportPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string | string[]; player?: string | string[]; side?: string | string[] }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Suspense fallback={<PageSkeleton label="Loading the coaches report preview…" full />}>
      <CoachReportPreview searchParams={searchParams} />
    </Suspense>
  );
}

async function CoachReportPreview({
  searchParams,
}: {
  searchParams: Promise<{ group?: string | string[]; player?: string | string[]; side?: string | string[] }>;
}) {
  const query = await searchParams;
  const group = one(query.group) === "youth" ? "youth" : "seniors";
  const requested = one(query.player);

  if (group === "youth") {
    const packing = await loadYouthPacking();
    const fallback = packing.players.find((player) =>
      termCoachReportResult({ name: player.name, side: player.groups[0] ?? "", matches: packing.matches }).status === "ready",
    );
    const locked = packing.players.find((player) =>
      termCoachReportResult({ name: player.name, side: player.groups[0] ?? "", matches: packing.matches }).terms.some((term) => !term.available),
    );
    const player = (requested ? youthPlayerBySlug(packing.players, requested) : null) ?? fallback ?? locked ?? packing.players[0];
    if (!player) notFound();
    const side = (player.groups[0] ?? "U15") as SeniorSide;
    const profile = profileForSide(player.name, youthRowsFor(packing.totals), side, youthGamesFor(packing.matches));
    return (
      <PreviewFrame
        title={`${player.name} · ${side}`}
        links={[
          fallback ? `/preview/coach-report?group=youth&player=${fallback.slug}` : null,
          locked ? `/preview/coach-report?group=youth&player=${locked.slug}` : null,
          "/preview/coach-report?group=seniors",
        ]}
      >
        <>
          <TermCoachReports name={player.name} profile={profile} side={side} matches={packing.matches} source="youth" />
          <SeniorCoachReport name={player.name} profile={profile} side={side} packing={packing.totals} matches={packing.matches} />
        </>
      </PreviewFrame>
    );
  }

  const packing = await loadPackingRecords();
  const names = [...new Set(packing.matches.map((match) => match.name))];
  const sides: SeniorSide[] = ["Seniors", "Development", "Reserves"];
  const ready = names.flatMap((name) =>
    sides.flatMap((side) => {
      const result = termCoachReportResult({ name, side, matches: packing.matches });
      return result.status === "ready" ? [{ name, side }] : [];
    }),
  )[0];
  const locked = names.flatMap((name) =>
    sides.flatMap((side) => {
      const result = termCoachReportResult({ name, side, matches: packing.matches });
      const term = result.terms.find((item) => !item.available);
      return term ? [{ name, side, term: term.term }] : [];
    }),
  )[0];
  const requestedSide = sides.find((side) => side.toLowerCase() === (one(query.side) ?? "").toLowerCase());
  const chosen = requested
    ? { name: requested, side: requestedSide ?? ready?.side ?? "Seniors" }
    : ready;
  if (!chosen) notFound();
  const profile = profileForSide(chosen.name, packing.totals, chosen.side, packing.matches);
  return (
    <PreviewFrame
      title={`${chosen.name} · ${chosen.side}`}
      links={[
        ready ? `/preview/coach-report?group=seniors&player=${encodeURIComponent(ready.name)}&side=${ready.side}` : null,
        locked ? `/preview/coach-report?group=seniors&player=${encodeURIComponent(locked.name)}&side=${locked.side}` : null,
        "/preview/coach-report?group=youth",
      ]}
    >
      <>
        <TermCoachReports name={chosen.name} profile={profile} side={chosen.side} matches={packing.matches} />
        <SeniorCoachReport name={chosen.name} profile={profile} side={chosen.side} packing={packing.totals} matches={packing.matches} />
      </>
    </PreviewFrame>
  );
}

function PreviewFrame({ title, links, children }: { title: string; links: Array<string | null>; children: ReactNode }) {
  return (
    <div className="seniors-stage player-profile-stage mx-auto max-w-5xl px-4 py-8">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3d48a]">Local preview · real packing data</p>
      <h1 className="mt-2 text-2xl font-black text-white">{title}</h1>
      <p className="mt-2 flex flex-wrap gap-3 text-sm">
        {links.flatMap((href) =>
          href ? (
            <a key={href} href={href} className="font-semibold text-[#f3d48a] underline-offset-4 hover:underline">
              {href}
            </a>
          ) : (
            []
          ),
        )}
      </p>
      {children}
    </div>
  );
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
