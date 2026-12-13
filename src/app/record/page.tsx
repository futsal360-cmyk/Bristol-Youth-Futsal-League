import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { LeaguePage } from "@/components/page-band";
import { DivisionChips } from "@/components/division-chips";
import { saveMatchSquad } from "@/app/record/actions";
import { fixtureWhen, selectedDivision } from "@/data/demo";
import { fixtureRecordKey, loadUpcomingFixtures } from "@/data/fixture-sheet";
import type { PlayerProfile } from "@/data/players";
import { loadRecordedResults, namedPlayerIds, playersOnTeam, scorerText, type SheetResult } from "@/data/result-sheet";
import { isSiteAdmin, readClubSession } from "@/lib/clubs";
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
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Match form</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Edit game</h1>
      <p className="mt-5 text-lg leading-8 text-white/70">
        Change the score, scorers, and MVP, then tick who was on the court. Only the league admin can save this.
      </p>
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
  if (!isSiteAdmin(await readClubSession())) redirect("/login/coach");
  const savedFlag = one(params.saved);
  const game = one(params.game) ?? "";
  const division = selectedDivision(params.division);
  const directory = await listPublicPlayers();
  const players = directory.source === "registered" ? directory.players : [];
  const [results, upcoming, lineups] = await Promise.all([loadRecordedResults(), loadUpcomingFixtures(), loadLineups()]);

  const notice = savedFlag === "1" ? (
    <p className="rounded-2xl bg-[#e89020] px-4 py-3 text-sm font-semibold text-[#1a1204]">
      Saved. The score, scorers, MVP, and who played are updated.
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
    return (
      <div className="mt-8 grid gap-6">
        {notice}
        <a href="/record" className="text-sm font-semibold text-[#ffe08a]">All games</a>
        <MatchSquad
          {...squadProps(result, players)}
        />
      </div>
    );
  }

  const fixture = upcoming.fixtures.find((item) => fixtureRecordKey(item) === game);
  if (fixture) {
    const matched = results.find((item) => sameFixture(item, fixture) && item.key !== fixtureRecordKey(fixture));
    if (matched) {
      return (
        <div className="mt-8 grid gap-6">
          {notice}
          <a href={`/record?division=${encodeURIComponent(fixture.ageGroup)}`} className="text-sm font-semibold text-[#ffe08a]">All games</a>
          <MatchSquad {...squadProps(matched, players)} />
        </div>
      );
    }
    const saved = lineups[fixtureRecordKey(fixture)];
    return (
      <div className="mt-8 grid gap-6">
        {notice}
        <a href={`/record?division=${encodeURIComponent(fixture.ageGroup)}`} className="text-sm font-semibold text-[#ffe08a]">All games</a>
        <MatchSquad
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
          score={
            saved?.score
              ? {
                  home: String(saved.score.home),
                  away: String(saved.score.away),
                  homeScorers: saved.score.homeScorers,
                  awayScorers: saved.score.awayScorers,
                  mvp: saved.score.mvp,
                }
              : { home: "", away: "", homeScorers: "", awayScorers: "", mvp: "" }
          }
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
                  when={item.kickOff}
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

function GameLink({ href, title, when }: { href: string; title: string; when: string }) {
  return (
    <li>
      <a href={href} className="flex items-center justify-between gap-4 rounded-2xl bg-[#171717] px-4 py-4 text-white">
        <span>
          <span className="block text-base font-semibold">{title}</span>
          <span className="mt-1 block text-xs font-semibold uppercase tracking-[0.14em] text-white/55">{when}</span>
        </span>
        <span className="shrink-0 text-xs font-bold uppercase tracking-[0.14em] text-[#ffe08a]">Edit game</span>
      </a>
    </li>
  );
}

type GameScore = { home: string; away: string; homeScorers: string; awayScorers: string; mvp: string };

function sameFixture(result: SheetResult, fixture: { date: string; home: string; away: string }) {
  if (result.displayDate !== fixture.date) return false;
  return (
    (result.home === fixture.home && result.away === fixture.away) ||
    (result.home === fixture.away && result.away === fixture.home)
  );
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

function MatchSquad({
  matchKey,
  title,
  when,
  home,
  away,
  homePlayers,
  awayPlayers,
  homeTicked,
  awayTicked,
  score,
  veo,
}: {
  matchKey: string;
  title: string;
  when: string;
  home: string;
  away: string;
  homePlayers: PlayerProfile[];
  awayPlayers: PlayerProfile[];
  homeTicked: Set<string>;
  awayTicked: Set<string>;
  score: GameScore;
  veo: string;
}) {
  const names = [...homePlayers, ...awayPlayers];
  return (
    <form action={saveMatchSquad} className="rounded-[1.5rem] bg-[#171717] p-5 text-white shadow-lg shadow-black/15">
      <input type="hidden" name="key" value={matchKey} />
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#f0b45a]">{when}</p>
      <h2 className="mt-2 text-xl font-semibold">{title}</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <ScoreField label={`${home} score`} name="homeScore" value={score.home} />
        <ScoreField label={`${away} score`} name="awayScore" value={score.away} />
        <ScoreField label={`${home} scorers`} name="homeScorers" value={score.homeScorers} placeholder="Ayda 2, Sam 1" />
        <ScoreField label={`${away} scorers`} name="awayScorers" value={score.awayScorers} placeholder="Ayda 2, Sam 1" />
      </div>
      <label className="mt-4 block text-sm font-semibold text-white/80">
        Veo link
        <input
          name="veo"
          type="url"
          defaultValue={veo}
          placeholder="https://app.veo.co/matches/…"
          className={fieldClass}
        />
      </label>
      <p className="mt-2 text-sm leading-6 text-white/55">
        Goal and save clips on that recording are added when the clip is named after a registered player.
      </p>
      <label className="mt-4 block text-sm font-semibold text-white/80">
        MVP
        <input name="mvp" list="mvp-names" defaultValue={score.mvp} className={fieldClass} />
      </label>
      <datalist id="mvp-names">
        {names.map((player) => (
          <option key={player.id} value={player.name} />
        ))}
      </datalist>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Squad name="home" team={home} players={homePlayers} ticked={homeTicked} />
        <Squad name="away" team={away} players={awayPlayers} ticked={awayTicked} />
      </div>
      <button
        type="submit"
        className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#e89020] px-5 text-base font-semibold text-[#1a1204]"
      >
        Save game
      </button>
    </form>
  );
}

const fieldClass = "mt-2 h-12 w-full rounded-xl border border-white/20 bg-white/5 px-4 text-base text-white outline-none";

function ScoreField({ label, name, value, placeholder }: { label: string; name: string; value: string; placeholder?: string }) {
  return (
    <label className="block text-sm font-semibold text-white/80">
      {label}
      <input name={name} defaultValue={value} placeholder={placeholder} inputMode={name.endsWith("Score") ? "numeric" : "text"} className={fieldClass} />
    </label>
  );
}

function Squad({
  name,
  team,
  players,
  ticked,
}: {
  name: string;
  team: string;
  players: PlayerProfile[];
  ticked: Set<string>;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-white/80">{team}</legend>
      {players.length === 0 ? (
        <p className="mt-3 text-sm leading-6 text-white/55">No registered players for this team yet.</p>
      ) : (
        <div className="mt-3 grid gap-2">
          {players.map((player) => (
            <label
              key={player.id}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-white/15 px-4 py-3 text-base font-semibold has-[:checked]:border-[#e89020] has-[:checked]:bg-[#e89020] has-[:checked]:text-[#1a1204]"
            >
              <input type="checkbox" name={name} value={player.id} defaultChecked={ticked.has(player.id)} className="h-5 w-5 accent-[#1a1204]" />
              <span>{player.name}</span>
              <span className="ml-auto tabular-nums">{player.number}</span>
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}
