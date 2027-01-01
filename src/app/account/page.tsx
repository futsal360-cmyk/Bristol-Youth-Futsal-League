import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FixtureTicket, ResultTicket } from "@/components/match-ticket";
import { PageBand } from "@/components/page-band";
import { CardLevels } from "@/components/card-levels";
import { PlayerProfilePanel } from "@/components/player-profile";
import { ParentDetailsEditor, ProfileEditActions } from "@/components/profile-editors";
import { WatchCamera } from "@/components/watch-camera";
import { signOutParent } from "@/app/login/player/actions";
import { fixtureWhen, fixturesForTeams, resultsForTeams } from "@/data/demo";
import { fixtureRecordKey, loadUpcomingFixtures } from "@/data/fixture-sheet";
import { matchPreviewHref } from "@/lib/match-preview";
import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { registeredPlayerProfile } from "@/data/players";
import { loadRecordedResults, matchXpEvents, mvpCardAwards, playersWithRecordedStats } from "@/data/result-sheet";
import { savedCardsForPlayer } from "@/lib/card-design";
import { playerAwards } from "@/lib/player-awards";
import { mvpNote } from "@/data/previous-results";
import { previousDivisionLabel, previousResultsForTeams, previousSeason } from "@/data/previous-season";
import { veoUrlFor } from "@/data/match-videos";
import { clipsForPlayer, loadVeoHighlights } from "@/data/veo-highlights";
import { loadYouthPacking, youthPlayerForName } from "@/data/youth-packing";
import { MemberProfileTabs, type MemberProfileView } from "@/components/member-profile-tabs";
import { MembershipPackingProfiles, isFutsal360Team } from "@/components/membership-packing";
import { playersForParent, readParentSession } from "@/lib/parents";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "My player profile",
  description: "Player profile for a signed-in Bristol Youth Futsal League parent.",
  robots: { index: false, follow: false },
};

export default function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ player?: string | string[]; view?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading your account…" full />}>
      <AccountHome searchParams={searchParams} />
    </Suspense>
  );
}

