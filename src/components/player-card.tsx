"use client";

import { useEffect, useId, useState } from "react";
import Tilt from "react-parallax-tilt";
import type { PlayerProfile } from "@/data/players";
import { levelForXp, playerXp } from "@/data/player-xp";
import { FutsalShirt, teamCrest } from "@/components/futsal-shirt";

const headlineStats = [
  { key: "games", label: "Games" },
  { key: "goals", label: "Goals" },
  { key: "wins", label: "Wins" },
  { key: "mvp", label: "MVPs" },
] as const;

const cardOuter = "M28 10 H272 Q290 10 290 28 V402 Q290 420 272 420 H28 Q10 420 10 402 V28 Q10 10 28 10 Z";
const cardInner = "M36 20 H264 Q280 20 280 36 V394 Q280 410 264 410 H36 Q20 410 20 394 V36 Q20 20 36 20 Z";

type Pattern = "carbon" | "brush" | "crystal" | "geo" | "velvet" | "cracks" | "neon" | "foil" | "hex" | "ember" | "bolt";
type Motion = "none" | "sweep" | "sparkle" | "gem" | "holo" | "flames" | "glint" | "award";
type Honour = "month" | "week" | "totw";

type CardTheme = {
  name: string;
  border: [string, string, string, string];
  face: [string, string, string];
  accent: string;
  ink: string;
  stroke: string;
  chrome?: string;
  glow?: string;
  pattern: Pattern;
  shape: "standard" | "obsidian";
  motion: Motion;
  star?: boolean;
  crown?: boolean;
  beams?: boolean;
  corners?: boolean;
  badgeRing?: boolean;
  diamondFrame?: boolean;
  largerFigure?: boolean;
  pictureGlow?: string;
  foil?: boolean;
};

const themes: Record<number, CardTheme> = {
  1: {
    name: "Registration",
    border: ["#fff1c2", "#e89020", "#8a5a12", "#ffe08a"],
    face: ["#2b2b2b", "#1f1f1f", "#141414"],
    accent: "#ffe08a",
    ink: "#ffffff",
    stroke: "#ffe08a",
    pattern: "carbon",
    shape: "standard",
    motion: "none",
  },
  2: {
    name: "Silver",
    border: ["#ffffff", "#c5ced8", "#5f6874", "#e8eef4"],
    face: ["#3d4654", "#2a3140", "#171c26"],
    accent: "#e8eef6",
    ink: "#f8fafc",
    stroke: "#f1f5f9",
    chrome: "#d5dde8",
    glow: "#c5ced8",
    pattern: "brush",
    shape: "standard",
    motion: "none",
    star: true,
  },
  3: {
    name: "Sapphire",
    border: ["#e0f2fe", "#3b82f6", "#1e3a8a", "#93c5fd"],
    face: ["#16325c", "#0c1e3d", "#071226"],
    accent: "#dbeafe",
    ink: "#ffffff",
    stroke: "#bfdbfe",
    chrome: "#93c5fd",
    glow: "#60a5fa",
    pattern: "crystal",
    shape: "standard",
    motion: "gem",
    badgeRing: true,
  },
  4: {
    name: "Elite",
    border: ["#f5f3ff", "#c4b5fd", "#6d28d9", "#ddd6fe"],
    face: ["#3b0764", "#2e1065", "#1e1b4b"],
    accent: "#e9d5ff",
    ink: "#ffffff",
    stroke: "#e5e7eb",
    pattern: "geo",
    shape: "standard",
    motion: "none",
    foil: true,
  },
  5: {
    name: "Ruby Star",
    border: ["#fecaca", "#b91c1c", "#7f1d1d", "#fbbf24"],
    face: ["#4c0519", "#3f0714", "#1a0508"],
    accent: "#fde68a",
    ink: "#ffffff",
    stroke: "#fbbf24",
    pattern: "velvet",
    shape: "standard",
    motion: "none",
    corners: true,
    largerFigure: true,
  },
  6: {
    name: "Diamond Elite",
    border: ["#ffffff", "#e0f2fe", "#7dd3fc", "#ffffff"],
    face: ["#f8fafc", "#e0f2fe", "#cffafe"],
    accent: "#0369a1",
    ink: "#0f172a",
    stroke: "#ffffff",
    glow: "#e0f2fe",
    pattern: "cracks",
    shape: "standard",
    motion: "sparkle",
    beams: true,
    diamondFrame: true,
  },
  7: {
    name: "Electric",
    border: ["#22d3ee", "#a855f7", "#020617", "#67e8f9"],
    face: ["#020617", "#0b1026", "#111827"],
    accent: "#67e8f9",
    ink: "#ffffff",
    stroke: "#22d3ee",
    glow: "#22d3ee",
    pattern: "neon",
    shape: "standard",
    motion: "sweep",
    pictureGlow: "#22d3ee",
  },
  8: {
    name: "Gold",
    border: ["#fff7d6", "#f59e0b", "#92400e", "#fde68a"],
    face: ["#0b1b3a", "#102a56", "#071225"],
    accent: "#fde68a",
    ink: "#ffffff",
    stroke: "#fde68a",
    glow: "#fbbf24",
    pattern: "foil",
    shape: "standard",
    motion: "sweep",
    crown: true,
    foil: true,
  },
  9: {
    name: "Holographic",
    border: ["#ffffff", "#e2e8f0", "#94a3b8", "#f8fafc"],
    face: ["#0a0a0a", "#141414", "#050505"],
    accent: "#f8fafc",
    ink: "#ffffff",
    stroke: "#e5e7eb",
    pattern: "hex",
    shape: "standard",
    motion: "holo",
    foil: true,
  },
  10: {
    name: "Obsidian",
    border: ["#fb923c", "#14532d", "#fbbf24", "#052e16"],
    face: ["#050505", "#0c0c0c", "#111111"],
    accent: "#fb923c",
    ink: "#ffffff",
    stroke: "#fbbf24",
    glow: "#f97316",
    pattern: "ember",
    shape: "obsidian",
    motion: "flames",
    pictureGlow: "#fb923c",
  },
};

