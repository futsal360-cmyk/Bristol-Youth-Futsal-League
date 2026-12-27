"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { OverallBadge } from "@/components/senior-attributes";
import { radarAverageMark, radarReach } from "@/components/radar-scale";
import { useTeamRadarScope } from "@/components/team-radar-scope";
import { matchRatingColor, matchRatingText, ratingAverageScore, ratingBand, ratingGroups, type SeniorRatings } from "@/data/senior-ratings";
import { youthRatingBaseline } from "@/data/senior-teams";
import type { OverviewAttributeDetail } from "@/data/overview-attribute-detail";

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
  headlineName,
  children,
  afterAverage,
  chartFirst = false,
  panel = "all",
  compact = false,
  showcase = false,
  dismissOnOutside = false,
  youth = false,
  attributeDetails = [],
}: {
  ratings: SeniorRatings;
  name: string;
  average?: number | null;
  teamAverage?: SeniorRatings | null;
  averageLabel?: string;
  headlineName?: string;
  children?: ReactNode;
  afterAverage?: ReactNode;
  chartFirst?: boolean;
  panel?: "all" | "radar" | "attributes";
  compact?: boolean;
  showcase?: boolean;
  dismissOnOutside?: boolean;
  youth?: boolean;
  attributeDetails?: readonly OverviewAttributeDetail[];
}) {
  const { showTeamAverage } = useTeamRadarScope();
  const squadAverage = showTeamAverage ? teamAverage : null;
  const [hover, setHover] = useState<AttributeKey | null>(null);
  const [pinned, setPinned] = useState<AttributeKey | null>(null);
  const active = pinned ?? hover;

  useEffect(() => {
    if (!dismissOnOutside || pinned == null) return;
    function dismiss(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Element && target.closest("[data-radar-keep]")) return;
      setPinned(null);
      setHover(null);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [dismissOnOutside, pinned]);
  const groups = ratingGroups.filter((group) => ratings[group.key] != null);
  const showAttributes = panel !== "radar";
  const showRadar = panel !== "attributes";
  const stacked = chartFirst || compact;

  const averageScore = ratingAverageScore(youth);
  const notes = attributeNotesFor(youth);
  const attributes = (
      <section className={`${panel === "all" ? "border-b border-white/10" : ""} ${compact ? "p-0" : "p-5 sm:p-6"} ${chartFirst && panel === "all" ? "lg:order-2 lg:border-l" : panel === "all" ? "lg:border-r" : ""}`}>
        {compact ? null : <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Attributes</h2>}
        {compact ? null : <p className="mt-1 text-xs text-[#c9d4e0]">Green is above {averageScore}, amber is around it, red is a gap.</p>}
        {compact ? <p className="text-xs text-[#c9d4e0]">Green is above {averageScore}, amber is around it, red is a gap.</p> : null}
        <div className={`${compact ? "mt-3" : "mt-5"} grid items-center gap-6 ${stacked ? "" : "sm:grid-cols-[9.5rem_1fr]"}`}>
          {stacked ? null : <OverallBadge value={ratings.overall} name={name} />}
          <ul className={`grid ${compact ? "player-attr-list gap-1.5" : "gap-2"}`}>
            {groups.map((group) => {
              const value = shownScore(ratings, group.key);
              const color = ratingBand(value);
              const on = active === group.key;
              return (
                <li
                  key={group.key}
                  className={`relative rounded-lg px-2 ${compact ? "py-1" : "py-1.5"} hover:z-30 focus-within:z-30 ${stacked ? "" : "grid grid-cols-[9rem_1fr_2.2rem] items-center gap-3"} ${on ? "bg-white/10" : ""}`}
                  onMouseEnter={() => setHover(group.key)}
                  onMouseLeave={() => setHover((current) => (current === group.key ? null : current))}
                >
                  <div className={stacked ? "flex items-center justify-between gap-3" : "contents"}>
                    <AttributeLabel
                      label={group.label}
                      note={notes[group.key]}
                      place={group.key === "defence" || group.key === "ballWinning" || group.key === "decisionMaking" ? "above" : "below"}
                      onFocus={() => setHover(group.key)}
                      onBlur={() => setHover((current) => (current === group.key ? null : current))}
                    />
                    {stacked ? (
                      <span className={`player-attr-score ${compact ? "text-lg" : "text-xl"} text-right font-black tabular-nums leading-none`} style={{ color }}>
                        {value}
                      </span>
                    ) : null}
                  </div>
                  <span className={`player-attr-track relative block ${compact ? "h-2" : "h-2.5"} overflow-hidden rounded-sm bg-[#2c2540]/70 shadow-[inset_0_1px_2px_rgba(8,12,22,0.28)] ${stacked ? "mt-1.5" : ""}`}>
                    <span
                      className="player-attr-fill block h-full rounded-sm transition-[width] duration-500"
                      style={{ width: `${value}%`, background: `linear-gradient(90deg, ${color}cc, ${color})`, boxShadow: on ? `0 0 12px ${color}` : undefined }}
                    />
                    <span className="absolute inset-y-0 w-px bg-white/50" style={{ left: `${averageScore}%` }} />
                  </span>
                  {stacked ? null : (
                    <span className="text-right text-xl font-black tabular-nums leading-none" style={{ color }}>
                      {value}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        {average != null ? (
          <div className="mt-6 flex items-end justify-between gap-4 rounded-2xl border border-[#e8b84a]/35 bg-[#e8b84a]/10 px-4 py-4">
            <div>
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Average rating</p>
              <p className="mt-1 text-xs leading-5 text-[#c5d0dc]">{formLine(average, youth ? youthRatingBaseline : 6.5)}</p>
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
  );

  const radar = (
      <section id="radial-bars" className={`scroll-mt-36 ${panel === "all" ? "border-b border-white/10" : ""} ${compact ? "p-0" : "p-3 sm:p-4"} ${chartFirst && panel === "all" ? "lg:order-1" : ""}`}>
        {compact ? null : <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Ability chart</h2>}
        <AttributeRadialBars ratings={ratings} groups={groups} name={headlineName ?? name} teamAverage={squadAverage} averageLabel={averageLabel} active={active} pinned={pinned} onHover={setHover} onSelect={setPinned} compact={compact} showcase={showcase} dismissOnOutside={dismissOnOutside} youth={youth} attributeDetails={attributeDetails} />
        {children}
      </section>
  );

  if (panel === "radar") return radar;
  if (panel === "attributes") return attributes;

  return (
    <div className={`grid ${chartFirst ? "lg:grid-cols-[minmax(0,1.15fr)_minmax(17rem,0.85fr)]" : "lg:grid-cols-2"}`}>
      {showAttributes ? attributes : null}
      {showRadar ? radar : null}
    </div>
  );
}

function scoreScaleFor(youth: boolean) {
  const average = ratingAverageScore(youth);
  return `${average} is the average of teammates with at least two games for this team. Each point above or below that average moves the score by 1.5.`;
}

function attributeNotesFor(youth: boolean): Record<AttributeKey, string> {
  const scoreScale = scoreScaleFor(youth);
  const average = ratingAverageScore(youth);
  return {
    passing: `Positive passes minus negative passes, per 20 minutes, from this team’s games only. ${scoreScale}`,
    dribbling: `Positive dribbles minus negative dribbles, per 20 minutes, from this team’s games only. ${scoreScale}`,
    shooting: `Shots per 20 minutes, from this team’s games only. ${scoreScale} The score then moves by half a point for each goal above or below the team average.`,
    movement: `Positive receives per 20 minutes, from this team’s games only. ${scoreScale}`,
    ballWinning: `Ball wins per 20 minutes, from this team’s games only. ${scoreScale}`,
    defence: `Negative tackles per 20 minutes, from this team’s games only. Fewer is better. ${average} is the average of teammates with at least two games for this team. Each tackle under that average adds 1.5, and each one over it takes 1.5 away.`,
    decisionMaking: `Negative passes, negative dribbles, following runners and negative tackles, added together from every game for this team, per 20 minutes. Fewer is better. ${average} is the average of teammates with at least two games for this team. Each one under that average adds 1.5, and each one over it takes 1.5 away.`,
  };
}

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
        style={{ backgroundColor: "#2c2540" }}
      >
        {note}
      </span>
    </span>
  );
}

function formatScore(value: number) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function signedGap(value: number) {
  const rounded = Math.round(value * 10) / 10;
  if (rounded > 0) return `+${formatScore(rounded)}`;
  return formatScore(rounded);
}

function formLine(average: number, typical: number) {
  const gap = Math.round((average - typical) * 10) / 10;
  if (gap >= 0.1) return `${gap.toFixed(1)} above a typical game`;
  if (gap <= -0.1) return `${Math.abs(gap).toFixed(1)} below a typical game`;
  return "In line with a typical game";
}

function AttributeRadialBars({
  ratings,
  groups,
  name,
  teamAverage,
  averageLabel,
  active,
  onHover,
  onSelect,
  compact = false,
  showcase = false,
  dismissOnOutside = false,
  youth = false,
  pinned = null,
  attributeDetails = [],
}: {
  ratings: SeniorRatings;
  groups: readonly (typeof ratingGroups)[number][];
  name: string;
  teamAverage: SeniorRatings | null;
  averageLabel: string;
  active: AttributeKey | null;
  pinned?: AttributeKey | null;
  onHover: (key: AttributeKey | null) => void;
  onSelect: (key: AttributeKey | null) => void;
  compact?: boolean;
  showcase?: boolean;
  dismissOnOutside?: boolean;
  youth?: boolean;
  attributeDetails?: readonly OverviewAttributeDetail[];
}) {
  const uid = useId().replace(/:/g, "");
  const size = 620;
  const cx = size / 2;
  const cy = size / 2;
  const radius = showcase ? 258 : 238;
  const inner = showcase ? 16 : 22;
  const playerFill = showcase ? `url(#${uid}-player)` : "#9147f5";
  const playerFillActive = showcase ? `url(#${uid}-player-active)` : "#b57cff";
  const teamStroke = showcase ? "#ffd166" : "#e2e8f0";
  const count = Math.max(groups.length, 1);
  const slice = (Math.PI * 2) / count;
  const gap = showcase ? 0.028 : 0.046;
  const [focus, setFocus] = useState<"player" | "team" | null>(null);
  const [showComparison, setShowComparison] = useState(true);
  const comparison = showComparison ? teamAverage : null;
  const activeGroup = groups.find((group) => group.key === active) ?? null;
  const activeValue = activeGroup ? shownScore(ratings, activeGroup.key) : null;
  const activeTeam = activeGroup && comparison ? shownScore(comparison, activeGroup.key) : null;
  const chartLabels: Record<AttributeKey, string> = {
    passing: "Passing",
    dribbling: "Dribbling",
    shooting: "Shooting",
    movement: "Movement",
    ballWinning: "Ball Winning",
    defence: "Defence",
    decisionMaking: "Decision Making",
  };

  function layer(which: "player" | "team") {
    if (!comparison || focus === null || focus === which) return 1;
    return 0.16;
  }

  function reachLength(reach: number) {
    return inner + (radius - inner) * Math.min(1, Math.max(0, reach));
  }

  function point(angle: number, distance: number) {
    return [cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance] as const;
  }

  const segments = 8;
  const ringGap = 3.5;

  function ringBounds(step: number) {
    const span = (radius - inner) / segments;
    const start = inner + step * span + ringGap / 2;
    const end = inner + (step + 1) * span - ringGap / 2;
    return [start, end] as const;
  }

  function ringSlice(index: number, innerR: number, outerR: number) {
    const start = -Math.PI / 2 + index * slice + gap;
    const end = -Math.PI / 2 + (index + 1) * slice - gap;
    const [x1, y1] = point(start, outerR);
    const [x2, y2] = point(end, outerR);
    const [ix1, iy1] = point(start, innerR);
    const [ix2, iy2] = point(end, innerR);
    return `M ${ix1} ${iy1} L ${x1} ${y1} A ${outerR} ${outerR} 0 0 1 ${x2} ${y2} L ${ix2} ${iy2} A ${innerR} ${innerR} 0 0 0 ${ix1} ${iy1} Z`;
  }

  function teamArc(index: number, reach: number) {
    const inset = 0.055;
    const start = -Math.PI / 2 + index * slice + gap + inset;
    const end = -Math.PI / 2 + (index + 1) * slice - gap - inset;
    const outer = Math.max(inner + 10, reachLength(reach));
    const [x1, y1] = point(start, outer);
    const [x2, y2] = point(end, outer);
    return `M ${x1} ${y1} A ${outer} ${outer} 0 0 1 ${x2} ${y2}`;
  }

  function at(index: number, distance: number) {
    const angle = -Math.PI / 2 + index * slice + slice / 2;
    return [cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance, angle] as const;
  }

  function labelLines(key: AttributeKey) {
    if (key === "decisionMaking") return ["Decision", "Making"];
    if (key === "ballWinning") return ["Ball", "Winning"];
    return [chartLabels[key]];
  }

  function choose(key: AttributeKey) {
    if (showcase && pinned === key) {
      onSelect(null);
      onHover(null);
      return;
    }
    onSelect(key);
    onHover(key);
  }

  const viewX = showcase ? -92 : -78;
  const viewY = showcase ? -28 : 18;
  const viewW = showcase ? 804 : 776;
  const viewH = showcase ? 692 : 588;
  const activeIndex = activeGroup ? groups.findIndex((group) => group.key === activeGroup.key) : -1;
  const tooltipAnchor = activeIndex >= 0 ? at(activeIndex, radius * 0.42) : null;
  const tooltipBelow = tooltipAnchor ? Math.sin(tooltipAnchor[2]) < -0.15 : false;
  const tooltipLeft = tooltipAnchor ? Math.min(82, Math.max(18, ((tooltipAnchor[0] - viewX) / viewW) * 100)) : 50;

  return (
    <figure className={`relative w-full overflow-visible rounded-[1.75rem] border shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${showcase ? "player-radar-showcase border-[#9147f5]/40 bg-[radial-gradient(circle_at_50%_42%,rgba(145,71,245,0.38),rgba(44,37,64,0.96)_64%)] px-0 pb-1 pt-1" : `border-white/10 bg-[linear-gradient(180deg,rgba(58,42,92,0.72),rgba(44,37,64,0.96))] ${compact ? "mt-0 px-1 pb-2 pt-2" : "mt-3 px-2 pb-4 pt-4 sm:px-3"}`}`}>
      <div className={`flex items-center gap-1.5 px-1 ${showcase ? "player-radar-toolbar flex-wrap justify-between" : "flex-wrap"}`} aria-label="Chart legend">
        <div className={`flex gap-1.5 ${showcase ? "player-radar-keys min-w-0 flex-nowrap" : "flex-wrap"}`}>
        <span className={`player-radar-legend inline-flex items-center gap-1.5 rounded-full border font-semibold ${showcase ? "whitespace-nowrap border-[#c4a0ff]/50 bg-[#9147f5]/25 px-2 py-1 text-[0.62rem] text-white" : "border-[#9147f5]/40 bg-[#9147f5]/15 px-2.5 py-1 text-[0.68rem] text-[#efe4ff]"}`}>
          <span className="h-2 w-2 rounded-full bg-[#b57cff] shadow-[0_0_10px_rgba(145,71,245,0.95)]" />
          Player score
        </span>
        {teamAverage ? (
          <span className={`player-radar-legend is-team inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 font-semibold text-[#c5d0dc] ${showcase ? "whitespace-nowrap px-2 py-1 text-[0.62rem]" : "px-2.5 py-1 text-[0.68rem]"}`}>
            <span className={`h-px w-3 ${showcase ? "bg-[#ffd166]" : "bg-[#9aa6b6]"}`} />
            {averageLabel}
          </span>
        ) : null}
        </div>
      {teamAverage ? (
        <div className={showcase ? "" : "mt-3 flex w-full justify-end px-1"}>
          <button
            type="button"
            aria-pressed={showComparison}
            className={`player-radar-compare inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-[#e8b84a]/35 bg-[#e8b84a]/10 font-semibold text-[#f3d48a] hover:bg-[#e8b84a]/20 ${showcase ? "h-7 px-2 text-[0.62rem]" : "h-8 px-3 text-[0.72rem]"}`}
            onClick={() => setShowComparison((current) => !current)}
          >
            {showcase ? (showComparison ? "Hide comparison" : "Team comparison") : showComparison ? "Hide team comparison" : "Show team comparison"}
          </button>
        </div>
      ) : null}
      </div>
      <div className={`relative ${showcase ? "mt-1" : "mt-3"}`}>
      <svg
        viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
        role="img"
        aria-label={comparison ? `${name} radial bars against the ${averageLabel.toLowerCase()}` : `${name} radial bars out of 100`}
        className="mx-auto block h-auto w-full max-w-full"
      >
        <defs>
          <radialGradient id={`${uid}-field`} cx="50%" cy="46%" r="58%">
            <stop offset="0%" stopColor={showcase ? "#7a58d4" : "#4a3d6c"} />
            <stop offset="100%" stopColor={showcase ? "#3a2a78" : "#342c4c"} />
          </radialGradient>
          {showcase ? (
            <>
              <linearGradient id={`${uid}-player`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4cc9ff" />
                <stop offset="48%" stopColor="#8b6cff" />
                <stop offset="100%" stopColor="#c45cff" />
              </linearGradient>
              <linearGradient id={`${uid}-player-active`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7ad8ff" />
                <stop offset="50%" stopColor="#b388ff" />
                <stop offset="100%" stopColor="#ff7ad9" />
              </linearGradient>
            </>
          ) : null}
          <filter id={`${uid}-glow`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={showcase ? "4.5" : "3"} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle cx={cx} cy={cy} r={radius + 2} fill={`url(#${uid}-field)`} />
        {showcase ? (
          <>
            <circle cx={cx} cy={cy} r={radius + 8} fill="none" stroke="#c4a0ff" strokeOpacity="0.42" strokeWidth="1.5" />
            {[0.28, 0.52, 0.76].map((step) => (
              <circle
                key={step}
                cx={cx}
                cy={cy}
                r={inner + (radius - inner) * step}
                fill="none"
                stroke="#efe7ff"
                strokeOpacity="0.16"
                strokeWidth="1"
              />
            ))}
          </>
        ) : null}
        {[radarAverageMark(youth)].map((mark) => {
          const ring = reachLength(radarReach(mark));
          return (
            <circle
              key={mark}
              cx={cx}
              cy={cy}
              r={ring}
              fill="none"
              stroke="#f2c75c"
              strokeOpacity={showcase ? "0.55" : "0.38"}
              strokeWidth="1.4"
            />
          );
        })}
        {groups.map((group, index) => {
          const value = shownScore(ratings, group.key);
          const teamValue = comparison ? shownScore(comparison, group.key) : null;
          const on = active === group.key;
          const filled = radarReach(value) * segments;
          const outer = Math.max(inner + 10, reachLength(radarReach(value)));
          const [scoreX, scoreY] = at(index, showcase ? radius - 64 : radius - 16);
          return (
            <g
              key={group.key}
              role="button"
              tabIndex={0}
              aria-pressed={on}
              aria-label={`${chartLabels[group.key]} ${formatScore(value)}`}
              data-radar-keep={dismissOnOutside ? "" : undefined}
              onMouseEnter={() => onHover(group.key)}
              onMouseLeave={() => onHover(null)}
              onClick={() => choose(group.key)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  choose(group.key);
                }
              }}
              className="cursor-pointer"
            >
              <path d={ringSlice(index, inner, radius)} fill="transparent" />
              {Array.from({ length: segments }, (_, step) => {
                const [ringInner, ringOuter] = ringBounds(step);
                const fill = Math.min(1, Math.max(0, filled - step));
                const outerTrack = step >= Math.ceil(filled) + 1;
                return (
                  <g key={step} opacity={layer("player")}>
                    {outerTrack ? null : <path d={ringSlice(index, ringInner, ringOuter)} fill="#4a3d6c" fillOpacity="0.5" />}
                    {fill > 0 ? (
                      <path
                        d={ringSlice(index, ringInner, ringInner + (ringOuter - ringInner) * fill)}
                        fill={on ? playerFillActive : playerFill}
                        fillOpacity={showcase ? (on ? 1 : 0.94) : on ? 0.88 : 0.78}
                        filter={showcase || on ? `url(#${uid}-glow)` : undefined}
                      />
                    ) : null}
                  </g>
                );
              })}
              {teamValue != null ? (
                <>
                  {showcase ? (
                    <path
                      d={teamArc(index, radarReach(teamValue))}
                      fill="none"
                      stroke="#2a1848"
                      strokeWidth={on || focus === "team" ? 5.2 : 4.6}
                      strokeLinecap="round"
                      strokeOpacity="0.7"
                      opacity={layer("team")}
                    />
                  ) : null}
                  <path
                    d={teamArc(index, radarReach(teamValue))}
                    fill="none"
                    stroke={teamStroke}
                    strokeWidth={showcase ? (on || focus === "team" ? 3.2 : 2.7) : on || focus === "team" ? 2.1 : 1.7}
                    strokeLinecap="round"
                    strokeOpacity={on ? 0.95 : 0.82}
                    opacity={layer("team")}
                  />
                </>
              ) : null}
              <text
                x={scoreX}
                y={scoreY}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#ffffff"
                fontSize={showcase ? "28" : "13"}
                fontWeight="800"
                style={{ paintOrder: "stroke", stroke: "rgba(8,12,18,0.7)", strokeWidth: 3 }}
              >
                {value}
              </text>
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r={inner - 6} fill="#3a3154" />
        <circle cx={cx} cy={cy} r={inner - 6} fill="none" stroke="#ffffff" strokeOpacity="0.12" />
        {groups.map((group, index) => {
          const [, , angle] = at(index, radius);
          const side = Math.cos(angle);
          const vertical = Math.sin(angle);
          const distance = showcase
            ? radius + (Math.abs(side) > 0.45 ? 34 : 46)
            : radius + (Math.abs(side) > 0.45 ? 12 : 18);
          const [x, y] = at(index, distance);
          const anchor = side < -0.35 ? "end" : side > 0.35 ? "start" : "middle";
          const lines = labelLines(group.key);
          const on = active === group.key;
          const shift = lines.length > 1 ? -6 : 0;
          const topNudge = vertical < -0.7 ? (showcase ? -14 : -4) : vertical > 0.7 ? (showcase ? 10 : 6) : 0;
          return (
            <text
              key={`${group.key}-label`}
              x={x}
              y={y + topNudge + shift}
              textAnchor={anchor}
              dominantBaseline="middle"
              fill={on ? "#ffffff" : "#f4f7fb"}
              fontSize={showcase ? "28" : "15"}
              fontWeight="800"
              className="cursor-pointer"
              data-radar-keep={dismissOnOutside ? "" : undefined}
              style={{ paintOrder: "stroke", stroke: "rgba(8,10,16,0.88)", strokeWidth: 4 }}
              onMouseEnter={() => onHover(group.key)}
              onMouseLeave={() => onHover(null)}
              onClick={() => choose(group.key)}
            >
              {lines.map((line, lineIndex) => (
                <tspan key={line} x={x} dy={lineIndex === 0 ? 0 : showcase ? 28 : 17}>
                  {line}
                </tspan>
              ))}
            </text>
          );
        })}
      </svg>
      {!showcase && activeGroup && activeValue != null && tooltipAnchor ? (
        <div
          role="tooltip"
          data-radar-keep={dismissOnOutside ? "" : undefined}
          className={`${dismissOnOutside ? "pointer-events-auto" : "pointer-events-none"} absolute z-20 w-[9.6rem] rounded-2xl border border-white/15 bg-[#2c2540]/96 px-3 py-2 shadow-[0_14px_32px_rgba(8,12,22,0.4)] ${tooltipBelow ? "-translate-x-1/2 translate-y-3" : "-translate-x-1/2 -translate-y-[calc(100%+12px)]"}`}
          style={{
            left: `${tooltipLeft}%`,
            top: `${((tooltipAnchor[1] - viewY) / viewH) * 100}%`,
          }}
        >
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#c9d4e0]">{chartLabels[activeGroup.key]}</p>
          <div className="mt-1.5 grid gap-1">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[0.68rem] font-semibold text-[#d5deea]">Player</span>
              <span className="text-sm font-black tabular-nums" style={{ color: ratingBand(activeValue) }}>{formatScore(activeValue)}</span>
            </div>
            {activeTeam != null ? (
              <>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[0.68rem] font-semibold text-[#e8b84a]">Team average</span>
                  <span className="text-sm font-black tabular-nums text-[#f3d48a]">{formatScore(activeTeam)}</span>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[0.68rem] font-semibold text-[#c9d4e0]">Difference</span>
                  <span className={`text-sm font-black tabular-nums ${activeValue - activeTeam > 0 ? "text-[#8fd14f]" : activeValue - activeTeam < 0 ? "text-[#f0a0a0]" : "text-[#e8b84a]"}`}>
                    {signedGap(activeValue - activeTeam)}
                  </span>
                </div>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
      </div>
      {showcase && pinned ? (
        <OverviewAttributeDrop
          detail={attributeDetails.find((item) => item.key === pinned) ?? null}
          label={chartLabels[pinned]}
          score={shownScore(ratings, pinned)}
          teamScore={comparison ? shownScore(comparison, pinned) : null}
        />
      ) : null}
      {showcase ? null : <details className="group mt-2 px-1">
        <summary className="flex cursor-pointer list-none items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-[#d5deea] hover:bg-white/10 [&::-webkit-details-marker]:hidden">
          <span>{comparison ? "Team comparison" : "Attribute scores"}</span>
          <span className="text-[#e8b84a] group-open:hidden">Show</span>
          <span className="hidden text-[#e8b84a] group-open:inline">Hide</span>
        </summary>
        <ul className="mt-1 grid gap-1">
          {groups.map((group) => {
            const value = shownScore(ratings, group.key);
            const teamValue = comparison ? shownScore(comparison, group.key) : null;
            const gapToTeam = teamValue == null ? null : value - teamValue;
            const on = active === group.key;
            const color = ratingBand(value);
            return (
              <li key={group.key}>
                <button
                  type="button"
                  className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 rounded-2xl px-2 py-2 text-left transition sm:grid-cols-[7.4rem_1fr_auto] sm:gap-3 sm:px-2.5 ${on ? "bg-white/10" : "hover:bg-white/5"}`}
                  onMouseEnter={() => onHover(group.key)}
                  onMouseLeave={() => onHover(null)}
                  onFocus={() => onHover(group.key)}
                  onBlur={() => onHover(null)}
                  onClick={() => choose(group.key)}
                >
                  <span className="truncate text-xs font-semibold text-[#d5deea] sm:col-start-1">{chartLabels[group.key]}</span>
                  <span className="relative col-span-2 h-1.5 overflow-hidden rounded-full bg-white/10 sm:col-span-1 sm:col-start-2">
                    <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.max(6, value)}%`, background: color }} />
                    {teamValue != null ? (
                      <span
                        className="absolute top-1/2 h-2.5 w-0.5 -translate-y-1/2 rounded-full bg-[#9aa6b6]"
                        style={{ left: `calc(${Math.min(98, Math.max(2, teamValue))}% - 1px)` }}
                      />
                    ) : null}
                  </span>
                  <span className="col-start-2 row-start-1 flex min-w-[4.6rem] items-baseline justify-end gap-2 justify-self-end tabular-nums sm:col-start-3">
                    <span className="text-sm font-black" style={{ color }}>
                      {value}
                    </span>
                    {gapToTeam != null ? (
                      <span className={`w-9 text-right text-[0.68rem] font-bold ${gapToTeam > 0 ? "text-[#8fd14f]" : gapToTeam < 0 ? "text-[#f0a0a0]" : "text-[#e8b84a]"}`}>
                        {signedGap(gapToTeam)}
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </details>}
      {showcase ? null : (
      <figcaption className="mt-2 px-2 text-center text-[0.68rem] leading-5 text-[#c9d4e0]">
        Each bar fills from 55 to 95.{comparison ? ` The grey line is the ${averageLabel.toLowerCase()}.` : ""}
      </figcaption>
      )}
    </figure>
  );
}

function OverviewAttributeDrop({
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
    <div className="player-radar-drop" data-radar-keep="" role="region" aria-label={`${label} packing details`}>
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
