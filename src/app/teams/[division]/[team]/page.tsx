import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TeamCentre } from "@/components/team-centre";
import { PageSkeleton } from "@/components/page-skeleton";
import { LeaguePage } from "@/components/page-band";
import { teamBySlug } from "@/lib/team-page";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ division: string; team: string }>;
}): Promise<Metadata> {
  const { division, team } = await params;
  const found = teamBySlug(division, team);
  if (!found) return { title: "Team" };
  return {
    title: `${found.team}, ${found.division}`,
    description: `${found.team} kit, table, fixtures, results, and top scorers in the ${found.division} of the Bristol Youth Futsal League.`,
  };
}

export default function TeamPage({
  params,
}: {
  params: Promise<{ division: string; team: string }>;
}) {
  return (
    <LeaguePage>
      <Suspense fallback={<PageSkeleton label="Loading the team…" />}>
        <TeamRoute params={params} />
      </Suspense>
    </LeaguePage>
  );
}

async function TeamRoute({ params }: { params: Promise<{ division: string; team: string }> }) {
  const { division, team } = await params;
  const found = teamBySlug(division, team);
  if (!found) notFound();
  return <TeamCentre division={found.division} team={found.team} />;
}
