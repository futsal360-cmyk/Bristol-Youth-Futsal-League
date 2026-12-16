"use client";

import { useId, useState, type ReactNode } from "react";
import { OverallBadge } from "@/components/senior-attributes";
import { radarMarks, radarReach } from "@/components/radar-scale";
import { useTeamRadarScope } from "@/components/team-radar-scope";
import { matchRatingColor, matchRatingText, ratingBand, ratingGroups, type SeniorRatings } from "@/data/senior-ratings";

type AttributeKey = (typeof ratingGroups)[number]["key"];

function shownScore(ratings: SeniorRatings, key: AttributeKey) {
  return ratings[key] ?? 0;
}

export function PlayerStatsBoard({
  ratings,
  name,
  average,
  teamAverage = null,
  averageLabel = "Team average",
  children,
  afterAverage,
}: {
  ratings: SeniorRatings;
  name: string;
  average?: number | null;
  teamAverage?: SeniorRatings | null;
  averageLabel?: string;
  children?: ReactNode;
  afterAverage?: ReactNode;
}) {
  const { showTeamAverage } = useTeamRadarScope();
  const squadAverage = showTeamAverage ? teamAverage : null;
  const [active, setActive] = useState<AttributeKey | null>(null);
  const groups = ratingGroups.filter((group) => ratings[group.key] != null);

  return (
    <div className="grid lg:grid-cols-2">
      <section className="border-b border-white/10 p-5 sm:p-6 lg:border-r">
        <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Attributes</h2>
        <p className="mt-1 text-xs text-[#9aa6b6]">Green is above 75, amber is around it, red is a gap.</p>
        <div className="mt-5 grid items-center gap-6 sm:grid-cols-[9.5rem_1fr]">
          <OverallBadge value={ratings.overall} name={name} />
          <ul className="grid gap-2">
            {groups.map((group) => {
              const value = shownScore(ratings, group.key);
              const color = ratingBand(value);
              const on = active === group.key;
              return (
                <li
                  key={group.key}
                  className={`relative grid grid-cols-[9rem_1fr_2.2rem] items-center gap-3 rounded-lg px-2 py-1.5 hover:z-30 focus-within:z-30 ${on ? "bg-white/10" : ""}`}
                  onMouseEnter={() => setActive(group.key)}
                  onMouseLeave={() => setActive((current) => (current === group.key ? null : current))}
                >
                  <AttributeLabel
                    label={group.label}
                    note={attributeNotes[group.key]}
                    place={group.key === "defence" || group.key === "ballWinning" || group.key === "decisionMaking" ? "above" : "below"}
                    onFocus={() => setActive(group.key)}
                    onBlur={() => setActive((current) => (current === group.key ? null : current))}
                  />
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
        {afterAverage}
      </section>
      <section className="border-b border-white/10 p-5 sm:p-6">
        <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Radar</h2>
        <AttributeRadar ratings={ratings} groups={groups} name={name} teamAverage={squadAverage} averageLabel={averageLabel} active={active} onHover={setActive} />
        {children}
      </section>
    </div>
  );
}

const scoreScale = "75 is the average of teammates with at least two games for this team. Each point above or below that average moves the score by 1.5.";

const attributeNotes: Record<AttributeKey, string> = {
  passing: `Positive passes minus negative passes, per 20 minutes, from this team’s games only. ${scoreScale}`,
  dribbling: `Positive dribbles minus negative dribbles, per 20 minutes, from this team’s games only. ${scoreScale}`,
  shooting: `Shots per 20 minutes, from this team’s games only. ${scoreScale} The score then moves by half a point for each goal above or below the team average.`,
  movement: `Positive receives per 20 minutes, from this team’s games only. ${scoreScale}`,
  ballWinning: `Ball wins per 20 minutes, from this team’s games only. ${scoreScale}`,
  defence: `Negative tackles per 20 minutes, from this team’s games only. Fewer is better. 75 is the average of teammates with at least two games for this team. Each tackle under that average adds 1.5, and each one over it takes 1.5 away.`,
  decisionMaking: `Negative passes, negative dribbles, following runners and negative tackles, added together from every game for this team, per 20 minutes. Fewer is better. 75 is the average of teammates with at least two games for this team. Each one under that average adds 1.5, and each one over it takes 1.5 away.`,
};

function AttributeLabel({
  label,
  note,
  place,
  onFocus,
  onBlur,
}: {
  label: string;
  note: string;
  place: "above" | "below";
  onFocus: () => void;
  onBlur: () => void;
}) {
  const id = `${label.toLowerCase().replace(/\s+/g, "-")}-score-note`;
  const position = place === "above" ? "bottom-full mb-2" : "top-full mt-2";
  return (
    <span className="group relative z-10 w-fit">
      <button
        type="button"
        className="cursor-help text-left text-[0.7rem] font-bold uppercase tracking-[0.14em] text-[#c5d0dc] underline decoration-dotted decoration-[#c5d0dc]/70 underline-offset-4"
        aria-describedby={id}
        onFocus={onFocus}
        onBlur={onBlur}
      >
        {label}
      </button>
      <span
        id={id}
        role="tooltip"
        className={`pointer-events-none absolute left-0 z-30 hidden w-64 rounded-md border border-[#5c6b82] p-3 text-left text-[0.72rem] font-medium normal-case leading-5 tracking-normal text-white shadow-lg group-hover:block group-focus-within:block ${position}`}
        style={{ backgroundColor: "#0b0f14" }}
      >
        {note}
      </span>
    </span>
  );
}

function formLine(average: number) {
  const gap = Math.round((average - 6.5) * 10) / 10;
  if (gap >= 0.1) return `${gap.toFixed(1)} above a typical game`;
  if (gap <= -0.1) return `${Math.abs(gap).toFixed(1)} below a typical game`;
  return "In line with a typical game";
}

function AttributeRadar({
  ratings,
  groups,
  name,
  teamAverage,
  averageLabel,
  active,
  onHover,
}: {
  ratings: SeniorRatings;
  groups: readonly (typeof ratingGroups)[number][];
  name: string;
  teamAverage: SeniorRatings | null;
  averageLabel: string;
  active: AttributeKey | null;
  onHover: (key: AttributeKey | null) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const size = 440;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 118;
  const count = groups.length;

  function at(index: number, distance: number) {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return [cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance] as const;
  }

  const [focus, setFocus] = useState<"player" | "team" | null>(null);
  const shape = groups.map((group, index) => at(index, radius * radarReach(shownScore(ratings, group.key))).join(",")).join(" ");
  const squadShape = teamAverage
    ? groups.map((group, index) => at(index, radius * radarReach(shownScore(teamAverage, group.key))).join(",")).join(" ")
    : null;

  function layer(which: "player" | "team") {
    if (!squadShape || focus === null || focus === which) return 1;
    return 0.08;
  }

  return (
    <figure className="mt-3 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_center,#1a2740_0%,#0c1118_68%)] px-2 pb-4 pt-2">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={squadShape ? `${name} attribute radar against the ${averageLabel.toLowerCase()}` : `${name} attribute radar out of 100`}
        className="mx-auto h-auto w-full max-w-sm"
      >
        <defs>
          <radialGradient id={`${uid}-field`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#24344a" />
            <stop offset="100%" stopColor="#101820" />
          </radialGradient>
          <linearGradient id={`${uid}-player`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d8ff8a" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#3ddc6a" stopOpacity="0.18" />
          </linearGradient>
          <filter id={`${uid}-glow`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle cx={cx} cy={cy} r={radius + 6} fill={`url(#${uid}-field)`} />
        {radarMarks.map((mark) => (
          <circle
            key={mark}
            cx={cx}
            cy={cy}
            r={radius * radarReach(mark)}
            fill="none"
            stroke={mark === 75 ? "#e8b84a" : "#ffffff"}
            strokeOpacity={mark === 75 ? 0.55 : 0.1}
            strokeWidth={mark === 75 ? 1.25 : 1}
            strokeDasharray={mark === 75 ? "2 5" : undefined}
          />
        ))}
        {groups.map((group, index) => {
          const [x, y] = at(index, radius);
          const on = active === group.key;
          return (
            <line
              key={group.key}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke={on ? ratingBand(shownScore(ratings, group.key)) : "#ffffff"}
              strokeOpacity={on ? 0.9 : 0.12}
              strokeWidth={on ? 2 : 1}
            />
          );
        })}
        {squadShape ? (
          <g opacity={layer("team")} strokeLinejoin="round">
            <polygon points={squadShape} fill="#e8b84a" fillOpacity={focus === "team" ? 0.2 : 0.08} stroke="#e8b84a" strokeWidth="1.75" strokeDasharray="5 4" />
            {groups.map((group, index) => {
              const [x, y] = at(index, radius * radarReach(teamAverage ? shownScore(teamAverage, group.key) : 0));
              return <circle key={`${group.key}-team`} cx={x} cy={y} r="3.5" fill="#0c1118" stroke="#e8b84a" strokeWidth="2" />;
            })}
          </g>
        ) : null}
        <g opacity={layer("player")} strokeLinejoin="round">
          <polygon points={shape} fill={`url(#${uid}-player)`} stroke="#c6f57a" strokeWidth="2.25" filter={`url(#${uid}-glow)`} />
          {groups.map((group, index) => {
            const value = shownScore(ratings, group.key);
            const [x, y] = at(index, radius * radarReach(value));
            const on = active === group.key;
            const color = ratingBand(value);
            return (
              <g key={`${group.key}-dot`}>
                <circle cx={x} cy={y} r={on ? 12 : 8} fill={color} opacity={on ? 0.35 : 0.22} />
                <circle cx={x} cy={y} r={on ? 5.5 : 4.25} fill={color} stroke="#081018" strokeWidth="2" />
              </g>
            );
          })}
        </g>
        {groups.map((group, index) => {
          const [x, y] = at(index, radius + 34);
          const anchor = x < cx - 10 ? "end" : x > cx + 10 ? "start" : "middle";
          const hovered = active === group.key;
          const value = shownScore(ratings, group.key);
          return (
            <text
              key={group.key}
              x={x}
              y={y}
              textAnchor={anchor}
              dominantBaseline="middle"
              className="cursor-default"
              onMouseEnter={() => onHover(group.key)}
              onMouseLeave={() => onHover(null)}
            >
              <tspan fill={hovered ? "#ffffff" : active === null ? "#d5deea" : "#66788c"} fontSize="11" fontWeight="700">
                {group.short}
              </tspan>
              <tspan x={x} dy="14" fill={ratingBand(value)} fontSize="13" fontWeight="800">
                {value}
              </tspan>
            </text>
          );
        })}
      </svg>
      <figcaption className="mt-1 flex flex-wrap justify-center gap-2 text-xs font-semibold text-[#c5d0dc]">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 hover:bg-white/10"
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
            className="inline-flex items-center gap-2 rounded-full border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-3 py-1.5 text-[#e8b84a] hover:bg-[#e8b84a]/20"
            onMouseEnter={() => setFocus("team")}
            onMouseLeave={() => setFocus(null)}
            onFocus={() => setFocus("team")}
            onBlur={() => setFocus(null)}
          >
            <span className="h-0.5 w-4 border-t-2 border-dashed border-[#e8b84a]" />
            {averageLabel}
          </button>
        ) : null}
      </figcaption>
    </figure>
  );
}