const grains: Record<Pattern, { type: "fractalNoise" | "turbulence"; frequency: string; opacity: number; seed: number }> = {
  carbon: { type: "fractalNoise", frequency: "0.9", opacity: 0.22, seed: 2 },
  brush: { type: "turbulence", frequency: "0.05 0.85", opacity: 0.38, seed: 4 },
  crystal: { type: "fractalNoise", frequency: "0.18", opacity: 0.34, seed: 6 },
  geo: { type: "fractalNoise", frequency: "0.55", opacity: 0.28, seed: 8 },
  velvet: { type: "fractalNoise", frequency: "0.72", opacity: 0.4, seed: 3 },
  cracks: { type: "fractalNoise", frequency: "0.32", opacity: 0.42, seed: 9 },
  neon: { type: "turbulence", frequency: "0.9 0.06", opacity: 0.34, seed: 5 },
  foil: { type: "turbulence", frequency: "0.7 0.15", opacity: 0.36, seed: 7 },
  hex: { type: "fractalNoise", frequency: "0.6", opacity: 0.3, seed: 11 },
  ember: { type: "fractalNoise", frequency: "0.16", opacity: 0.48, seed: 13 },
  bolt: { type: "turbulence", frequency: "0.85 0.2", opacity: 0.28, seed: 15 },
};

const foilRest = { x: 78, y: 52 };
const cardGold = "#f5c518";
const patternKeep = 0.32;

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
  return reduced;
}

const teamOfTheWeekTheme: CardTheme = {
  name: "Team Of The Week",
  border: ["#fff7d6", "#f5c518", "#a16207", "#ffe08a"],
  face: ["#7ae7ff", "#00a6ff", "#0066ff"],
  accent: "#ffe08a",
  ink: "#ffffff",
  stroke: "#f5c518",
  glow: "#38bdf8",
  pattern: "bolt",
  shape: "standard",
  motion: "glint",
  foil: true,
};

const playerOfTheWeekTheme: CardTheme = {
  name: "Player Of The Week",
  border: ["#fff7d6", "#f59e0b", "#9a3412", "#fde68a"],
  face: ["#7c2d12", "#431407", "#1c0a04"],
  accent: "#fde68a",
  ink: "#fff7ed",
  stroke: "#fbbf24",
  chrome: "#fde68a",
  glow: "#fb923c",
  pattern: "foil",
  shape: "standard",
  motion: "award",
  crown: true,
  foil: true,
  beams: true,
  pictureGlow: "#fbbf24",
};

const playerOfTheMonthTheme: CardTheme = {
  name: "Player Of The Month",
  border: ["#ffffff", "#f5c518", "#6d28d9", "#fde68a"],
  face: ["#4c1d95", "#2e1065", "#14061f"],
  accent: "#fde68a",
  ink: "#ffffff",
  stroke: "#f5c518",
  chrome: "#fde68a",
  glow: "#c084fc",
  pattern: "crystal",
  shape: "standard",
  motion: "award",
  crown: true,
  foil: true,
  beams: true,
  badgeRing: true,
  pictureGlow: "#e9d5ff",
};

function honourFor(player: PlayerProfile, teamOfTheWeek: boolean, level?: number): Honour | null {
  if (level !== undefined) return null;
  if (player.playerOfTheMonth) return "month";
  if (player.playerOfTheWeek) return "week";
  if (teamOfTheWeek || player.teamOfTheWeek) return "totw";
  return null;
}

function themeForHonour(honour: Honour | null, level: number, featured: boolean): CardTheme {
  if (honour === "month") return playerOfTheMonthTheme;
  if (honour === "week") return playerOfTheWeekTheme;
  if (honour === "totw") return teamOfTheWeekTheme;
  return themeFor(level, featured);
}

function themeFor(level: number, featured: boolean): CardTheme {
  const theme = themes[Math.min(10, Math.max(1, level))] ?? themes[1];
  if (level !== 1 || !featured) return theme;
  return { ...theme, face: ["#3a3a3a", "#1f1f1f", "#141414"] };
}

export function cardSwatch(kind: "level" | Honour, level = 1) {
  const theme = themeForHonour(kind === "level" ? null : kind, level, false);
  return { face: theme.face, border: theme.border[1], glow: theme.glow ?? theme.border[0] };
}

