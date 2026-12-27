import { ratingBand } from "@/data/senior-ratings";
import type { OverviewAttributeDetail } from "@/data/overview-attribute-detail";

function formatScore(value: number) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function AttributePackingDrop({
  detail,
  label,
  score,
  teamScore,
}: {
  detail: OverviewAttributeDetail | null;
  label: string;
  score: number;
  teamScore: number | null;
}) {
  return (
    <div className="player-radar-drop" data-radar-keep="" data-attr-keep="" role="region" aria-label={`${label} packing details`}>
      <div className="player-radar-drop-head">
        <p>{label}</p>
        <strong style={{ color: ratingBand(score) }}>{formatScore(score)}</strong>
        {teamScore != null ? <span>Team {formatScore(teamScore)}</span> : null}
      </div>
      {detail ? (
        <dl>
          {detail.rows.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="player-radar-drop-empty">Packing counts appear once this team’s games are recorded.</p>
      )}
      <p className="player-radar-drop-note">{detail?.note ?? "This score compares the player with teammates who have enough games for this team."}</p>
    </div>
  );
}
