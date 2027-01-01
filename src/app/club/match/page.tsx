import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { PageBand } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { MatchSquadForm, type GameScore } from "@/components/match-squad-form";
import { fixtureWhen, fixturesForTeams } from "@/data/demo";
import { fixtureRecordKey, loadUpcomingFixtures } from "@/data/fixture-sheet";
import { loadRecordedResults, namedPlayerIds, playersOnTeam, scorerText, type SheetResult } from "@/data/result-sheet";
import type { PlayerProfile } from "@/data/players";
import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { clubCanEnterMatch, clubEditWindowOpen, pendingMatchesForTeams } from "@/lib/match-entry";
import { lineupIsPublished, loadLineups } from "@/lib/lineups";
import { listPublicPlayers } from "@/lib/registrations";

export const metadata: Metadata = {
  title: "Enter a result",
  robots: { index: false, follow: false },
};

export default function ClubMatchPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string | string[]; game?: string | string[] }>;
}) {
  return (
    <PageBand width="max-w-3xl">
      <StagePanel>
        <PageHeading kicker="Club" title="Enter a result">
          Add the score, who played, the goal scorers, and the MVP. Clubs can edit a game from 7 days before it until 7 days after it. The league confirms the result before it goes on the tables. After that, the club cannot change it.
        </PageHeading>
      </StagePanel>
      <Suspense fallback={<PageSkeleton label="Loading the match…" />}>
        <ClubMatchForm searchParams={searchParams} />
      </Suspense>
    </PageBand>
  );
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function ClubMatchForm({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string | string[]; game?: string | string[] }>;
}) {
  const club = await readClubSession();
  if (!club) redirect("/login");
  const params = await searchParams;
  const savedFlag = one(params.saved);
  const game = one(params.game) ?? "";
  if (isLeagueAdmin(club)) redirect(game ? `/record?game=${encodeURIComponent(game)}` : "/record");
  if (!club.approved) redirect("/club");
  const directory = await listPublicPlayers();
  const players = directory.source === "registered" ? directory.players : [];
  const [results, upcoming, lineups, pending] = await Promise.all([
    loadRecordedResults(),
    loadUpcomingFixtures(),
    loadLineups(),
    pendingMatchesForTeams(club.teams),
  ]);
  const clubFixtures = fixturesForTeams(club.teams, upcoming.fixtures);
  const fixtures = clubFixtures.filter((fixture) => !fixture.cancelled);
  const clubResults = results.filter((result) => clubCanEnterMatch(club, result.home, result.away));

  const notice =
    savedFlag === "1" ? (
      <p className="rounded-2xl bg-[#e89020] px-4 py-3 text-sm font-semibold text-[#1a1204]">
        Sent to the league. The result stays off the public tables until it is confirmed.
      </p>
    ) : savedFlag === "locked" ? (
      <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        The league has confirmed this result, so it cannot be changed here.
      </p>
    ) : savedFlag === "window" ? (
      <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        Clubs can edit a game from 7 days before it until 7 days after it.
      </p>
    ) : savedFlag === "0" ? (
      <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        That result could not be saved. Enter both scores and try again.
      </p>
    ) : null;

  if (directory.source !== "registered") {
    return <p className="mt-8 text-base leading-7 text-white/70">Registered players could not be loaded. Refresh the page to try again.</p>;
  }

  const fixture = clubFixtures.find((item) => fixtureRecordKey(item) === game);
  const result = clubResults.find((item) => item.key === game);
  const pendingMatch = pending.find((item) => item.key === game);

  if (fixture?.cancelled) {
    return (
      <div className="mt-8 grid gap-6">
        {notice}
        <Link href="/club" className="text-sm font-semibold text-[#ffe08a]">
          Back to club
        </Link>
        <p className="text-base leading-7 text-white/70">
          {fixture.home} v {fixture.away} on {fixtureWhen(fixture)} is cancelled.
        </p>
      </div>
    );
  }

  if (fixture || result || pendingMatch) {
    const home = fixture?.home ?? result?.home ?? pendingMatch!.home;
    const away = fixture?.away ?? result?.away ?? pendingMatch!.away;
    if (!clubCanEnterMatch(club, home, away)) redirect("/club");
    const key = fixture ? fixtureRecordKey(fixture) : result?.key ?? pendingMatch!.key;
    const saved = lineups[key] ?? (fixture ? lineups[fixtureRecordKey(fixture)] : undefined);
    const published = Boolean(result) || Boolean(fixture && clubResults.some((item) => sameFixture(item, fixture)));
    const matchedResult = result ?? (fixture ? clubResults.find((item) => sameFixture(item, fixture)) : undefined);
    const confirmedLock = saved?.confirmed !== false && (saved?.confirmed === true || lineupIsPublished(saved) || published);
    const matchDate = fixture?.date ?? matchedDate(matchedResult, pendingMatch);
    const windowOpen = clubEditWindowOpen(matchDate);
    const locked = confirmedLock || !windowOpen;

    return (
      <div className="mt-8 grid gap-6">
        {notice}
        <Link href="/club" className="text-sm font-semibold text-[#ffe08a]">
          Back to club
        </Link>
        <MatchSquadForm
          matchKey={matchedResult && !fixture ? matchedResult.key : key}
          title={matchedResult ? `${matchedResult.home} ${matchedResult.homeScore}–${matchedResult.awayScore} ${matchedResult.away}` : `${home} v ${away}`}
          when={fixture ? fixtureWhen(fixture) : matchedResult?.displayDate ?? pendingMatch?.displayDate ?? ""}
          home={matchedResult?.home ?? home}
          away={matchedResult?.away ?? away}
          homePlayers={playersOnTeam(players, matchedResult?.home ?? home)}
          awayPlayers={playersOnTeam(players, matchedResult?.away ?? away)}
          homeTicked={ticked(saved?.home ?? matchedResult?.lineup?.home, players, matchedResult?.home ?? home, matchedResult ? [...matchedResult.homeSquad, ...matchedResult.homeScorers.map((scorer) => scorer.name), matchedResult.mvp] : [], Boolean(saved || matchedResult?.lineup))}
          awayTicked={ticked(saved?.away ?? matchedResult?.lineup?.away, players, matchedResult?.away ?? away, matchedResult ? [...matchedResult.awaySquad, ...matchedResult.awayScorers.map((scorer) => scorer.name), matchedResult.mvp] : [], Boolean(saved || matchedResult?.lineup))}
          score={
            saved?.score
              ? scoreFields(saved.score)
              : matchedResult
                ? {
                    home: String(matchedResult.homeScore),
                    away: String(matchedResult.awayScore),
                    homeScorers: scorerText(matchedResult.homeScorers),
                    awayScorers: scorerText(matchedResult.awayScorers),
                    mvp: matchedResult.mvp,
                  }
                : scoreFields(undefined)
          }
          veo=""
          locked={locked}
          lockedNote={
            confirmedLock
              ? "The league has confirmed this result. Ask the league if it needs changing."
              : "Clubs can edit a game from 7 days before it until 7 days after it."
          }
          pending={saved?.confirmed === false}
          returnTo="/club/match"
        />
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-8">
      {notice}
      <Link href="/club" className="text-sm font-semibold text-[#ffe08a]">
        Back to club
      </Link>
      {game ? <p className="text-base text-white/70">That game could not be found. Choose one below.</p> : null}
      {pending.length > 0 ? (
        <section>
          <h2 className="text-xl font-semibold text-white">Waiting for the league</h2>
          <ul className="mt-4 grid gap-3">
            {pending.map((item) => (
              <GameLink key={item.key} href={`/club/match?game=${encodeURIComponent(item.key)}`} title={`${item.home} ${item.homeScore}–${item.awayScore} ${item.away}`} when={item.displayDate} action={clubEditWindowOpen(item.displayDate) ? "Edit result" : "View result"} />
            ))}
          </ul>
        </section>
      ) : null}
      <section>
        <h2 className="text-xl font-semibold text-white">Your fixtures</h2>
        {fixtures.length === 0 ? (
          <p className="mt-3 text-base text-white/70">No fixtures are listed for your teams yet.</p>
        ) : (
          <ul className="mt-4 grid gap-3">
            {fixtures.map((item) => (
              <GameLink
                key={fixtureRecordKey(item)}
                href={`/club/match?game=${encodeURIComponent(fixtureRecordKey(item))}`}
                title={`${item.home} v ${item.away}`}
                when={fixtureWhen(item)}
                action={clubEditWindowOpen(item.date) ? "Enter result" : "View game"}
              />
            ))}
          </ul>
        )}
      </section>
      {clubResults.length > 0 ? (
        <section>
          <h2 className="text-xl font-semibold text-white">Confirmed results</h2>
          <ul className="mt-4 grid gap-3">
            {clubResults.map((item) => (
              <GameLink
                key={item.key}
                href={`/club/match?game=${encodeURIComponent(item.key)}`}
                title={`${item.home} ${item.homeScore}–${item.awayScore} ${item.away}`}
                when={item.displayDate}
                action="View result"
              />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function ticked(saved: string[] | undefined, players: PlayerProfile[], team: string, names: string[], explicit: boolean) {
  if (explicit) return new Set(saved ?? []);
  return new Set(namedPlayerIds(players, team, names));
}

function GameLink({ href, title, when, action }: { href: string; title: string; when: string; action: string }) {
  return (
    <li>
      <a href={href} className="flex items-center justify-between gap-4 rounded-2xl bg-[#171717] px-4 py-4 text-white">
        <span>
          <span className="block text-base font-semibold">{title}</span>
          <span className="mt-1 block text-xs font-semibold uppercase tracking-[0.14em] text-white/55">{when}</span>
        </span>
        <span className="shrink-0 text-xs font-bold uppercase tracking-[0.14em] text-[#ffe08a]">{action}</span>
      </a>
    </li>
  );
}

function matchedDate(result: SheetResult | undefined, pendingMatch: { displayDate: string } | undefined) {
  return result?.displayDate ?? pendingMatch?.displayDate ?? "";
}

function sameFixture(result: SheetResult, fixture: { date: string; home: string; away: string }) {
  if (result.displayDate !== fixture.date) return false;
  return (
    (result.home === fixture.home && result.away === fixture.away) ||
    (result.home === fixture.away && result.away === fixture.home)
  );
}

function scoreFields(score: { home: number; away: number; homeScorers: string; awayScorers: string; mvp: string } | undefined): GameScore {
  if (!score) return { home: "", away: "", homeScorers: "", awayScorers: "", mvp: "" };
  return {
    home: String(score.home),
    away: String(score.away),
    homeScorers: score.homeScorers,
    awayScorers: score.awayScorers,
    mvp: score.mvp,
  };
}