export function PlayerCard({
  player,
  featured = false,
  compact = false,
  mini = false,
  kitImage,
  crestImage,
  level,
  teamOfTheWeek = false,
  honour: forcedHonour,
  watchLevel = true,
}: {
  player: PlayerProfile;
  featured?: boolean;
  compact?: boolean;
  mini?: boolean;
  kitImage?: string;
  crestImage?: string;
  level?: number;
  teamOfTheWeek?: boolean;
  honour?: "month" | "week" | "totw" | null;
  watchLevel?: boolean;
}) {
  const tight = mini || compact;
  const rawId = useId().replace(/:/g, "");
  const crest = crestImage ?? teamCrest(player.team) ?? "/logo.webp";
  const earned = levelForXp(playerXp(player));
  const honourKind = forcedHonour === undefined ? honourFor(player, teamOfTheWeek, level) : forcedHonour;
  const honour = honourKind !== null;
  const shown = themeForHonour(honourKind, level ?? earned.level, featured);
  const honourLabel = shown.name;
  const outer = cardOuter;
  const inner = cardInner;
  const [spot, setSpot] = useState({ x: 150, y: 140 });
  const [foil, setFoil] = useState(foilRest);
  const [celebrate, setCelebrate] = useState(false);
  const reduced = useReducedMotion();
  const cardLevel = honour ? 0 : (level ?? earned.level);
  const interactive = featured && !mini && !compact;
  const foilMode = honour ? "honour" : cardLevel === 9 ? "none" : cardLevel >= 4 ? "foil" : cardLevel === 3 ? "blue" : "glare";
  const awardCard = honourKind === "week" || honourKind === "month";
  const trackFoil = interactive && !reduced && shown.motion !== "holo" && foilMode !== "none";
  const energy = cardLevel >= 4;
  const chrome = shown.chrome ?? cardGold;

  useEffect(() => {
    if (!watchLevel || !interactive || level !== undefined || honour) return;
    const key = `byfl-card-level:${player.id}`;
    let seen: number | null = null;
    try {
      const raw = localStorage.getItem(key);
      seen = raw === null ? null : Number(raw);
      localStorage.setItem(key, String(earned.level));
    } catch {
      return;
    }
    if (reduced || seen === null || !Number.isFinite(seen) || earned.level <= seen) return;
    setCelebrate(true);
    const timer = window.setTimeout(() => setCelebrate(false), 1200);
    return () => window.clearTimeout(timer);
  }, [watchLevel, interactive, level, honour, reduced, player.id, earned.level]);
  const shirtClass = shown.largerFigure ? "h-full w-auto max-w-[98%]" : "h-full w-auto max-w-[92%]";

  const card = (
    <article
      className={`relative mx-auto w-full min-w-0 max-w-full ${mini ? "sm:max-w-[8.75rem]" : compact ? "sm:max-w-[12.5rem]" : featured ? "sm:max-w-[22rem]" : "sm:max-w-[19rem]"}`}
      onPointerMove={
        shown.motion === "holo"
          ? (event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              if (!rect.width || !rect.height) return;
              setSpot({
                x: ((event.clientX - rect.left) / rect.width) * 300,
                y: ((event.clientY - rect.top) / rect.height) * 430,
              });
            }
          : trackFoil
            ? (event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                if (!rect.width || !rect.height) return;
                setFoil({
                  x: ((event.clientX - rect.left) / rect.width) * 300,
                  y: ((event.clientY - rect.top) / rect.height) * 430,
                });
              }
            : undefined
      }
      onPointerLeave={trackFoil ? () => setFoil(foilRest) : undefined}
    >
      <svg
        viewBox="0 0 300 430"
        className={`block h-auto w-full ${celebrate ? "card-level-up" : awardCard && interactive && !reduced ? "card-award" : awardCard ? "card-award-still" : energy && interactive && !reduced ? "card-energy" : energy ? "card-energy-still" : "drop-shadow-[0_16px_24px_rgba(5,8,12,0.35)]"}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${rawId}-border`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="7%" stopColor={shown.border[0]} />
            <stop offset="16%" stopColor={shown.border[2]} />
            <stop offset="28%" stopColor="#ffffff" />
            <stop offset="41%" stopColor={shown.border[1]} />
            <stop offset="55%" stopColor={shown.border[2]} />
            <stop offset="68%" stopColor="#ffffff" />
            <stop offset="80%" stopColor={shown.border[1]} />
            <stop offset="92%" stopColor={shown.border[3]} />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
          <pattern id={`${rawId}-rim`} width="4" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
            <path d="M0 0.6 H4 M0 2.1 H4" stroke="#ffffff" strokeOpacity="0.72" strokeWidth="0.45" />
            <path d="M0 1.35 H4" stroke="#0b1016" strokeOpacity="0.35" strokeWidth="0.35" />
          </pattern>
          <filter id={`${rawId}-rim-grain`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="turbulence" baseFrequency="0.08 1.1" numOctaves="2" seed="4" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.9 0" />
          </filter>
          <mask id={`${rawId}-rim-mask`}>
            <path d={outer} fill="white" />
            <path d={inner} fill="black" />
          </mask>
          <linearGradient id={`${rawId}-face`} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor={shown.face[0]} />
            <stop offset="48%" stopColor={shown.face[1]} />
            <stop offset="100%" stopColor={shown.face[2]} />
          </linearGradient>
          <linearGradient id={`${rawId}-purple`} x1="0.1" y1="0" x2="0.9" y2="1">
            {cardLevel === 2 ? (
              <>
                <stop offset="0%" stopColor="#64748b" stopOpacity="0.28" />
                <stop offset="48%" stopColor="#1e293b" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#334155" stopOpacity="0.32" />
              </>
            ) : cardLevel === 3 ? (
              <>
                <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.38" />
                <stop offset="48%" stopColor="#0b1f4a" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.42" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#3b1768" stopOpacity={shown.ink === "#ffffff" ? "0.42" : "0.16"} />
                <stop offset="48%" stopColor="#1a0b33" stopOpacity={shown.ink === "#ffffff" ? "0.18" : "0.08"} />
                <stop offset="100%" stopColor="#2c1254" stopOpacity={shown.ink === "#ffffff" ? "0.46" : "0.18"} />
              </>
            )}
          </linearGradient>
          <radialGradient id={`${rawId}-shirt-glow`} cx="150" cy="198" r="108" gradientUnits="userSpaceOnUse">
            {cardLevel === 2 ? (
              <>
                <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.38" />
                <stop offset="46%" stopColor="#94a3b8" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#64748b" stopOpacity="0" />
              </>
            ) : cardLevel === 3 ? (
              <>
                <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.5" />
                <stop offset="46%" stopColor="#3b82f6" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#c084fc" stopOpacity="0.42" />
                <stop offset="46%" stopColor="#7c3aed" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#6d28d9" stopOpacity="0" />
              </>
            )}
          </radialGradient>
          <radialGradient id={`${rawId}-gem`} cx="150" cy="198" r="118" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.55" />
            <stop offset="38%" stopColor="#60a5fa" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${rawId}-shine`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={shown.foil ? "0.42" : "0.28"} />
            <stop offset="42%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${rawId}-rainbow`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff4d6d" />
            <stop offset="20%" stopColor="#ffd60a" />
            <stop offset="40%" stopColor="#4ade80" />
            <stop offset="60%" stopColor="#22d3ee" />
            <stop offset="80%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>
          <linearGradient id={`${rawId}-foil`} gradientUnits="userSpaceOnUse" x1={foil.x - 90} y1={foil.y - 30} x2={foil.x + 110} y2={foil.y + 150}>
            <stop offset="0%" stopColor="#ff4d6d" stopOpacity="0.55" />
            <stop offset="28%" stopColor="#ffd60a" stopOpacity="0.45" />
            <stop offset="52%" stopColor="#4ade80" stopOpacity="0.4" />
            <stop offset="74%" stopColor="#22d3ee" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#c084fc" stopOpacity="0.5" />
          </linearGradient>
          <radialGradient id={`${rawId}-glare`} cx={foil.x} cy={foil.y} r="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="42%" stopColor={foilMode === "blue" ? "#93c5fd" : foilMode === "honour" ? "#ffe08a" : "#ffffff"} stopOpacity="0.16" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${rawId}-spot`} cx={spot.x} cy={spot.y} r="130" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
            <stop offset="32%" stopColor="#67e8f9" stopOpacity="0.45" />
            <stop offset="68%" stopColor="#f472b6" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <filter id={`${rawId}-glow`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <filter id={`${rawId}-grain`} x="0" y="0" width="100%" height="100%">
            <feTurbulence
              type={grains[shown.pattern].type}
              baseFrequency={grains[shown.pattern].frequency}
              numOctaves="3"
              seed={grains[shown.pattern].seed}
              result="noise"
            />
            <feColorMatrix in="noise" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.7 0" />
          </filter>
          <TexturePattern kind={shown.pattern} id={`${rawId}-tex`} />
          <clipPath id={`${rawId}-clip`}>
            <path d={inner} />
          </clipPath>
        </defs>
        {shown.glow ? <path d={outer} fill={shown.glow} opacity="0.55" filter={`url(#${rawId}-glow)`} /> : null}
        <path d={outer} fill={`url(#${rawId}-border)`} />
        <g mask={`url(#${rawId}-rim-mask)`}>
          <rect x="0" y="0" width="300" height="430" fill={`url(#${rawId}-rim)`} />
          <rect x="0" y="0" width="300" height="430" filter={`url(#${rawId}-rim-grain)`} opacity="0.62" style={{ mixBlendMode: "overlay" }} />
        </g>
        <path d={outer} fill="none" stroke="#ffffff" strokeOpacity="0.82" strokeWidth="1.6" />
        <path d={inner} fill={`url(#${rawId}-face)`} stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.15" />
        <g clipPath={`url(#${rawId}-clip)`}>
          <path d={inner} fill={`url(#${rawId}-purple)`} />
          <rect x="0" y="0" width="300" height="430" fill={`url(#${rawId}-tex)`} opacity={patternKeep} />
          <rect
            x="0"
            y="0"
            width="300"
            height="430"
            filter={`url(#${rawId}-grain)`}
            opacity={grains[shown.pattern].opacity * patternKeep}
            style={{ mixBlendMode: "overlay" }}
          />
          <ellipse cx="150" cy="198" rx="92" ry="108" fill={`url(#${rawId}-shirt-glow)`} />
          {shown.pattern === "crystal" ? <CrystalPattern /> : null}
          {shown.pattern === "geo" ? <GeoPattern /> : null}
          {shown.pattern === "cracks" ? <CrackPattern /> : null}
          {shown.pattern === "neon" ? <NeonPattern /> : null}
          {shown.beams ? <Beams /> : null}
          {shown.corners ? <GoldCorners /> : null}
          {shown.motion === "holo" ? (
            <>
              <path d={inner} fill={`url(#${rawId}-rainbow)`} opacity="0.34" />
              <path d={inner} fill={`url(#${rawId}-spot)`} />
            </>
          ) : null}
          {shown.motion === "sweep" || shown.motion === "sparkle" ? (
            <rect className="card-shine-bar" x="-90" y="0" width="54" height="430" fill="#ffffff" opacity="0.34" />
          ) : null}
          {shown.motion === "sparkle" ? <Sparkles /> : null}
          {shown.motion === "gem" ? (
            <>
              <ellipse className="card-gem-pulse" cx="150" cy="198" rx="86" ry="104" fill={`url(#${rawId}-gem)`} />
              <GemSparkles />
            </>
          ) : null}
          {shown.motion === "award" ? <AwardBurst month={honourKind === "month"} /> : null}
          <path d="M34 24h120c-20 48-28 110-18 176 6-58 28-112 70-150-28-16-70-24-172-26z" fill={`url(#${rawId}-shine)`} />
          {foilMode === "foil" ? <path d={inner} fill={`url(#${rawId}-foil)`} opacity={tight ? 0.2 : 0.32} style={{ mixBlendMode: "soft-light" }} /> : null}
          {foilMode !== "none" ? <path d={inner} fill={`url(#${rawId}-glare)`} /> : null}
        </g>
        {shown.motion === "glint" || shown.motion === "award" ? (
          <>
            <path d={inner} fill="none" stroke={honourKind === "month" ? "#c084fc" : "#f5c518"} strokeWidth="9" strokeLinecap="round" className="card-rim-chase card-rim-chase-trail" pathLength="100" strokeDasharray="24 76" />
            <path d={inner} fill="none" stroke="#fff7d6" strokeWidth="3.5" strokeLinecap="round" className="card-rim-chase" pathLength="100" strokeDasharray="8 92" />
          </>
        ) : null}
        {cardLevel === 2 ? (
          <path d={inner} fill="none" stroke="#e8eef6" strokeOpacity="0.62" strokeWidth="1.35" />
        ) : null}
        {cardLevel === 8 ? (
          <>
            <path d={inner} fill="none" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" className="card-rim-chase card-rim-chase-trail" pathLength="100" strokeDasharray="22 78" />
            <path d={inner} fill="none" stroke="#fff7d6" strokeWidth="3" strokeLinecap="round" className="card-rim-chase" pathLength="100" strokeDasharray="8 92" />
          </>
        ) : null}
        {cardLevel === 9 ? (
          <path d={inner} fill="none" stroke={`url(#${rawId}-rainbow)`} strokeWidth="7" strokeLinecap="round" className="card-rim-chase" pathLength="100" strokeDasharray="16 84" />
        ) : null}
        {cardLevel === 10 ? (
          <>
            <path d={inner} fill="none" stroke="#4ade80" strokeWidth="8" strokeLinecap="round" className="card-rim-chase card-rim-chase-trail" pathLength="100" strokeDasharray="20 80" />
            <path d={inner} fill="none" stroke="#fb923c" strokeWidth="3.5" strokeLinecap="round" className="card-rim-chase" pathLength="100" strokeDasharray="8 92" />
          </>
        ) : null}
        {shown.crown ? <Crown /> : null}
        {awardCard ? <AwardTrophy month={honourKind === "month"} /> : null}
      </svg>
      <div className="absolute inset-x-[8%] top-[5.5%] bottom-[5.5%] flex flex-col">
        <p className="sr-only">
          {player.name}. {honour ? `${honourLabel}.` : `Level ${level ?? earned.level}, ${shown.name}.`}
        </p>
        <div className="flex items-start justify-between gap-3">
          <div>
            <img
              src={crest}
              alt=""
              width={48}
              height={48}
              className={`rounded-full bg-white object-contain p-0.5 ${
                shown.badgeRing ? "ring-2 ring-sky-200 shadow-[0_0_12px_rgba(125,211,252,0.95)]" : ""
              } ${mini ? "h-6 w-6" : compact ? "h-8 w-8" : "h-12 w-12"}`}
            />
            <p className={`mt-1 font-black tabular-nums tracking-wide ${mini ? "text-[0.7rem]" : compact ? "text-sm" : "text-lg"}`} style={{ color: chrome, textShadow: "0 1px 2px rgba(0, 0, 0, 0.55)" }}>
              {playerXp(player)} XP
            </p>
            <p className="sr-only">Shirt number {player.number}.</p>
          </div>
          <div className="relative flex flex-col items-end">
            <span
              className={`rounded-full bg-black/35 font-bold uppercase tracking-wide ${mini ? "px-1 py-0.5 text-[0.45rem]" : compact ? "px-1.5 py-0.5 text-[0.5rem]" : "px-2.5 py-1 text-[0.65rem]"}`}
              style={{ color: shown.accent }}
            >
              {player.division}
            </span>
            {!honour && player.mvp > 0 ? <MvpStars count={player.mvp} mini={mini} compact={compact} featured={featured} /> : null}
          </div>
        </div>
        <div className={`relative flex min-h-0 flex-1 items-center justify-center ${mini ? "py-1" : "py-2"}`}>
          <span
            className={`pointer-events-none absolute left-1/2 top-1/2 h-[82%] w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-md ${
              cardLevel === 2
                ? "bg-[radial-gradient(circle,rgba(226,232,240,0.38)_0%,rgba(148,163,184,0.14)_46%,transparent_72%)]"
                : cardLevel === 3
                  ? "bg-[radial-gradient(circle,rgba(147,197,253,0.5)_0%,rgba(59,130,246,0.2)_46%,transparent_72%)]"
                  : "bg-[radial-gradient(circle,rgba(192,132,252,0.42)_0%,rgba(109,40,217,0.16)_46%,transparent_72%)]"
            }`}
            aria-hidden="true"
          />
          {shown.motion === "flames" ? <Flames /> : null}
          <div className="relative z-10 flex h-full w-full items-center justify-center" style={shown.pictureGlow ? { filter: `drop-shadow(0 0 14px ${shown.pictureGlow})` } : undefined}>
            {shown.diamondFrame ? (
              <span className="pointer-events-none absolute left-1/2 top-1/2 h-[86%] w-[72%] -translate-x-1/2 -translate-y-1/2 rotate-45 border-2 border-white shadow-[0_0_14px_rgba(255,255,255,0.85)]" />
            ) : null}
            <FutsalShirt
              number={player.number}
              color={player.shirtColor}
              name={player.name}
              team={kitImage ? undefined : player.team}
              kitImage={kitImage}
              className={shirtClass}
            />
          </div>
        </div>
        <p
          className={`mt-1 truncate text-center font-black uppercase leading-none tracking-wide ${mini ? "text-[0.72rem]" : compact ? "text-base" : featured ? "text-[1.65rem]" : "text-2xl"}`}
          style={{ color: shown.ink }}
        >
          {player.name}
        </p>
        {honour ? null : (
          <p
            className={`mx-auto mt-1.5 w-fit max-w-full truncate rounded-full border bg-black/55 text-center font-black uppercase tracking-[0.12em] ${mini ? "px-1.5 py-0.5 text-[0.5rem]" : compact ? "px-2 py-0.5 text-[0.68rem]" : "px-3 py-1 text-[0.85rem]"}`}
            style={{ color: chrome, borderColor: `${chrome}cc`, textShadow: "0 1px 1px rgba(0, 0, 0, 0.45)" }}
          >
            Level {level ?? earned.level} · {shown.name}
          </p>
        )}
        {player.team ? (
          <p
            className={`mt-0.5 truncate text-center font-semibold uppercase tracking-wide ${mini ? "text-[0.38rem]" : compact ? "text-[0.48rem]" : "text-[0.62rem]"}`}
            style={{ color: shown.ink, opacity: 0.72 }}
          >
            {player.team}
          </p>
        ) : null}
        {honour ? (
          <p
            className={`border-t text-center font-black uppercase leading-tight tracking-[0.14em] ${mini ? "mt-1 mb-0.5 pt-1 text-[0.55rem]" : tight ? "mt-2 mb-1 pt-2 text-sm" : "mt-3 mb-1.5 pt-3 text-xl"}`}
            style={{ color: shown.accent, borderColor: shown.accent }}
          >
            {honourLabel}
          </p>
        ) : null}
        {honour ? null : (
        <dl className={`grid grid-cols-4 ${mini ? "mt-1 gap-0.5" : compact ? "mt-1.5 gap-1" : "mt-2.5 gap-1.5"}`}>
          {headlineStats.map((stat) => (
            <div
              key={stat.key}
              className={`min-w-0 rounded-md border bg-black/35 text-center ${mini ? "px-0.5 py-1" : compact ? "px-0.5 py-1.5" : "px-1 py-2"}`}
              style={{ borderColor: `${chrome}4d` }}
            >
              <StatIcon kind={stat.key} color={chrome} className={`mx-auto ${mini ? "h-2.5 w-2.5" : compact ? "h-3 w-3" : "h-4 w-4"}`} />
              <dd className={`mt-0.5 font-black leading-none tabular-nums text-white ${mini ? "text-sm" : compact ? "text-lg" : featured ? "text-[1.85rem]" : "text-2xl"}`}>
                {player[stat.key]}
              </dd>
              <dt className={`font-bold uppercase tracking-wide ${mini ? "mt-0.5 text-[0.38rem]" : compact ? "mt-0.5 text-[0.48rem]" : "mt-1 text-[0.62rem]"}`} style={{ color: chrome }}>
                {stat.label}
              </dt>
            </div>
          ))}
        </dl>
        )}
        {shown.star && !honour ? (
          <p className={`text-center leading-none ${mini ? "mt-0.5 text-[0.55rem]" : "mt-1 text-sm"}`} style={{ color: shown.accent }} aria-hidden="true">
            ★
          </p>
        ) : null}
      </div>
    </article>
  );

  if (!interactive || reduced || shown.motion === "holo") return card;
  return (
    <Tilt className="w-full max-w-full" tiltMaxAngleX={7} tiltMaxAngleY={7} scale={1.02} transitionSpeed={1400} perspective={900} gyroscope glareEnable={false}>
      {card}
    </Tilt>
  );
}

function TexturePattern({ kind, id }: { kind: Pattern; id: string }) {
  if (kind === "carbon") {
    return (
      <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <path d="M0 0 H7 M0 3.5 H7" stroke="#e89020" strokeOpacity="0.45" strokeWidth="0.8" />
      </pattern>
    );
  }
  if (kind === "brush") {
    return (
      <pattern id={id} width="6" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 1 H6 M0 3 H6" stroke="#f8fafc" strokeOpacity="0.5" strokeWidth="0.7" />
      </pattern>
    );
  }
  if (kind === "crystal") {
    return (
      <pattern id={id} width="22" height="20" patternUnits="userSpaceOnUse">
        <path d="M11 1 L20 7 L16 18 L6 18 L2 7 Z" fill="#7dd3fc" fillOpacity="0.16" stroke="#dbeafe" strokeOpacity="0.35" strokeWidth="0.6" />
      </pattern>
    );
  }
  if (kind === "geo") {
    return (
      <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse">
        <path d="M9 1 L17 9 L9 17 L1 9 Z" fill="none" stroke="#e9d5ff" strokeOpacity="0.45" strokeWidth="0.7" />
      </pattern>
    );
  }
  if (kind === "velvet") {
    return (
      <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
        <path d="M0 2 H10 M0 7 H10" stroke="#fb7185" strokeOpacity="0.4" strokeWidth="1.5" />
        <circle cx="3" cy="4" r="0.7" fill="#fde68a" fillOpacity="0.55" />
      </pattern>
    );
  }
  if (kind === "cracks") {
    return (
      <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M4 2 L10 12 L7 14 L14 22" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="0.7" />
        <path d="M16 4 L20 10 L15 16" fill="none" stroke="#bae6fd" strokeOpacity="0.55" strokeWidth="0.6" />
      </pattern>
    );
  }
  if (kind === "neon") {
    return (
      <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 2 H8" stroke="#22d3ee" strokeOpacity="0.55" strokeWidth="0.8" />
        <path d="M0 6 H8" stroke="#a855f7" strokeOpacity="0.4" strokeWidth="0.7" />
      </pattern>
    );
  }
  if (kind === "foil") {
    return (
      <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <path d="M0 0 H8 M0 4 H8" stroke="#fde68a" strokeOpacity="0.5" strokeWidth="1.15" />
      </pattern>
    );
  }
  if (kind === "bolt") {
    return (
      <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
        <path d="M0 3 H14 M0 10 H14" stroke="#e8fbff" strokeOpacity="0.62" strokeWidth="0.9" />
        <path d="M4 0 V14" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="0.5" />
        <circle cx="8" cy="7" r="0.8" fill="#ffffff" fillOpacity="0.8" />
      </pattern>
    );
  }
  if (kind === "hex") {
    return (
      <pattern id={id} width="18" height="16" patternUnits="userSpaceOnUse">
        <path d="M9 1 L16 5 V12 L9 16 L2 12 V5 Z" fill="#f472b6" fillOpacity="0.08" stroke="#e5e7eb" strokeOpacity="0.5" strokeWidth="0.7" />
      </pattern>
    );
  }
  return (
    <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse">
      <path d="M2 12 L6 4 L9 10 L13 2" fill="none" stroke="#fb923c" strokeOpacity="0.45" strokeWidth="0.8" />
      <path d="M8 14 L11 8 L15 13" fill="none" stroke="#4ade80" strokeOpacity="0.35" strokeWidth="0.7" />
      <circle cx="12" cy="5" r="0.8" fill="#fde68a" fillOpacity="0.7" />
    </pattern>
  );
}

function StatIcon({ kind, className, color }: { kind: (typeof headlineStats)[number]["key"]; className: string; color: string }) {
  if (kind === "games") {
    return (
      <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
        <rect x="3" y="4" width="14" height="13" rx="2" fill="none" stroke={color} strokeWidth="1.6" />
        <path d="M3 8h14M7 3v3M13 3v3" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "goals") {
    return (
      <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
        <circle cx="10" cy="10" r="7" fill="none" stroke={color} strokeWidth="1.6" />
        <path d="M10 5.2 12.4 7l-.9 2.8H8.5L7.6 7 10 5.2Zm-4.2 4.2 1.8 1.2-.4 2.4-2.2.4M14.2 9.4l-1.8 1.2.4 2.4 2.2.4M8.2 14.6h3.6" fill="none" stroke={color} strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "wins") {
    return (
      <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
        <path d="M6 4h8v3.2c0 2.4-1.7 4.3-4 4.3S6 9.6 6 7.2V4Z" fill="none" stroke={color} strokeWidth="1.5" />
        <path d="M6 5.2H4.2c0 2 1 3.2 2.4 3.4M14 5.2h1.8c0 2-1 3.2-2.4 3.4M8 14.2h4M10 11.5v2.7" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path fill={color} d="M10 2.2 12.1 7l5.2.4-4 3.4 1.3 5-4.6-2.8-4.6 2.8 1.3-5-4-3.4 5.2-.4L10 2.2Z" />
    </svg>
  );
}

function MvpStars({ count, mini, compact, featured }: { count: number; mini: boolean; compact: boolean; featured: boolean }) {
  const shown = Math.min(count, 8);
  const size = mini ? "h-2.5 w-2.5" : compact ? "h-3.5 w-3.5" : featured ? "h-5 w-5" : "h-4 w-4";
  return (
    <ul className={`mt-1 flex max-w-[5.5rem] flex-row flex-wrap justify-end ${mini ? "gap-0.5" : "gap-1"}`} aria-label={`${count} MVP ${count === 1 ? "award" : "awards"}`}>
      {Array.from({ length: shown }, (_, index) => (
        <li key={index}>
          <svg viewBox="0 0 20 20" className={`${size} drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]`} aria-hidden="true">
            <path
              fill="#ffe08a"
              stroke="#8a5a12"
              strokeWidth="0.7"
              d="M10 1.4 12.5 7.1 18.6 7.5 13.9 11.6 15.5 17.7 10 14.4 4.5 17.7 6.1 11.6 1.4 7.5 7.5 7.1Z"
            />
          </svg>
        </li>
      ))}
      {count > shown ? <li className={`font-black leading-none text-[#ffe08a] ${mini ? "text-[0.55rem]" : "text-xs"}`}>+{count - shown}</li> : null}
    </ul>
  );
}

function CrystalPattern() {
  return (
    <g fill="#7dd3fc" opacity="0.12">
      <polygon points="70,70 110,48 150,92 96,120" />
      <polygon points="180,60 230,80 214,130 160,108" />
      <polygon points="48,180 90,160 120,210 62,230" />
      <polygon points="200,190 250,170 262,230 198,236" />
      <polygon points="120,250 168,236 176,290 118,286" />
    </g>
  );
}

function GeoPattern() {
  return (
    <g fill="none" stroke="#e9d5ff" strokeOpacity="0.15" strokeWidth="1">
      <path d="M40 40 L260 390 M260 40 L40 390 M150 30 V400 M40 215 H260" />
      <path d="M150 90 l28 16 v32 l-28 16 l-28-16 v-32 z" />
      <path d="M150 250 l22 13 v26 l-22 13 l-22-13 v-26 z" />
    </g>
  );
}

function CrackPattern() {
  return (
    <g fill="none" stroke="#ffffff" strokeOpacity="0.24" strokeWidth="1.2">
      <path d="M78 54 l18 36 l-12 8 l22 40" />
      <path d="M210 70 l-16 28 l20 12 l-8 34" />
      <path d="M60 240 l24 -10 l8 28 l18 -6" />
      <path d="M230 250 l-20 8 l6 22" />
      <path d="M140 300 l10 28 l-16 10" />
    </g>
  );
}

function NeonPattern() {
  return (
    <g fill="none" strokeWidth="1.4">
      <path d="M48 48 H250 M48 382 H250" stroke="#22d3ee" strokeOpacity="0.28" />
      <path d="M48 64 H232 M64 366 H250" stroke="#a855f7" strokeOpacity="0.24" />
      <path d="M54 90 V330" stroke="#22d3ee" strokeOpacity="0.16" />
      <path d="M246 90 V330" stroke="#a855f7" strokeOpacity="0.16" />
    </g>
  );
}

function Beams() {
  return (
    <g fill="#ffffff" opacity="0.1">
      <polygon points="36,36 150,200 70,36" />
      <polygon points="264,36 150,200 230,36" />
      <polygon points="48,360 150,210 90,372" />
      <polygon points="252,360 150,210 214,372" />
    </g>
  );
}

function GoldCorners() {
  return (
    <g fill="#fbbf24">
      <path d="M42 48 h26 l-26 26 z" />
      <path d="M258 48 h-26 l26 26 z" />
      <path d="M42 340 h26 l-26 -26 z" />
      <path d="M258 340 h-26 l26 -26 z" />
    </g>
  );
}

function Sparkles() {
  const dots = [
    [70, 80],
    [220, 96],
    [54, 210],
    [240, 230],
    [150, 300],
    [188, 168],
  ];
  return (
    <g fill="#ffffff">
      {dots.map(([x, y], index) => (
        <circle key={`${x}-${y}`} className="card-sparkle" cx={x} cy={y} r={index % 2 ? 2.2 : 1.5} style={{ animationDelay: `${index * 180}ms` }} />
      ))}
    </g>
  );
}

function GemSparkles() {
  const stars = [
    { x: 58, y: 78, s: 7.5 },
    { x: 228, y: 92, s: 6 },
    { x: 46, y: 196, s: 5.5 },
    { x: 246, y: 214, s: 7 },
    { x: 92, y: 268, s: 5 },
    { x: 198, y: 286, s: 6.5 },
    { x: 168, y: 148, s: 4.5 },
    { x: 118, y: 118, s: 5 },
  ];
  return (
    <g>
      {stars.map((star, index) => (
        <g key={`${star.x}-${star.y}`} transform={`translate(${star.x} ${star.y})`}>
          <g className="card-gem-sparkle" style={{ animationDelay: `${index * 160}ms` }}>
            <path d={`M0 ${-star.s} L${star.s * 0.22} 0 L0 ${star.s} L${-star.s * 0.22} 0 Z`} fill="#e0f2fe" />
            <path d={`M${-star.s} 0 L0 ${star.s * 0.22} L${star.s} 0 L0 ${-star.s * 0.22} Z`} fill="#ffffff" />
          </g>
        </g>
      ))}
    </g>
  );
}

function Crown() {
  return (
    <g transform="translate(236 28)" fill="#fde68a" stroke="#92400e" strokeWidth="0.6">
      <path d="M2 16 L6 6 L12 12 L16 2 L20 12 L26 6 L30 16 Z" />
      <rect x="2" y="16" width="28" height="4" rx="1" />
    </g>
  );
}

function AwardBurst({ month }: { month: boolean }) {
  const stars = [
    [52, 78],
    [92, 54],
    [214, 62],
    [248, 108],
    [64, 168],
    [236, 176],
    [78, 268],
    [222, 286],
    [118, 318],
    [176, 86],
    [148, 58],
    [188, 248],
  ];
  const gold = month ? "#fde68a" : "#fbbf24";
  return (
    <g>
      <ellipse className="card-award-pulse" cx="150" cy="198" rx="78" ry="96" fill={month ? "#c084fc" : "#f59e0b"} opacity="0.18" />
      <ellipse cx="150" cy="198" rx="58" ry="74" fill="none" stroke={gold} strokeWidth="1.4" opacity="0.35" />
      {stars.map(([x, y], index) => (
        <g key={`${x}-${y}`} className="card-award-star" style={{ animationDelay: `${index * 160}ms` }}>
          <polygon
            points={`${x},${y - 5.5} ${x + 1.5},${y - 1.5} ${x + 5.5},${y} ${x + 1.5},${y + 1.5} ${x},${y + 5.5} ${x - 1.5},${y + 1.5} ${x - 5.5},${y} ${x - 1.5},${y - 1.5}`}
            fill={gold}
          />
        </g>
      ))}
    </g>
  );
}

function AwardTrophy({ month }: { month: boolean }) {
  return (
    <g transform="translate(28 24)" fill={month ? "#fde68a" : "#fdba74"} stroke="#92400e" strokeWidth="0.7">
      <path d="M8 4h16v7c0 5-3.4 8.4-8 8.4S8 16 8 11V4Z" />
      <path d="M8 6H4.6c0 3.4 1.6 5.4 3.6 5.8M24 6h3.4c0 3.4-1.6 5.4-3.6 5.8" fill="none" />
      <path d="M13 19.4h6V23h3.4v2.4H9.6V23H13v-3.6Z" />
    </g>
  );
}

function Flames() {
  return (
    <div className="pointer-events-none absolute bottom-[8%] left-1/2 h-24 w-28 -translate-x-1/2" aria-hidden="true">
      <span className="card-flame absolute bottom-0 left-3 h-16 w-6 rounded-full bg-gradient-to-t from-orange-600 via-amber-300 to-transparent" />
      <span className="absolute bottom-0 left-1/2 w-8 -translate-x-1/2">
        <span className="card-flame block h-20 w-8 rounded-full bg-gradient-to-t from-orange-500 via-yellow-200 to-transparent" style={{ animationDelay: "140ms" }} />
      </span>
      <span className="card-flame absolute bottom-0 right-3 h-14 w-5 rounded-full bg-gradient-to-t from-emerald-600 via-lime-300 to-transparent" style={{ animationDelay: "260ms" }} />
    </div>
  );
}
