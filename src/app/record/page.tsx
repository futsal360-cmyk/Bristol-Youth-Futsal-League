import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { LeaguePage } from "@/components/page-band";
import { saveMatchSquad } from "@/app/record/actions";
import type { PlayerProfile } from "@/data/players";
import { loadRecordedResults, namedPlayerIds, playersOnTeam, type SheetResult } from "@/data/result-sheet";
import { listPublicPlayers } from "@/lib/registrations";

export const metadata: Metadata = {
  title: "Who played",
};

export default function RecordPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string | string[] }>;
}) {
  return (
    <LeaguePage width="max-w-3xl">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Match form</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Who played</h1>
      <p className="mt-5 text-lg leading-8 text-white/70">
        Enter the score on the match form, then tick the players who were on the court. Scorers and the MVP are already counted on their profiles.
      </p>
      <Suspense fallback={<PageSkeleton label="Loading matches…" />}>
        <SquadPicker searchParams={searchParams} />
      </Suspense>
    </LeaguePage>
  );
}

async function SquadPicker({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string | string[] }>;
}) {
  const saved = (await searchParams).saved;
  const savedFlag = Array.isArray(saved) ? saved[0] : saved;
  const directory = await listPublicPlayers();
  const players = directory.source === "registered" ? directory.players : [];
  const results = await loadRecordedResults();

  return (
    <div className="mt-8 grid gap-6">
      {savedFlag === "1" ? (
        <p className="rounded-2xl bg-[#e89020] px-4 py-3 text-sm font-semibold text-[#1a1204]">
          Saved. Refresh the player profile and the games played number includes this match.
        </p>
      ) : null}
      {savedFlag === "0" ? (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          That squad could not be saved. Try again in a moment.
        </p>
      ) : null}
      {directory.source !== "registered" ? (
        <p className="text-base leading-7 text-white/70">Registered players could not be loaded. Refresh the page to try again.</p>
      ) : results.length === 0 ? (
        <p className="text-base leading-7 text-white/70">No match has been entered on the form yet.</p>
      ) : (
        results.map((result) => <MatchSquad key={result.key} result={result} players={players} />)
      )}
    </div>
  );
}

function MatchSquad({ result, players }: { result: SheetResult; players: PlayerProfile[] }) {
  const home = playersOnTeam(players, result.home);
  const away = playersOnTeam(players, result.away);
  const homeTicked = new Set(
    result.lineup?.home ?? namedPlayerIds(players, result.home, [...result.homeSquad, ...result.homeScorers.map((scorer) => scorer.name), result.mvp]),
  );
  const awayTicked = new Set(
    result.lineup?.away ?? namedPlayerIds(players, result.away, [...result.awaySquad, ...result.awayScorers.map((scorer) => scorer.name), result.mvp]),
  );

  return (
    <form action={saveMatchSquad} className="rounded-[1.5rem] bg-[#171717] p-5 text-white shadow-lg shadow-black/15">
      <input type="hidden" name="key" value={result.key} />
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#f0b45a]">{result.displayDate}</p>
      <h2 className="mt-2 text-xl font-semibold">
        {result.home} {result.homeScore}–{result.awayScore} {result.away}
      </h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Squad name="home" team={result.home} players={home} ticked={homeTicked} />
        <Squad name="away" team={result.away} players={away} ticked={awayTicked} />
      </div>
      <button
        type="submit"
        className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#e89020] px-5 text-base font-semibold text-[#1a1204]"
      >
        Save who played
      </button>
    </form>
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
