import { confirmMatchResult, saveMatchSquad } from "@/app/record/actions";
import type { PlayerProfile } from "@/data/players";

export type GameScore = { home: string; away: string; homeScorers: string; awayScorers: string; mvp: string };

export function MatchSquadForm({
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
  locked = false,
  lockedNote,
  showVeo = false,
  canConfirm = false,
  pending = false,
  returnTo,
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
  locked?: boolean;
  lockedNote?: string;
  showVeo?: boolean;
  canConfirm?: boolean;
  pending?: boolean;
  returnTo: string;
}) {
  const names = [...homePlayers, ...awayPlayers];
  return (
    <div className="grid gap-4">
      <form action={saveMatchSquad} className="rounded-[1.5rem] bg-[#171717] p-5 text-white shadow-lg shadow-black/15">
        <input type="hidden" name="key" value={matchKey} />
        <input type="hidden" name="returnTo" value={returnTo} />
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#f0b45a]">{when}</p>
        <h2 className="mt-2 text-xl font-semibold">{title}</h2>
        {pending ? (
          <p className="mt-3 text-sm leading-6 text-[#ffe08a]">This result is waiting for the league to confirm it. It is not on the public tables yet.</p>
        ) : null}
        {locked ? (
          <p className="mt-3 text-sm leading-6 text-white/70">
            {lockedNote ?? "The league has confirmed this result. Ask the league if it needs changing."}
          </p>
        ) : null}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <ScoreField label={`${home} score`} name="homeScore" value={score.home} locked={locked} />
          <ScoreField label={`${away} score`} name="awayScore" value={score.away} locked={locked} />
          <ScoreField label={`${home} scorers`} name="homeScorers" value={score.homeScorers} placeholder="Ayda 2, Sam 1" locked={locked} />
          <ScoreField label={`${away} scorers`} name="awayScorers" value={score.awayScorers} placeholder="Ayda 2, Sam 1" locked={locked} />
        </div>
        {showVeo ? (
          <>
            <label className="mt-4 block text-sm font-semibold text-white/80">
              Veo link
              <input
                name="veo"
                type="url"
                defaultValue={veo}
                placeholder="https://app.veo.co/matches/…"
                className={fieldClass}
                disabled={locked}
              />
            </label>
            <p className="mt-2 text-sm leading-6 text-white/55">
              Goal and save clips on that recording are added when the clip is named after a registered player.
            </p>
          </>
        ) : null}
        <label className="mt-4 block text-sm font-semibold text-white/80">
          MVP
          <input name="mvp" list="mvp-names" defaultValue={score.mvp} className={fieldClass} disabled={locked} />
        </label>
        <datalist id="mvp-names">
          {names.map((player) => (
            <option key={player.id} value={player.name} />
          ))}
        </datalist>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Squad name="home" team={home} players={homePlayers} ticked={homeTicked} locked={locked} />
          <Squad name="away" team={away} players={awayPlayers} ticked={awayTicked} locked={locked} />
        </div>
        {locked ? null : (
          <button
            type="submit"
            className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#e89020] px-5 text-base font-semibold text-[#1a1204]"
          >
            {canConfirm ? "Save and confirm" : "Send result to the league"}
          </button>
        )}
      </form>
      {canConfirm && pending ? (
        <form action={confirmMatchResult}>
          <input type="hidden" name="key" value={matchKey} />
          <input type="hidden" name="returnTo" value={returnTo} />
          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-white px-5 text-base font-semibold text-[#1a1204]"
          >
            Confirm result
          </button>
        </form>
      ) : null}
    </div>
  );
}

const fieldClass = "mt-2 h-12 w-full rounded-xl border border-white/20 bg-white/5 px-4 text-base text-white outline-none disabled:opacity-70";

function ScoreField({
  label,
  name,
  value,
  placeholder,
  locked,
}: {
  label: string;
  name: string;
  value: string;
  placeholder?: string;
  locked: boolean;
}) {
  return (
    <label className="block text-sm font-semibold text-white/80">
      {label}
      <input
        name={name}
        defaultValue={value}
        placeholder={placeholder}
        inputMode={name.endsWith("Score") ? "numeric" : "text"}
        className={fieldClass}
        disabled={locked}
      />
    </label>
  );
}

function Squad({
  name,
  team,
  players,
  ticked,
  locked,
}: {
  name: string;
  team: string;
  players: PlayerProfile[];
  ticked: Set<string>;
  locked: boolean;
}) {
  return (
    <fieldset disabled={locked}>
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
