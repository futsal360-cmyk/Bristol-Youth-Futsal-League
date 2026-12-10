import {
  goalsPerGame,
  winRate,
  type FormResult,
  type PlayerProfile,
} from "@/data/players";
import { levelProgress, playerXp, xpRates } from "@/data/player-xp";
import { HighlightReel } from "@/components/highlight-reel";
import { PlayerCard } from "@/components/player-card";
import type { HighlightClip } from "@/data/veo-highlights";

function formLabel(result: FormResult) {
  if (result === "W") return "Win";
  if (result === "D") return "Draw";
  return "Loss";
}

function StatBar({
  label,
  value,
  max,
  detail,
}: {
  label: string;
  value: number;
  max: number;
  detail: string;
}) {
  const width = Math.max(6, Math.min(100, (value / max) * 100));

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold text-brand">{label}</p>
        <p className="text-sm font-semibold tabular-nums text-foreground">{detail}</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand/10">
        <div className="h-full rounded-full bg-accent" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

export function PlayerProfilePanel({
  player,
  registered = false,
  clips = [],
}: {
  player: PlayerProfile;
  registered?: boolean;
  clips?: HighlightClip[];
}) {
  const progress = levelProgress(playerXp(player));

  return (
    <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="min-w-0">
        <PlayerCard player={player} featured />
      </div>
      <div className="card min-w-0 p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-deep">
          {registered ? "Season record" : "Sample season graphic"}
        </p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-brand">{player.name}</h3>
        <div className="mt-6 rounded-2xl bg-soft px-4 py-4">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-semibold text-brand">
              Level {progress.level} · {progress.name}
            </p>
            <p className="text-sm font-semibold tabular-nums text-foreground">{progress.xp} XP</p>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand/10">
            <div className="h-full rounded-full bg-accent" style={{ width: `${Math.round(progress.fraction * 100)}%` }} />
          </div>
          <p className="mt-2 text-sm leading-6 text-muted">
            {progress.next
              ? `${progress.remaining} XP to ${progress.next.name}`
              : "Top level"}
          </p>
          <p className="mt-1 text-xs leading-5 text-muted">
            Appearance {xpRates.appearance} · Goal {xpRates.goal} · MVP {xpRates.mvp} · Win {xpRates.win}
            {player.position === "Goalkeeper" ? ` · Clean sheet ${xpRates.cleanSheet}` : ""}
          </p>
        </div>
        <div className="mt-6">
          <div className="space-y-4">
            <StatBar label="Games played" value={player.games} max={10} detail={String(player.games)} />
            <StatBar label="Goals scored" value={player.goals} max={10} detail={String(player.goals)} />
            <StatBar label="Wins" value={player.wins} max={player.games || 1} detail={`${player.wins} of ${player.games}`} />
            <StatBar label="MVP awards" value={player.mvp} max={5} detail={String(player.mvp)} />
            <StatBar label="Assists" value={player.assists} max={8} detail={String(player.assists)} />
            {player.position === "Goalkeeper" ? (
              <StatBar
                label="Clean sheets"
                value={player.cleanSheets}
                max={player.games || 1}
                detail={String(player.cleanSheets)}
              />
            ) : null}
          </div>
        </div>
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="min-w-0 rounded-2xl bg-soft px-3 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Goals / game</dt>
            <dd className="mt-1 text-lg font-semibold text-brand">{goalsPerGame(player)}</dd>
          </div>
          <div className="min-w-0 rounded-2xl bg-soft px-3 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Win rate</dt>
            <dd className="mt-1 text-lg font-semibold text-brand">{winRate(player)}</dd>
          </div>
          <div className="min-w-0 rounded-2xl bg-soft px-3 py-3">
            <dt className="break-words text-xs font-semibold uppercase tracking-wide text-muted">Goal contributions</dt>
            <dd className="mt-1 text-lg font-semibold text-brand">{player.goals + player.assists}</dd>
          </div>
        </dl>
        <div className="mt-6">
          <p className="text-sm font-semibold text-brand">Recent form</p>
          {player.form.length === 0 ? (
            <p className="mt-3 text-sm leading-6 text-muted">No matches played yet.</p>
          ) : (
            <ol className="mt-3 flex gap-2">
              {player.form.map((result, index) => (
                <li key={`${player.id}-${index}`}>
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
                      result === "W"
                        ? "bg-accent text-[#1a1a1a]"
                        : result === "D"
                          ? "bg-brand/10 text-brand"
                          : "bg-brand text-white"
                    }`}
                  >
                    <span className="sr-only">{formLabel(result)}</span>
                    <span aria-hidden="true">{result}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
        <HighlightReel clips={clips.map((clip) => ({ ...clip, label: clip.kind }))} tone="light" />
      </div>
    </div>
  );
}
