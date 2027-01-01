import {
  goalsPerGame,
  winRate,
  type FormResult,
  type PlayerProfile,
} from "@/data/players";
import { levelProgress, playerXp, xpRates } from "@/data/player-xp";
import { CardChangeReveal } from "@/components/card-change-reveal";
import { HighlightReel } from "@/components/highlight-reel";
import { PlayerCard } from "@/components/player-card";
import { UnlockedCards } from "@/components/unlocked-cards";
import type { HighlightClip } from "@/data/veo-highlights";
import type { SavedCard } from "@/lib/card-design";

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
    <div className="player-stat">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold text-white/90">{label}</p>
        <p className="text-sm font-semibold tabular-nums text-[#f3d48a]">{detail}</p>
      </div>
      <div className="player-meter mt-2">
        <div className="player-meter-fill" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

export function PlayerProfilePanel({
  player,
  registered = false,
  clips = [],
  revealChange = false,
  savedCards = [],
}: {
  player: PlayerProfile;
  registered?: boolean;
  clips?: HighlightClip[];
  revealChange?: boolean;
  savedCards?: SavedCard[];
}) {
  const progress = levelProgress(playerXp(player));

  return (
    <div className="player-profile-board grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-6">
      <div className="player-profile-card min-w-0">
        {revealChange ? <CardChangeReveal player={player} /> : <PlayerCard player={player} featured />}
        {savedCards.length > 0 ? <UnlockedCards player={player} cards={savedCards} /> : null}
      </div>
      <div className="player-record min-w-0">
        <div className="player-record-head">
          <p className="player-record-kicker">{registered ? "Season record" : "Sample season graphic"}</p>
          <h3 className="player-record-name">{player.name}</h3>
          <p className="player-record-meta">
            {player.team} · {player.position} · #{player.number}
          </p>
        </div>
        <div className="player-level">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-semibold text-white">
              Level {progress.level} · {progress.name}
            </p>
            <p className="text-sm font-semibold tabular-nums text-[#f3d48a]">{progress.xp} XP</p>
          </div>
          <div className="player-meter mt-2">
            <div className="player-meter-fill" style={{ width: `${Math.round(progress.fraction * 100)}%` }} />
          </div>
          <p className="mt-2 text-sm leading-5 text-white/70">
            {progress.next ? `${progress.remaining} XP to ${progress.next.name}` : "Top level"}
          </p>
          <p className="mt-1 text-xs leading-5 text-white/50">
            Appearance {xpRates.appearance} · Goal {xpRates.goal} · MVP {xpRates.mvp} · Win {xpRates.win}
            {` · Player of the Week ${xpRates.playerOfTheWeek} · Player of the Month ${xpRates.playerOfTheMonth}`}
            {player.position === "Goalkeeper" ? ` · Clean sheet ${xpRates.cleanSheet}` : ""}
          </p>
        </div>
        <div className="player-stat-list">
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
        <dl className="player-chip-grid">
          <div className="player-chip">
            <dt>Goals / game</dt>
            <dd>{goalsPerGame(player)}</dd>
          </div>
          <div className="player-chip">
            <dt>Win rate</dt>
            <dd>{winRate(player)}</dd>
          </div>
          <div className="player-chip">
            <dt>Contributions</dt>
            <dd>{player.goals + player.assists}</dd>
          </div>
        </dl>
        <div className="player-form">
          <p className="text-sm font-semibold text-white">Recent form</p>
          {player.form.length === 0 ? (
            <p className="mt-2 text-sm leading-6 text-white/60">No matches played yet.</p>
          ) : (
            <ol className="mt-3 flex flex-wrap gap-2">
              {player.form.map((result, index) => (
                <li key={`${player.id}-${index}`}>
                  <span className={`player-form-mark is-${result.toLowerCase()}`}>
                    <span className="sr-only">{formLabel(result)}</span>
                    <span aria-hidden="true">{result}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
        <HighlightReel clips={clips.map((clip) => ({ ...clip, label: clip.kind }))} tone="dark" />
      </div>
    </div>
  );
}
