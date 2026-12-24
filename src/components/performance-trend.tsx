"use client";

import { useId, useState } from "react";
import type { MatchResult } from "@/data/senior-profiles";

type Point = {
  opponent: string;
  rating?: number;
  teamRating?: number;
  result?: MatchResult;
  score?: string;
};

const width = 640;
const height = 260;
const left = 40;
const right = 20;
const top = 22;
const bottom = 28;
const plotWidth = width - left - right;
const plotHeight = height - top - bottom;
const low = 4;
const high = 10;

function resultColor(result: MatchResult | undefined, dark: boolean) {
  if (result === "W") return dark ? "#3ddc6a" : "#067642";
  if (result === "D") return dark ? "#e6c15a" : "#a16207";
  if (result === "L") return dark ? "#ff7a72" : "#b91c1c";
  return dark ? "#9aa6b6" : "#5c6770";
}

function yFor(rating: number) {
  return top + ((high - rating) / (high - low)) * plotHeight;
}

export function PerformanceTrend({
  matches,
  average,
  tone = "dark",
  className = "mt-8",
}: {
  matches: Point[];
  average?: number | null;
  tone?: "dark" | "light";
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const [hover, setHover] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [showTeam, setShowTeam] = useState(true);
  const active = hover ?? pinned;
  const points = [...matches].reverse().flatMap((match) => (match.rating == null ? [] : [{ ...match, rating: match.rating }]));
  if (points.length === 0) return null;
  const dark = tone === "dark";
  const lineColor = dark ? "#d8ff8a" : "#067642";
  const grid = dark ? "rgba(255,255,255,0.1)" : "rgba(11,16,22,0.1)";
  const label = dark ? "#8ea0b5" : "#5c6770";
  const xFor = (index: number) => (points.length === 1 ? left + plotWidth / 2 : left + (index / (points.length - 1)) * plotWidth);
  const line = points.map((point, index) => `${xFor(index)},${yFor(point.rating)}`).join(" ");
  const area = [`${xFor(0)},${yFor(low)}`, ...points.map((point, index) => `${xFor(index)},${yFor(point.rating)}`), `${xFor(points.length - 1)},${yFor(low)}`].join(" ");
  const teamColor = dark ? "#7eb6ff" : "#1d4f91";
  const teamSegments: string[][] = [];
  let teamSegment: string[] = [];
  points.forEach((point, index) => {
    if (point.teamRating == null) {
      if (teamSegment.length > 0) teamSegments.push(teamSegment);
      teamSegment = [];
      return;
    }
    teamSegment.push(`${xFor(index)},${yFor(point.teamRating)}`);
  });
  if (teamSegment.length > 0) teamSegments.push(teamSegment);
  const hasTeam = points.some((point) => point.teamRating != null);
  const hovered = active == null ? null : points[active];

  return (
    <div className={className}>
      <div
        className={
          dark
            ? "player-trend-card overflow-visible rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] px-4 pb-4 pt-4"
            : "overflow-visible rounded-3xl border border-black/10 bg-[linear-gradient(180deg,#f4faf6_0%,#ffffff_72%)] px-4 pb-4 pt-4"
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className={`text-xs font-bold uppercase tracking-[0.18em] ${dark ? "text-[#e8b84a]" : "text-brand"}`}>Performance trend</h3>
            <p className={`mt-1 text-xs leading-5 ${dark ? "text-[#9aa6b6]" : "text-muted"}`}>
              Each point is that game’s rating. The oldest game is on the left.
              {showTeam && hasTeam ? " The blue line is the team average in that game." : ""}
            </p>
          </div>
          {hasTeam ? (
            <button
              type="button"
              aria-pressed={showTeam}
              onClick={() => setShowTeam((current) => !current)}
              className={`inline-flex h-9 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition ${
                showTeam
                  ? dark
                    ? "border-[#7eb6ff]/40 bg-[#7eb6ff]/15 text-[#d6e8ff]"
                    : "border-[#1d4f91]/30 bg-[#e8f1fb] text-[#1d4f91]"
                  : dark
                    ? "border-white/10 bg-white/5 text-[#d5deea] hover:border-white/25"
                    : "border-black/10 bg-white text-brand hover:border-black/25"
              }`}
            >
              <span className="inline-block h-0.5 w-4 rounded-full" style={{ background: teamColor }} />
              Team average
            </button>
          ) : null}
        </div>
        <div className="relative mt-3">
          <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Performance trend of match ratings">
            <defs>
              <linearGradient id={`${uid}-area`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={lineColor} stopOpacity={dark ? 0.38 : 0.22} />
                <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
              </linearGradient>
              <filter id={`${uid}-glow`} x="-20%" y="-40%" width="140%" height="180%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {[4, 6, 8, 10].map((mark) => (
              <g key={mark}>
                <line x1={left} x2={width - right} y1={yFor(mark)} y2={yFor(mark)} stroke={grid} />
                <text x={left - 10} y={yFor(mark) + 4} textAnchor="end" fill={label} fontSize="11" fontWeight="700">
                  {mark}
                </text>
              </g>
            ))}
            {average != null ? (
              <g>
                <line x1={left} x2={width - right} y1={yFor(average)} y2={yFor(average)} stroke="#e8b84a" strokeOpacity="0.9" strokeDasharray="2 6" />
                <text x={width - right} y={yFor(average) - 6} textAnchor="end" fill="#e8b84a" fontSize="10" fontWeight="700">
                  Avg {average.toFixed(1)}
                </text>
              </g>
            ) : null}
            {points.length > 1 ? <polygon points={area} fill={`url(#${uid}-area)`} /> : null}
            {showTeam
              ? teamSegments.map((segment, index) =>
                  segment.length > 1 ? (
                    <polyline
                      key={`team-line-${index}`}
                      points={segment.join(" ")}
                      fill="none"
                      stroke={teamColor}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="5 5"
                      opacity="0.95"
                    />
                  ) : null,
                )
              : null}
            {showTeam
              ? points.map((point, index) =>
                  point.teamRating == null ? null : (
                    <circle key={`team-${point.opponent}-${index}`} cx={xFor(index)} cy={yFor(point.teamRating)} r="3" fill={teamColor} stroke={dark ? "#081018" : "#ffffff"} strokeWidth="1.5" />
                  ),
                )
              : null}
            {points.length > 1 ? (
              <polyline points={line} fill="none" stroke={lineColor} strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" filter={`url(#${uid}-glow)`} />
            ) : null}
            {points.map((point, index) => {
              const x = xFor(index);
              const y = yFor(point.rating);
              const on = active === index;
              const color = resultColor(point.result, dark);
              return (
                <g key={`${point.opponent}-${index}`}>
                  <circle cx={x} cy={y} r={on ? 14 : 9} fill={color} opacity={on ? 0.35 : 0.2} />
                  <circle cx={x} cy={y} r={on ? 6 : 4.5} fill={color} stroke={dark ? "#081018" : "#ffffff"} strokeWidth="2" />
                  <circle
                    cx={x}
                    cy={y}
                    r="16"
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHover(index)}
                    onMouseLeave={() => setHover((current) => (current === index ? null : current))}
                    onClick={() => setPinned((current) => (current === index ? null : index))}
                    onFocus={() => setHover(index)}
                    onBlur={() => setHover((current) => (current === index ? null : current))}
                    tabIndex={0}
                    role="img"
                    aria-label={`Vs ${point.opponent}${point.score ? `, ${point.score}` : ""}${point.result ? `, ${point.result}` : ""}, rating ${point.rating.toFixed(1)}${showTeam && point.teamRating != null ? `, team average ${point.teamRating.toFixed(1)}` : ""}`}
                  >
                    <title>{point.opponent}</title>
                  </circle>
                </g>
              );
            })}
          </svg>
          {hovered ? (
            <p
              role="tooltip"
              className={`pointer-events-none absolute z-10 w-max max-w-[16rem] -translate-x-1/2 -translate-y-full rounded-2xl border px-3 py-2 text-left text-xs font-semibold leading-5 shadow-lg ${dark ? "border-white/15 bg-[#0c1118] text-white" : "border-black/10 bg-white text-brand"}`}
              style={{
                left: `${(xFor(active ?? 0) / width) * 100}%`,
                top: `${(yFor(hovered.rating) / height) * 100}%`,
                marginTop: "-12px",
              }}
            >
              <span className="block">Vs {hovered.opponent}</span>
              {hovered.score ? <span className="block text-sm font-black tracking-tight">{hovered.score}</span> : null}
              {hovered.result ? (
                <span className="block" style={{ color: resultColor(hovered.result, dark) }}>
                  {hovered.result}
                </span>
              ) : null}
              <span className="block">
                Rating <span style={{ color: resultColor(hovered.result, dark) }}>{hovered.rating.toFixed(1)}</span>
              </span>
              {showTeam && hovered.teamRating != null ? (
                <span className="block" style={{ color: teamColor }}>
                  Team average {hovered.teamRating.toFixed(1)}
                </span>
              ) : null}
            </p>
          ) : null}
        </div>
        <ul className="player-trend-legend mt-3 flex flex-wrap gap-2 text-xs font-semibold">
          {(
            [
              ["W", "Win"],
              ["D", "Draw"],
              ["L", "Loss"],
            ] as const
          ).map(([result, name]) => (
            <li
              key={result}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 ${dark ? "border-white/10 bg-white/5 text-[#d5deea]" : "border-black/10 bg-white text-brand"}`}
            >
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: resultColor(result, dark) }} />
              {name}
            </li>
          ))}
          {average != null ? (
            <li className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 ${dark ? "border-[#e8b84a]/30 bg-[#e8b84a]/10 text-[#e8b84a]" : "border-[#e8b84a] bg-[#fff8e8] text-[#a16207]"}`}>
              <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-[#e8b84a]" />
              Average
            </li>
          ) : null}
          {showTeam && hasTeam ? (
            <li className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 ${dark ? "border-[#7eb6ff]/30 bg-[#7eb6ff]/10 text-[#d6e8ff]" : "border-[#1d4f91]/25 bg-[#e8f1fb] text-[#1d4f91]"}`}>
              <span className="inline-block h-0.5 w-4 border-t-2 border-dashed" style={{ borderColor: teamColor }} />
              Team average
            </li>
          ) : null}
        </ul>
      </div>
    </div>
  );
}
