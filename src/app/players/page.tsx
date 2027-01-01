import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageBand } from "@/components/page-band";
import { MembershipPackingProfiles, isFutsal360Team } from "@/components/membership-packing";
import type { MemberProfileView } from "@/components/member-profile-tabs";
import { PlayersExplorer } from "@/components/players-explorer";
import { teamNamesForLookup } from "@/data/demo";
import { players } from "@/data/players";
import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { memberSignedIn, readParentSession } from "@/lib/parents";
import { loadRecordedResults, playersWithRecordedStats } from "@/data/result-sheet";
import { loadYouthPacking, youthPlayerForName } from "@/data/youth-packing";
import { listPublicPlayers, registrationIdentity } from "@/lib/registrations";

export const metadata: Metadata = {
  title: "Players",
  description:
    "Player profiles for the Bristol Youth Futsal League. Public cards show a child’s first name, team, number, and XP.",
};

export default function PlayersPage({
  searchParams,
}: {
  searchParams: Promise<{ player?: string | string[]; view?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading players…" full />}>
      <PlayerDirectory searchParams={searchParams} />
    </Suspense>
  );
}

function profileView(value: string | string[] | undefined): MemberProfileView {
  const view = Array.isArray(value) ? value[0] : value;
  if (view === "packing" || view === "reports" || view === "awards") return view;
  return "league";
}

async function PlayerDirectory({
  searchParams,
}: {
  searchParams: Promise<{ player?: string | string[]; view?: string | string[] }>;
}) {
  if (!(await memberSignedIn())) redirect("/login");
  const params = await searchParams;
  const requested = Array.isArray(params.player) ? params.player[0] : params.player;
  const view = profileView(params.view);

  const [directory, recorded, club, parent] = await Promise.all([
    listPublicPlayers(),
    loadRecordedResults(),
    readClubSession(),
    readParentSession(),
  ]);
  const clubOnly = Boolean(club && !parent && !isLeagueAdmin(club));
  const identity = requested ? await registrationIdentity(requested) : null;
  const allowed = Boolean(
    identity &&
      isFutsal360Team(identity.team) &&
      (isLeagueAdmin(club) || (parent && parent.email.toLowerCase() === identity.parentEmail.toLowerCase())),
  );
  const youth = allowed ? await loadYouthPacking() : null;
  const linked = identity && youth ? youthPlayerForName(youth.players, identity.fullName) : null;
  const canSeePacking = Boolean(linked);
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
        packingPlayerId={canSeePacking ? requested : ""}
        profileView={view}
        emptyMessage={clubOnly ? "No players are registered for your teams yet." : undefined}
      >
        {canSeePacking && identity && view !== "league" ? (
          <MembershipPackingProfiles
            framed
            view={view === "reports" ? "reports" : view === "awards" ? "awards" : "packing"}
            players={[
              {
                id: identity.id,
                fullName: identity.fullName,
                firstName: identity.firstName,
                team: identity.team,
                division: identity.division,
                position: identity.position,
                number: identity.number,
              },
            ]}
          />
        ) : null}
      </PlayersExplorer>
    );

  return (
    <PageBand className="parent-stage">
      <header className="parent-hero">
        <p className="parent-kicker">Players</p>
        <h1 className="parent-title">Player profiles</h1>
        <p className="parent-detail">Cards show a first name, team, shirt number, and season record.</p>
      </header>
      <div className="mt-5 sm:mt-8">{content}</div>
    </PageBand>
  );
}