function profileView(value: string | string[] | undefined): MemberProfileView {
  const view = Array.isArray(value) ? value[0] : value;
  if (view === "packing" || view === "reports" || view === "awards") return view;
  return "league";
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function AccountHome({
  searchParams,
}: {
  searchParams: Promise<{ player?: string | string[]; view?: string | string[] }>;
}) {
  const [parent, club] = await Promise.all([readParentSession(), readClubSession()]);
  if (!parent) redirect("/login/player");
  const canRecord = isLeagueAdmin(club);

  const query = await searchParams;
  const focus = one(query.player);
  const view = profileView(query.view);
  const players = await playersForParent(parent.email);
  const youth = players?.some((player) => isFutsal360Team(player.team)) ? await loadYouthPacking() : null;
  const recorded = await loadRecordedResults();
  const registered = players
    ? players.map((player) =>
        registeredPlayerProfile({
          id: player.id,
          name: player.firstName.trim().split(/\s+/)[0] || player.fullName,
          team: player.team,
          division: player.division,
          position: player.position,
          number: player.number,
        }),
      )
    : [];
  const earnedAwards = playerAwards(registered, matchXpEvents(registered, recorded));
  const mvpCards = mvpCardAwards(registered, recorded);
  const highlights = await loadVeoHighlights();
  const teams = players ? [...new Set(players.map((player) => player.team))] : [];
  const { fixtures: sheetFixtures } = await loadUpcomingFixtures();
  const fixtures = fixturesForTeams(teams, sheetFixtures);
  const results = resultsForTeams(teams);
  const pastResults = previousResultsForTeams(teams);

  return (
    <PageBand className="parent-stage">
      <header className="parent-hero">
        <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <p className="parent-kicker">Parent account</p>
            <h1 className="parent-title">{parent.name}</h1>
            <p className="parent-detail">
              Signed in as {parent.email}
              {parent.phone ? ` · ${parent.phone}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            <Link href="/membership" className="btn h-10 px-4 text-sm sm:h-11 sm:px-5">
              Register another player
            </Link>
            <form action={signOutParent}>
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-full border border-white/20 px-4 text-sm font-semibold text-white transition hover:border-white/50 sm:h-11 sm:px-5"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mt-6 sm:mt-10">
        {players === null ? (
          <div className="grid gap-4">
            <ParentDetailsEditor name={parent.name} phone={parent.phone} />
            <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
              Your player profile could not be loaded. Try again in a moment.
            </p>
          </div>
        ) : players.length === 0 ? (
          <div className="grid gap-4">
            <ParentDetailsEditor name={parent.name} phone={parent.phone} />
            <p className="text-base leading-7 text-white/70">
              No player profile is on this account yet. A profile is added after the {site.membershipPrice} payment succeeds.
            </p>
          </div>
        ) : (
          <div className="grid min-w-0 gap-6 sm:gap-10">
            {playersWithRecordedStats(registered, recorded).map((player) => {
              const source = players.find((entry) => entry.id === player.id);
              const linked = Boolean(source && youth && youthPlayerForName(youth.players, source.fullName));
              const shown = linked && (!focus || focus === source?.id) ? view : "league";
              return (
                <section key={player.id} className="grid min-w-0 gap-4">
                  {linked && source ? (
                    <MemberProfileTabs
                      view={shown}
                      hrefFor={(next) => {
                        const params = new URLSearchParams();
                        params.set("player", source.id);
                        if (next !== "league") params.set("view", next);
                        const query = params.toString();
                        return query ? `/account?${query}` : "/account";
                      }}
                    />
                  ) : null}
                  {shown === "league" ? (
                    <>
                      <PlayerProfilePanel
                        player={player}
                        registered
                        clips={clipsForPlayer(highlights, source?.fullName ?? "")}
                        revealChange
                        savedCards={savedCardsForPlayer(player, earnedAwards, mvpCards)}
                      />
                      {source ? (
                        <ProfileEditActions parent={{ name: parent.name, phone: parent.phone }} player={source} />
                      ) : null}
                    </>
                  ) : source ? (
                    <div className="grid min-w-0 gap-4">
                      <ParentDetailsEditor name={parent.name} phone={parent.phone} />
                      <MembershipPackingProfiles framed view={shown} players={[source]} />
                    </div>
                  ) : null}
                </section>
              );
            })}
          </div>
        )}
      </div>

      <CardLevels />

      <div className="mt-8 sm:mt-12">
        <h2 className="parent-section-title">Fixtures</h2>
        {fixtures.length === 0 ? (
          <p className="mt-3 text-sm text-white/70 sm:mt-4 sm:text-base">No fixtures have been added for these teams yet.</p>
        ) : (
          <ul className="mt-3 grid gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-2">
            {fixtures.map((fixture) => (
              <FixtureTicket
                key={`${fixture.date}-${fixture.kickOff}-${fixture.home}-${fixture.away}`}
                ageGroup={fixture.ageGroup}
                home={fixture.home}
                away={fixture.away}
                when={fixtureWhen(fixture)}
                cancelled={fixture.cancelled}
                previewHref={fixture.cancelled ? undefined : matchPreviewHref(fixture)}
                recordHref={canRecord && !fixture.cancelled ? `/record?game=${encodeURIComponent(fixtureRecordKey(fixture))}` : undefined}
              />
            ))}
          </ul>
        )}
      </div>

      <div className="mt-8 sm:mt-12">
        <h2 className="parent-section-title">Results</h2>
        {results.length === 0 ? (
          <p className="mt-3 text-sm text-white/70 sm:mt-4 sm:text-base">No Winter League results have been added for these teams yet.</p>
        ) : (
          <ul className="mt-3 grid gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-2">
            {results.map((result) => (
              <ResultTicket
                key={`${result.date}-${result.home}-${result.away}`}
                division={result.ageGroup}
                status="Full time"
                home={result.home}
                away={result.away}
                score={
                  <>
                    {result.homeScore}
                    <span className="px-1">–</span>
                    {result.awayScore}
                  </>
                }
                meta={result.date}
              />
            ))}
          </ul>
        )}
        <h3 className="mt-6 text-base font-semibold text-white sm:mt-8 sm:text-lg">{previousSeason.name}</h3>
        {pastResults.length === 0 ? (
          <p className="mt-3 text-sm text-white/70 sm:mt-4 sm:text-base">None of these teams have {previousSeason.name} results linked yet.</p>
        ) : (
          <ul className="mt-3 grid gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-2">
            {pastResults.map((result) => {
              const watch = veoUrlFor(result.id);
              const played = result.note === "score";
              return (
                <ResultTicket
                  key={result.id}
                  division={previousDivisionLabel(result.division)}
                  status={result.stage === "final" ? "Final" : played ? "Full time" : result.note === "cancelled" ? "Cancelled" : "Walkover"}
                  home={result.home}
                  away={result.away}
                  quiet={!played}
                  highlight={result.stage === "final"}
                  score={
                    played ? (
                      <>
                        {result.homeScore}
                        <span className="px-1">–</span>
                        {result.awayScore}
                      </>
                    ) : result.note === "cancelled" ? (
                      "Cancelled"
                    ) : (
                      "Walkover"
                    )
                  }
                  meta={result.displayDate}
                  note={mvpNote(result)}
                  camera={watch ? <WatchCamera href={watch} home={result.home} away={result.away} tone="orange" /> : undefined}
                />
              );
            })}
          </ul>
        )}
      </div>
    </PageBand>
  );
}

