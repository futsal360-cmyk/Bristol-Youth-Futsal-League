import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageBand } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { PlayersExplorer } from "@/components/players-explorer";
import { teamNamesForLookup } from "@/data/demo";
import { players } from "@/data/players";
import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { memberSignedIn, readParentSession } from "@/lib/parents";
import { loadRecordedResults, playersWithRecordedStats } from "@/data/result-sheet";
import { listPublicPlayers } from "@/lib/registrations";

export const metadata: Metadata = {
  title: "Players",
  description:
    "Player profiles for the Bristol Youth Futsal League. Public cards show a child’s first name, team, number, and XP.",
};

export default function PlayersPage({
  searchParams,
}: {
  searchParams: Promise<{ player?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading players…" />}>
      <PlayerDirectory searchParams={searchParams} />
    </Suspense>
  );
}

async function PlayerDirectory({
  searchParams,
}: {
  searchParams: Promise<{ player?: string | string[] }>;
}) {
  if (!(await memberSignedIn())) redirect("/login");
  const params = await searchParams;
  const requested = Array.isArray(params.player) ? params.player[0] : params.player;

  const [directory, recorded, club, parent] = await Promise.all([
    listPublicPlayers(),
    loadRecordedResults(),
    readClubSession(),
    readParentSession(),
  ]);
  const clubOnly = Boolean(club && !parent && !isLeagueAdmin(club));
  const clubTeams = new Set((club ? teamNamesForLookup(club.teams) : []).map((team) => team.toLowerCase()));
  const content =
    directory.source === "error" ? (
      <p className="rounded-[1.5rem] border border-white/10 bg-[#101820] px-6 py-8 text-sm leading-6 text-[#9aa6b6]">
        Registered players could not be loaded. Refresh the page to try again.
      </p>
    ) : directory.source === "sample" ? (
      <PlayersExplorer players={players} registered={false} />
    ) : (
      <PlayersExplorer
        players={playersWithRecordedStats(
          directory.players.filter((player) => !clubOnly || clubTeams.has(player.team.toLowerCase())),
          recorded,
        )}
        registered
        initialPlayerId={requested ?? ""}
        emptyMessage={clubOnly ? "No players are registered for your teams yet." : undefined}
      />
    );

  return (
    <PageBand className="seniors-stage">
      <StagePanel>
        <PageHeading kicker="Players" title="Player profiles" />
      </StagePanel>
      <div className="mt-8">{content}</div>
    </PageBand>
  );
}
