import {
  goalsPerGame,
  winRate,
  type FormResult,
  type FutsalPosition,
  type PlayerProfile,
} from "@/data/players";
import { PlayerCard } from "@/components/player-card";

const positionNotes: Record<FutsalPosition, string> = {
  Goalkeeper: "Last line, and the player who starts the attack.",
  Fixo: "The defender who holds the middle of the court.",
  Ala: "A wide player who attacks and tracks back.",
  Pivot: "The target player closest to the opposition goal.",
};

const positionMark: Record<FutsalPosition, { x: number; y: number }> = {
  Goalkeeper: { x: 78, y: 90 },
  Fixo: { x: 150, y: 90 },
  Ala: { x: 230, y: 48 },
  Pivot: { x: 300, y: 90 },
};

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

function PositionMap({ position }: { position: FutsalPosition }) {
  const mark = positionMark[position];

  return (
    <svg viewBox="0 0 360 180" role="img" aria-label={`${position} shown on a futsal court`} className="h-auto w-full">
      <rect width="360" height="180" rx="18" fill="#0b1016" />
      <rect x="16" y="16" width="328" height="148" rx="6" fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="2" />
      <line x1="180" y1="16" x2="180" y2="164" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="2" />
      <circle cx="180" cy="90" r="22" fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="2" />
      <circle cx={mark.x} cy={mark.y} r="9" fill="#e89020" />
      <circle cx={mark.x} cy={mark.y} r="14" fill="none" stroke="#e89020" strokeOpacity="0.7" />
    </svg>
  );
}

export function PlayerProfilePanel({
  player,
  registered = false,
}: {
  player: PlayerProfile;
  registered?: boolean;
}) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <PlayerCard player={player} featured />
      <div className="card p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-deep">
          {registered ? "Season record" : "Sample season graphic"}
        </p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-brand">{player.name}</h3>
        <p className="mt-3 text-base leading-7 text-muted">
          {player.position}. {positionNotes[player.position]}
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-[1fr_180px] sm:items-center">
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
          <PositionMap position={player.position} />
        </div>
        <dl className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-soft px-3 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Goals / game</dt>
            <dd className="mt-1 text-lg font-semibold text-brand">{goalsPerGame(player)}</dd>
          </div>
          <div className="rounded-2xl bg-soft px-3 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Win rate</dt>
            <dd className="mt-1 text-lg font-semibold text-brand">{winRate(player)}</dd>
          </div>
          <div className="rounded-2xl bg-soft px-3 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Goal contributions</dt>
            <dd className="mt-1 text-lg font-semibold text-brand">{player.goals + player.assists}</dd>
          </div>
        </dl>
        {registered ? (
          <p className="mt-6 text-sm leading-6 text-muted">
            Scorers and the MVP are counted from the match form.{" "}
            <a href="/record" className="font-semibold text-accent-deep">
              Tick who else played
            </a>{" "}
            to add the rest of the court.
          </p>
        ) : null}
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
      </div>
    </div>
  );
}
