"use client";

import { useState } from "react";
import type { MatchResult } from "@/data/senior-profiles";

type Point = {
  opponent: string;
  rating?: number;
  result?: MatchResult;
};

const width = 640;
const height = 240;
const left = 36;
const right = 16;
const top = 18;
const bottom = 28;
const plotWidth = width - left - right;
const plotHeight = height - top - bottom;
const low = 4;
const high = 10;

function resultColor(result: MatchResult | undefined, dark: boolean) {
  if (result === "W") return dark ? "#3ddc6a" : "#067642";
  if (result === "D") return dark ? "#e6c15a" : "#a16207";
  if (result === "L") return dark ? "#e05a4f" : "#b91c1c";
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
  const [hover, setHover] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const active = hover ?? pinned;
  const points = [...matches].reverse().flatMap((match) => (match.rating == null ? [] : [{ ...match, rating: match.rating }]));
  if (points.length === 0) return null;
  const dark = tone === "dark";
  const ink = dark ? "rgba(255,255,255,0.55)" : "rgba(11,16,22,0.55)";
  const grid = dark ? "rgba(255,255,255,0.12)" : "rgba(11,16,22,0.12)";
  const label = dark ? "#9aa6b6" : "#5c6770";
  const xFor = (index: number) => (points.length === 1 ? left + plotWidth / 2 : left + (index / (points.length - 1)) * plotWidth);
  const line = points.map((point, index) => `${xFor(index)},${yFor(point.rating)}`).join(" ");
  const hovered = active == null ? null : points[active];

  return (
    <div className={className}>
      <h3 className={`text-xs font-bold uppercase tracking-[0.18em] ${dark ? "text-[#e8b84a]" : "text-brand"}`}>Performance trend</h3>
      <p className={`mt-1 text-xs leading-5 ${dark ? "text-[#9aa6b6]" : "text-muted"}`}>
        Each point is that game’s rating. The oldest game is on the left.
      </p>
      <div className="relative mt-4">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Performance trend of match ratings">
          {[4, 6, 8, 10].map((mark) => (
            <g key={mark}>
              <line x1={left} x2={width - right} y1={yFor(mark)} y2={yFor(mark)} stroke={grid} />
              <text x={left - 8} y={yFor(mark) + 4} textAnchor="end" fill={label} fontSize="11">
                {mark}
              </text>
            </g>
          ))}
          {average != null ? (
            <line x1={left} x2={width - right} y1={yFor(average)} y2={yFor(average)} stroke="#e8b84a" strokeDasharray="5 5" />
          ) : null}
          {points.length > 1 ? <polyline points={line} fill="none" stroke={ink} strokeWidth="2.5" /> : null}
          {points.map((point, index) => {
            const x = xFor(index);
            const y = yFor(point.rating);
            return (
              <g key={`${point.opponent}-${index}`}>
                <circle
                  cx={x}
                  cy={y}
                  r={active === index ? 8 : 6}
                  fill={resultColor(point.result, dark)}
                  stroke={dark ? "#141218" : "#ffffff"}
                  strokeWidth="2"
                />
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
                  aria-label={point.opponent}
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
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-full bg-[#141218] px-3 py-1.5 text-xs font-semibold text-white shadow-lg"
            style={{
              left: `${(xFor(active ?? 0) / width) * 100}%`,
              top: `${(yFor(hovered.rating) / height) * 100}%`,
              marginTop: "-12px",
            }}
          >
            {hovered.opponent} · {hovered.rating.toFixed(1)}
          </p>
        ) : null}
      </div>
      <ul className={`mt-2 flex flex-wrap gap-4 text-xs font-semibold ${dark ? "text-[#9aa6b6]" : "text-muted"}`}>
        {(
          [
            ["W", "Win"],
            ["D", "Draw"],
            ["L", "Loss"],
          ] as const
        ).map(([result, name]) => (
          <li key={result} className="inline-flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: resultColor(result, dark) }} />
            {name}
          </li>
        ))}
        {average != null ? (
          <li className="inline-flex items-center gap-2">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-[#e8b84a]" />
            Average
          </li>
        ) : null}
      </ul>
    </div>
  );
}
