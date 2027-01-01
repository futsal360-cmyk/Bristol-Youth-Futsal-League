import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { LeaguePage } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { DivisionChips } from "@/components/division-chips";
import { MatchSquadForm, type GameScore } from "@/components/match-squad-form";
import { fixtureWhen, selectedDivision } from "@/data/demo";
import { fixtureRecordKey, loadUpcomingFixtures } from "@/data/fixture-sheet";
import type { PlayerProfile } from "@/data/players";
import { loadRecordedResults, namedPlayerIds, playersOnTeam, scorerText, type SheetResult } from "@/data/result-sheet";
import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { pendingMatchesForAdmin } from "@/lib/match-entry";
import { loadLineups } from "@/lib/lineups";
import { listPublicPlayers } from "@/lib/registrations";

export const metadata: Metadata = {
  title: "Who played",
  robots: { index: false, follow: false },
};

export default function RecordPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string | string[]; game?: string | string[]; division?: string | string[] }>;
}) {
  return (
    <LeaguePage width="max-w-3xl">
      <StagePanel>
        <PageHeading kicker="Match form" title="Edit game">
          Enter the score, scorers, MVP, and who played. A club result stays off the public tables until you confirm it. After you confirm, the club cannot change it.
        </PageHeading>
      </StagePanel>
      <Suspense fallback={<PageSkeleton label="Loading matches…" />}>
        <SquadPicker searchParams={searchParams} />
      </Suspense>
    </LeaguePage>
  );
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function SquadPicker({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string | string[]; game?: string | string[]; division?: string | string[] }>;
}) {
  const params = await searchParams;
  if (!isLeagueAdmin(await readClubSession())) redirect("/login/coach");
  const savedFlag = one(params.saved);
  const game = one(params.game) ?? "";
  const division = selectedDivision(params.division);
  const directory = await listPublicPlayers();
  const players = directory.source === "registered" ? directory.players : [];
  const [results, upcoming, lineups, pending] = await Promise.all([
    loadRecordedResults(),
    loadUpcomingFixtures(),
    loadLineups(),
    pendingMatchesForAdmin(),
  ]);

  const notice = savedFlag === "1" ? (
    <p className="rounded-2xl bg-[#e89020] px-4 py-3 text-sm font-semibold text-[#1a1204]">
      Saved and confirmed. The score, scorers, MVP, and who played are on the public tables. Clubs cannot change this result.
    </p>
  ) : savedFlag === "confirmed" ? (
    <p className="rounded-2xl bg-[#e89020] px-4 py-3 text-sm font-semibold text-[#1a1204]">
      Confirmed. The result is published, and the club cannot edit it.
    </p>
  ) : savedFlag === "veo" ? (
    <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      Paste the Veo match link, starting with https://app.veo.co/matches/
    </p>
  ) : savedFlag === "0" ? (
    <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      That squad could not be saved. Try again in a moment.
    </p>
  ) : null;

  if (directory.source !== "registered") {
    return <p className="mt-8 text-base leading-7 text-white/70">Registered players could not be loaded. Refresh the page to try again.</p>;
  }

  const result = results.find((item) => item.key === game);
  if (result) {
    const saved = lineups[result.key];
    return (
      <div className="mt-8 grid gap-6">
        {notice}
        <a href="/record" className="text-sm font-semibold text-[#ffe08a]">All games</a>
        <MatchSquadForm
          {...squadProps(result, players)}
          showVeo
          canConfirm
          pending={saved?.confirmed === false}
          returnTo="/record"
        />
      </div>
    );
  }

  const fixture = upcoming.fixtures.find((item) => fixtureRecordKey(item) === game);
  if (fixture?.cancelled) {
    return (
      <div className="mt-8 grid gap-6">
        {notice}
        <a href={`/record?division=${encodeURIComponent(fixture.ageGroup)}`} className="text-sm font-semibold text-[#ffe08a]">All games</a>
        <p className="text-base leading-7 text-white/70">
          {fixture.home} v {fixture.away} on {fixtureWhen(fixture)} is cancelled.
        </p>
      </div>
    );
  }
  if (fixture) {
    const matched = results.find((item) => sameFixture(item, fixture) && item.key !== fixtureRecordKey(fixture));
    if (matched) {
      return (
        <div className="mt-8 grid gap-6">
          {notice}
          <a href={`/record?division=${encodeURIComponent(fixture.ageGroup)}`} className="text-sm font-semibold text-[#ffe08a]">All games</a>
          <MatchSquadForm {...squadProps(matched, players)} showVeo canConfirm returnTo="/record" />
        </div>
      );
    }
    const saved = lineups[fixtureRecordKey(fixture)];
    return (
      <div className="mt-8 grid gap-6">
        {notice}
        <a href={`/record?division=${encodeURIComponent(fixture.ageGroup)}`} className="text-sm font-semibold text-[#ffe08a]">All games</a>
        <MatchSquadForm
          matchKey={fixtureRecordKey(fixture)}
          title={`${fixture.home} v ${fixture.away}`}
          when={fixtureWhen(fixture)}
          home={fixture.home}
          away={fixture.away}
          homePlayers={playersOnTeam(players, fixture.home)}
          awayPlayers={playersOnTeam(players, fixture.away)}
          homeTicked={new Set(saved?.home ?? [])}
          awayTicked={new Set(saved?.away ?? [])}
          veo={saved?.veo ?? ""}
          score={scoreFields(saved?.score)}
          showVeo
          canConfirm
          pending={saved?.confirmed === false}
          returnTo="/record"
        />
      </div>
    );
  }

  const fixtures = upcoming.fixtures.filter((item) => item.ageGroup === division);
  const dates = [...new Set(fixtures.map((item) => item.date))];

  return (
    <div className="mt-8 grid gap-8">
      {notice}
      {game ? <p className="text-base text-white/70">That game could not be found. Choose one below.</p> : null}
      {pending.length > 0 ? (
        <section>
          <h2 className="text-xl font-semibold text-white">Waiting for confirmation</h2>
          <p className="mt-2 text-sm leading-6 text-white/70">Club results stay off the public tables until you confirm them.</p>
          <ul className="mt-4 grid gap-3">
            {pending.map((item) => (
              <GameLink
                key={item.key}
                href={`/record?game=${encodeURIComponent(item.key)}`}
                title={`${item.home} ${item.homeScore}–${item.awayScore} ${item.away}`}
                when={item.displayDate}
                action="Confirm result"
              />
            ))}
          </ul>
        </section>
      ) : null}
      <div>
        <p className="text-sm font-semibold text-[#f0b45a]">Division</p>
        <DivisionChips selected={division} path="/record" />
      </div>
      {results.filter((item) => item.division === division).length > 0 ? (
        <section>
          <h2 className="text-xl font-semibold text-white">Results already entered</h2>
          <ul className="mt-4 grid gap-3">
            {results.filter((item) => item.division === division).map((item) => (
              <GameLink key={item.key} href={`/record?game=${encodeURIComponent(item.key)}`} title={`${item.home} ${item.homeScore}–${item.awayScore} ${item.away}`} when={item.displayDate} />
            ))}
          </ul>
        </section>
      ) : null}
      {dates.length === 0 ? (
        <p className="text-base leading-7 text-white/70">No fixtures for this division yet.</p>
      ) : (
        dates.map((date) => (
          <section key={date}>
            <h2 className="text-xl font-semibold text-white">{date}</h2>
            <ul className="mt-4 grid gap-3">
              {fixtures.filter((item) => item.date === date).map((item) => (
                <GameLink
                  key={fixtureRecordKey(item)}
                  href={`/record?game=${encodeURIComponent(fixtureRecordKey(item))}&division=${encodeURIComponent(division)}`}
                  title={`${item.home} v ${item.away}`}
                  when={item.cancelled ? `${item.kickOff} · Cancelled` : item.kickOff}
                />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}

function ticked(saved: string[] | undefined, players: PlayerProfile[], team: string, names: string[], explicit: boolean) {
  if (explicit) return new Set(saved ?? []);
  return new Set(namedPlayerIds(players, team, names));
}

function GameLink({ href, title, when, action = "Edit game" }: { href: string; title: string; when: string; action?: string }) {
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

function squadProps(result: SheetResult, players: PlayerProfile[]) {
  return {
    matchKey: result.key,
    title: `${result.home} ${result.homeScore}–${result.awayScore} ${result.away}`,
    when: result.displayDate,
    home: result.home,
    away: result.away,
    homePlayers: playersOnTeam(players, result.home),
    awayPlayers: playersOnTeam(players, result.away),
    homeTicked: ticked(result.lineup?.home, players, result.home, [...result.homeSquad, ...result.homeScorers.map((scorer) => scorer.name), result.mvp], Boolean(result.lineup)),
    awayTicked: ticked(result.lineup?.away, players, result.away, [...result.awaySquad, ...result.awayScorers.map((scorer) => scorer.name), result.mvp], Boolean(result.lineup)),
    score: {
      home: String(result.homeScore),
      away: String(result.awayScore),
      homeScorers: scorerText(result.homeScorers),
      awayScorers: scorerText(result.awayScorers),
      mvp: result.mvp,
    } satisfies GameScore,
    veo: result.veo ?? "",
  };
}
