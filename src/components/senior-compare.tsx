"use client";

import { useEffect, useState } from "react";
import { radarMarks, radarReach } from "@/components/radar-scale";
import { useTeamRadarScope } from "@/components/team-radar-scope";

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
  const first = ordered.find((player) => player.name === firstName) ?? focused;
  const second = ordered.find((player) => player.name === secondName && player.name !== first?.name) ?? null;
  const { setPartner } = useTeamRadarScope();

  useEffect(() => {
    setPartner(second?.name ?? "");
    return () => setPartner("");
  }, [second?.name, setPartner]);

  if (!first || ordered.length < 2) return null;

  return (
    <section className="seniors-board mt-8 overflow-hidden rounded-lg border border-[#2a3344] text-[#e7edf4]">
      <div className="h-1.5 bg-[#e8b84a]" />
      <div className="p-5 sm:p-6">
        <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Compare players</h2>
        <p className="mt-1 text-xs text-[#9aa6b6]">
          75 is the {side ? `${side} ` : ""}average. Gaps from 75 are shown a little wider. Green is above it, amber is around it, red is a gap.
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
              className="mt-2 block w-full rounded-full border border-white/20 bg-white px-4 py-2 text-sm font-semibold text-brand"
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
              className="mt-2 block w-full rounded-full border border-white/20 bg-white px-4 py-2 text-sm font-semibold text-brand"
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
              <CompareRadar first={first} second={second} />
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-[#9aa6b6]">Choose a second player to compare attributes and the radar.</p>
        )}
      </div>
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

function CompareRadar({ first, second }: { first: ComparePlayer; second: ComparePlayer }) {
  const size = 440;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 112;
  const count = first.marks.length;

  function at(index: number, distance: number) {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return [cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance] as const;
  }

  function shape(player: ComparePlayer) {
    return player.marks.map((item, index) => at(index, radius * radarReach(item.value)).join(",")).join(" ");
  }

  return (
    <figure className="mt-3">
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${first.name} and ${second.name} attribute radar`} className="mx-auto h-auto w-full max-w-sm">
        {radarMarks.map((mark) => (
          <polygon key={mark} points={first.marks.map((_, index) => at(index, radius * radarReach(mark)).join(",")).join(" ")} fill="none" stroke={mark === 75 ? "#e8b84a55" : "#2a3344"} strokeWidth={mark === 75 ? 1.5 : 1} />
        ))}
        {first.marks.map((_, index) => {
          const [x, y] = at(index, radius);
          return <line key={index} x1={cx} y1={cy} x2={x} y2={y} stroke="#2a3344" />;
        })}
        <polygon points={shape(second)} fill={secondColor} fillOpacity="0.22" stroke={secondColor} strokeWidth="2.5" />
        {second.marks.map((item, index) => {
          const [x, y] = at(index, radius * radarReach(item.value));
          return <circle key={`${item.key}-second`} cx={x} cy={y} r="5" fill={secondColor} stroke="#141218" strokeWidth="2" />;
        })}
        <polygon points={shape(first)} fill={firstColor} fillOpacity="0.22" stroke={firstColor} strokeWidth="2.5" />
        {first.marks.map((item, index) => {
          const [x, y] = at(index, radius * radarReach(item.value));
          return <circle key={`${item.key}-first`} cx={x} cy={y} r="6.5" fill={firstColor} stroke="#141218" strokeWidth="2" />;
        })}
        {first.marks.map((item, index) => {
          const [x, y] = at(index, radius + 28);
          const anchor = x < cx - 10 ? "end" : x > cx + 10 ? "start" : "middle";
          return (
            <text key={item.key} x={x} y={y} textAnchor={anchor} dominantBaseline="middle" fill="#c5d0dc" fontSize="12" fontWeight="700">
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
