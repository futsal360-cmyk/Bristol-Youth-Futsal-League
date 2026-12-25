"use client";

import { useEffect, useId, useState } from "react";
import { radarAverageMark, radarMarksFor, radarReach } from "@/components/radar-scale";
import { useTeamRadarScope } from "@/components/team-radar-scope";
import { ratingAverageScore } from "@/data/senior-ratings";
import { isYouthSide } from "@/data/senior-teams";

export type ComparePlayer = {
  name: string;
  overall: number;
  marks: { key: string; label: string; short: string; value: number }[];
};

const firstColor = "#8fd14f";
const secondColor = "#7eb6ff";

function band(value: number) {
  if (value >= 85) return "#3ddc6a";
  if (value >= 78) return "#8fd14f";
  if (value >= 72) return "#e6c15a";
  if (value >= 60) return "#e08a3c";
  return "#e05a4f";
}

function mark(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function SeniorCompare({ players, focus, side }: { players: ComparePlayer[]; focus?: string; side?: string }) {
  const ordered = [...players].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
  const focused = ordered.find((player) => player.name === focus) ?? ordered[0];
  const partner = ordered.find((player) => player.name !== focused?.name);
  const [firstName, setFirstName] = useState(focused?.name ?? "");
  const [secondName, setSecondName] = useState(focus ? "" : partner?.name ?? "");
  const [open, setOpen] = useState(false);
  const first = ordered.find((player) => player.name === firstName) ?? focused;
  const second = ordered.find((player) => player.name === secondName && player.name !== first?.name) ?? null;
  const { setPartner } = useTeamRadarScope();
  const youth = Boolean(side && isYouthSide(side));
  const averageScore = ratingAverageScore(youth);

  useEffect(() => {
    setPartner(open ? (second?.name ?? "") : "");
    return () => setPartner("");
  }, [open, second?.name, setPartner]);

  if (!first || ordered.length < 2) return null;

  return (
    <section className={`seniors-board mt-8 overflow-hidden rounded-[2rem] border border-white/10 text-[#e7edf4] shadow-[0_28px_70px_rgba(0,0,0,0.35)]${youth ? " youth-pack-card" : ""}`}>
      <div className={`h-1 bg-gradient-to-r ${youth ? "from-[#7dffa8] via-[#f6d98a] to-[#c4b5fd]" : "from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]"}`} />
      <button
        type="button"
        className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span>
          <span className="block text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Compare players</span>
          <span className="mt-1 block text-sm text-[#9aa6b6]">{open ? "Hide the comparison" : "Open the attribute comparison"}</span>
        </span>
        <span aria-hidden="true" className="text-lg font-black text-white">
          {open ? "–" : "+"}
        </span>
      </button>
      {open ? (
      <div className="border-t border-white/10 px-5 pb-6 sm:px-6">
        <p className="pt-5 text-xs text-[#9aa6b6]">
          {averageScore} is the {side ? `${side} ` : ""}average. Gaps from {averageScore} are shown a little wider. Green is above it, amber is around it, red is a gap.
          {side ? ` The list is ${side} players only.` : ""}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: firstColor }}>
              Player
            </span>
            <select
              value={first.name}
              onChange={(event) => setFirstName(event.target.value)}
              className="mt-2 block w-full rounded-2xl border border-white/15 bg-[#2c2540] px-4 py-3 text-sm font-semibold text-white"
            >
              {ordered.map((player) => (
                <option key={player.name} value={player.name}>
                  {player.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: secondColor }}>
              Compare with
            </span>
            <select
              value={second?.name ?? ""}
              onChange={(event) => setSecondName(event.target.value)}
              className="mt-2 block w-full rounded-2xl border border-white/15 bg-[#2c2540] px-4 py-3 text-sm font-semibold text-white"
            >
              <option value="">Choose a player</option>
              {ordered
                .filter((player) => player.name !== first.name)
                .map((player) => (
                  <option key={player.name} value={player.name}>
                    {player.name}
                  </option>
                ))}
            </select>
          </label>
        </div>

        {second ? (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Attributes</h3>
              <ul className="mt-4 space-y-3">
                <CompareRow label="Overall" left={first.overall} right={second.overall} />
                {first.marks.map((item) => {
                  const other = second.marks.find((mark) => mark.key === item.key);
                  return <CompareRow key={item.key} label={item.label} left={item.value} right={other?.value ?? 0} />;
                })}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Radar</h3>
              <CompareRadar first={first} second={second} youth={youth} />
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-[#9aa6b6]">Choose a second player to compare attributes and the radar.</p>
        )}
      </div>
      ) : null}
    </section>
  );
}

function CompareRow({ label, left, right }: { label: string; left: number; right: number }) {
  return (
    <li>
      <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold text-[#c5d0dc]">{label}</span>
        <span className="font-black tabular-nums">
          <span style={{ color: band(left) }}>{mark(left)}</span>
          <span className="mx-2 font-semibold text-[#6d7b8a]">/</span>
          <span style={{ color: band(right) }}>{mark(right)}</span>
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Meter value={left} color={firstColor} />
        <Meter value={right} color={secondColor} />
      </div>
    </li>
  );
}

function Meter({ value, color }: { value: number; color: string }) {
  return (
    <span className="block h-2 overflow-hidden rounded-sm bg-black/45">
      <span className="block h-full rounded-sm" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} />
    </span>
  );
}

function CompareRadar({ first, second, youth = false }: { first: ComparePlayer; second: ComparePlayer; youth?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const size = 440;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 118;
  const count = first.marks.length;

  function at(index: number, distance: number) {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return [cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance] as const;
  }

  function shape(player: ComparePlayer) {
    return player.marks.map((item, index) => at(index, radius * radarReach(item.value)).join(",")).join(" ");
  }

  return (
    <figure className="mt-3 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_center,#3a3154_0%,#2c2540_68%)] px-2 pb-4 pt-2">
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${first.name} and ${second.name} attribute radar`} className="mx-auto h-auto w-full max-w-sm">
        <defs>
          <radialGradient id={`${uid}-field`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#3a3154" />
            <stop offset="100%" stopColor="#2c2540" />
          </radialGradient>
          <linearGradient id={`${uid}-first`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={firstColor} stopOpacity="0.55" />
            <stop offset="100%" stopColor={firstColor} stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id={`${uid}-second`} x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={secondColor} stopOpacity="0.5" />
            <stop offset="100%" stopColor={secondColor} stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <circle cx={cx} cy={cy} r={radius + 6} fill={`url(#${uid}-field)`} />
        {radarMarksFor(youth).map((mark) => (
          <circle key={mark} cx={cx} cy={cy} r={radius * radarReach(mark)} fill="none" stroke={mark === radarAverageMark(youth) ? "#e8b84a" : "#ffffff"} strokeOpacity={mark === radarAverageMark(youth) ? 0.55 : 0.1} strokeWidth={mark === radarAverageMark(youth) ? 1.25 : 1} strokeDasharray={mark === radarAverageMark(youth) ? "2 5" : undefined} />
        ))}
        {first.marks.map((_, index) => {
          const [x, y] = at(index, radius);
          return <line key={index} x1={cx} y1={cy} x2={x} y2={y} stroke="#ffffff" strokeOpacity="0.12" />;
        })}
        <polygon points={shape(second)} fill={`url(#${uid}-second)`} stroke={secondColor} strokeWidth="2" strokeLinejoin="round" />
        {second.marks.map((item, index) => {
          const [x, y] = at(index, radius * radarReach(item.value));
          return (
            <g key={`${item.key}-second`}>
              <circle cx={x} cy={y} r="8" fill={secondColor} opacity="0.22" />
              <circle cx={x} cy={y} r="4" fill={secondColor} stroke="#081018" strokeWidth="2" />
            </g>
          );
        })}
        <polygon points={shape(first)} fill={`url(#${uid}-first)`} stroke={firstColor} strokeWidth="2.25" strokeLinejoin="round" />
        {first.marks.map((item, index) => {
          const [x, y] = at(index, radius * radarReach(item.value));
          return (
            <g key={`${item.key}-first`}>
              <circle cx={x} cy={y} r="8" fill={firstColor} opacity="0.28" />
              <circle cx={x} cy={y} r="4.25" fill={firstColor} stroke="#081018" strokeWidth="2" />
            </g>
          );
        })}
        {first.marks.map((item, index) => {
          const [x, y] = at(index, radius + 34);
          const anchor = x < cx - 10 ? "end" : x > cx + 10 ? "start" : "middle";
          return (
            <text key={item.key} x={x} y={y} textAnchor={anchor} dominantBaseline="middle" fill="#d5deea" fontSize="11" fontWeight="700">
              {item.short}
            </text>
          );
        })}
      </svg>
      <figcaption className="mt-1 flex flex-wrap justify-center gap-4 text-sm font-semibold">
        <span className="inline-flex items-center gap-2" style={{ color: firstColor }}>
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: firstColor }} />
          {first.name}
        </span>
        <span className="inline-flex items-center gap-2" style={{ color: secondColor }}>
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: secondColor }} />
          {second.name}
        </span>
      </figcaption>
    </figure>
  );
}
