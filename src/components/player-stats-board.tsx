"use client";

import { useState, type ReactNode } from "react";
import { OverallBadge } from "@/components/senior-attributes";
import { radarMarks, radarReach } from "@/components/radar-scale";
import { useTeamRadarScope } from "@/components/team-radar-scope";
import { matchRatingColor, matchRatingText, ratingBand, ratingGroups, type SeniorRatings } from "@/data/senior-ratings";

type AttributeKey = (typeof ratingGroups)[number]["key"];

export function PlayerStatsBoard({
  ratings,
  name,
  average,
  teamAverage = null,
  children,
}: {
  ratings: SeniorRatings;
  name: string;
  average?: number | null;
  teamAverage?: SeniorRatings | null;
  children?: ReactNode;
}) {
  const { showTeamAverage } = useTeamRadarScope();
  const squadAverage = showTeamAverage ? teamAverage : null;
  const [active, setActive] = useState<AttributeKey | null>(null);
  const selected = ratingGroups.find((group) => group.key === active) ?? null;

  function toggle(key: AttributeKey) {
    setActive((current) => (current === key ? null : key));
  }

  return (
    <div className="grid lg:grid-cols-2">
      <section className="border-b border-[#2a3344] p-5 sm:p-6 lg:border-r">
        <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Attributes</h2>
        <p className="mt-1 text-xs text-[#9aa6b6]">Choose an attribute to follow it on the radar. Green is above 75, amber is around it, red is a gap.</p>
        <div className="mt-5 grid items-center gap-6 sm:grid-cols-[9.5rem_1fr]">
          <OverallBadge value={ratings.overall} name={name} />
          <ul className="grid gap-2">
            {ratingGroups.map((group) => {
              const value = ratings[group.key];
              const color = ratingBand(value);
              const on = active === group.key;
              return (
                <li key={group.key}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(group.key)}
                    className={`grid w-full grid-cols-[6.6rem_1fr_2.2rem] items-center gap-3 rounded-lg px-2 py-1.5 text-left transition ${on ? "bg-white/10" : "hover:bg-white/5"}`}
                  >
                    <span className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-[#c5d0dc]">{group.label}</span>
                    <span className="relative h-2.5 overflow-hidden rounded-sm bg-black/45 shadow-[inset_0_1px_2px_rgba(0,0,0,0.55)]">
                      <span
                        className="block h-full rounded-sm transition-[width] duration-500"
                        style={{ width: `${value}%`, background: `linear-gradient(90deg, ${color}cc, ${color})`, boxShadow: on ? `0 0 12px ${color}` : undefined }}
                      />
                      <span className="absolute inset-y-0 left-[75%] w-px bg-white/50" />
                    </span>
                    <span className="text-right text-xl font-black tabular-nums leading-none" style={{ color }}>
                      {value}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        {average != null ? (
          <div className="mt-6 flex items-end justify-between gap-4 rounded-2xl border border-[#e8b84a]/35 bg-[#e8b84a]/10 px-4 py-4">
            <div>
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Average rating</p>
              <p className="mt-1 text-xs leading-5 text-[#c5d0dc]">{formLine(average)}</p>
            </div>
            <p
              className="text-5xl font-black tabular-nums leading-none"
              style={{ color: matchRatingColor(average), textShadow: `0 0 18px ${matchRatingColor(average)}66` }}
            >
              <span className="sr-only">Average match rating </span>
              {matchRatingText(average)}
            </p>
          </div>
        ) : null}
        {selected ? (
          <p className="mt-4 text-sm font-semibold text-white">
            <span style={{ color: ratingBand(ratings[selected.key]) }}>{selected.label}</span>
            <span className="ml-2 tabular-nums">{scoreText(ratings[selected.key])}</span>
            {squadAverage ? <span className="ml-2 font-semibold text-[#e8b84a]">Team {scoreText(squadAverage[selected.key])}</span> : null}
          </p>
        ) : null}
      </section>
      <section className="border-b border-[#2a3344] p-5 sm:p-6">
        <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Radar</h2>
        <AttributeRadar ratings={ratings} name={name} teamAverage={squadAverage} active={active} onSelect={toggle} />
        {children}
      </section>
    </div>
  );
}

function scoreText(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function formLine(average: number) {
  const gap = Math.round((average - 6.5) * 10) / 10;
  if (gap >= 0.1) return `${gap.toFixed(1)} above a typical game`;
  if (gap <= -0.1) return `${Math.abs(gap).toFixed(1)} below a typical game`;
  return "In line with a typical game";
}

function AttributeRadar({
  ratings,
  name,
  teamAverage,
  active,
  onSelect,
}: {
  ratings: SeniorRatings;
  name: string;
  teamAverage: SeniorRatings | null;
  active: AttributeKey | null;
  onSelect: (key: AttributeKey) => void;
}) {
  const size = 440;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 112;
  const count = ratingGroups.length;

  function at(index: number, distance: number) {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return [cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance] as const;
  }

  const [focus, setFocus] = useState<"player" | "team" | null>(null);
  const shape = ratingGroups.map((group, index) => at(index, radius * radarReach(ratings[group.key])).join(",")).join(" ");
  const squadShape = teamAverage
    ? ratingGroups.map((group, index) => at(index, radius * radarReach(teamAverage[group.key])).join(",")).join(" ")
    : null;

  function layer(which: "player" | "team") {
    if (!squadShape || focus === null || focus === which) return 1;
    return 0.08;
  }

  return (
    <figure className="mt-3">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={squadShape ? `${name} attribute radar against the team average` : `${name} attribute radar out of 100`}
        className="mx-auto h-auto w-full max-w-sm"
      >
        {radarMarks.map((mark) => (
          <polygon
            key={mark}
            points={ratingGroups.map((_, index) => at(index, radius * radarReach(mark)).join(",")).join(" ")}
            fill="none"
            stroke={mark === 75 ? "#e8b84a55" : "#2a3344"}
            strokeWidth={mark === 75 ? 1.5 : 1}
          />
        ))}
        {radarMarks.map((mark) => {
          const [x, y] = at(0, radius * radarReach(mark));
          return (
            <text key={`ring-${mark}`} x={x + 6} y={y - 4} fill="#6d7b8a" fontSize="10" fontWeight="700">
              {mark}
            </text>
          );
        })}
        {ratingGroups.map((group, index) => {
          const [x, y] = at(index, radius);
          const on = active === group.key;
          return <line key={group.key} x1={cx} y1={cy} x2={x} y2={y} stroke={on ? ratingBand(ratings[group.key]) : "#2a3344"} strokeWidth={on ? 2 : 1} />;
        })}
        {squadShape ? (
          <g opacity={layer("team")}>
            <polygon points={squadShape} fill="#e8b84a" fillOpacity={focus === "team" ? 0.28 : 0.16} stroke="#e8b84a" strokeWidth="2.5" strokeDasharray="6 4" />
            {ratingGroups.map((group, index) => {
              const [x, y] = at(index, radius * radarReach(teamAverage ? teamAverage[group.key] : 0));
              return <circle key={`${group.key}-team`} cx={x} cy={y} r="5" fill="#e8b84a" stroke="#141218" strokeWidth="2" />;
            })}
          </g>
        ) : null}
        <g opacity={layer("player")}>
          <polygon points={shape} fill="#3ddc6a" fillOpacity={focus === "player" ? 0.4 : 0.28} stroke="#8fd14f" strokeWidth="2.5" />
          {ratingGroups.map((group, index) => {
            const value = ratings[group.key];
            const [x, y] = at(index, radius * radarReach(value));
            const on = active === group.key;
            const color = ratingBand(value);
            return <circle key={`${group.key}-dot`} cx={x} cy={y} r={on ? 9 : 6.5} fill={color} stroke="#141218" strokeWidth="2" />;
          })}
        </g>
        {ratingGroups.map((group, index) => {
          const [x, y] = at(index, radius + 28);
          const anchor = x < cx - 10 ? "end" : x > cx + 10 ? "start" : "middle";
          const on = active === null || active === group.key;
          return (
            <text
              key={group.key}
              x={x}
              y={y}
              textAnchor={anchor}
              dominantBaseline="middle"
              fill={on ? "#c5d0dc" : "#5c6770"}
              fontSize="12"
              fontWeight="700"
              className="cursor-pointer"
              onClick={() => onSelect(group.key)}
            >
              {group.short} {ratings[group.key]}
            </text>
          );
        })}
      </svg>
      <figcaption className="mt-1 flex flex-wrap justify-center gap-4 text-xs font-semibold text-[#c5d0dc]">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-full px-2 py-1 hover:bg-white/10"
          onMouseEnter={() => setFocus("player")}
          onMouseLeave={() => setFocus(null)}
          onFocus={() => setFocus("player")}
          onBlur={() => setFocus(null)}
        >
          <span className="h-2.5 w-2.5 rounded-sm bg-[#8fd14f]" />
          {name}
        </button>
        {squadShape ? (
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full px-2 py-1 text-[#e8b84a] hover:bg-white/10"
            onMouseEnter={() => setFocus("team")}
            onMouseLeave={() => setFocus(null)}
            onFocus={() => setFocus("team")}
            onBlur={() => setFocus(null)}
          >
            <span className="h-0.5 w-4 border-t-2 border-dashed border-[#e8b84a]" />
            Team average
          </button>
        ) : null}
      </figcaption>
    </figure>
  );
}
