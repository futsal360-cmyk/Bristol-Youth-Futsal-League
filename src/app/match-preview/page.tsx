import type { Metadata } from "next";
import { Suspense } from "react";
import { MatchPreviewBoard, MatchPreviewMissing } from "@/components/match-preview";
import { LeaguePage } from "@/components/page-band";
import { PageSkeleton } from "@/components/page-skeleton";
import { loadMatchPreview } from "@/lib/match-preview";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ game?: string | string[] }>;
}): Promise<Metadata> {
  const game = one((await searchParams).game);
  const preview = game ? await loadMatchPreview(game) : null;
  if (!preview) {
    return { title: "Match preview", robots: { index: false, follow: false } };
  }
  return {
    title: `${preview.home.name} vs ${preview.away.name}`,
    description: `Match preview for ${preview.home.name} against ${preview.away.name} on ${preview.fixture.date} in the ${preview.division}.`,
  };
}

export default function MatchPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ game?: string | string[] }>;
}) {
  return (
    <LeaguePage>
      <Suspense fallback={<PageSkeleton label="Loading the match preview…" />}>
        <PreviewBody searchParams={searchParams} />
      </Suspense>
    </LeaguePage>
  );
}

async function PreviewBody({
  searchParams,
}: {
  searchParams: Promise<{ game?: string | string[] }>;
}) {
  const game = one((await searchParams).game);
  const preview = game ? await loadMatchPreview(game) : null;
  if (!preview) return <MatchPreviewMissing />;
  return <MatchPreviewBoard preview={preview} />;
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
