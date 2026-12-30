"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CabinetAward, Medal } from "@/data/senior-awards";

const iconPaths: Record<string, string> = {
  "player-of-the-term": "M16 6l2.2 4.6 5 .7-3.6 3.5.9 5.1L16 17.5 11.5 19.9l.9-5.1L8.8 11.3l5-.7z",
  "player-of-the-month": "M16 6l2.2 4.6 5 .7-3.6 3.5.9 5.1L16 17.5 11.5 19.9l.9-5.1L8.8 11.3l5-.7z",
  "rising-star": "M7 22l6-6 4 4 8-9M18 11h7v7",
  "playmaker-progress": "M6 22c6-2 8-10 20-12M22 6l4 4-4 4",
  "skill-progression": "M6 24V16M14 24V10M22 24V6M26 24H4",
  "defensive-development": "M16 5l9 4v7c0 5-3.6 8.4-9 10-5.4-1.6-9-5-9-10V9z",
  "game-changer": "M18 4L8 18h7l-1 10 10-14h-7z",
  "complete-player": "M16 6l2.4 5 5.6.8-4 3.9 1 5.5L16 18.6 10.9 21.2l1-5.5-4-3.9 5.6-.8z",
  "top-performer": "M16 6a10 10 0 100 20 10 10 0 000-20zM16 12a4 4 0 100 8 4 4 0 000-8z",
  "passing-maestro": "M8 20c4-8 12-8 16 0M10 14h12M16 8v4",
  "one-v-one": "M8 22v-4a3 3 0 016 0v4M18 22v-4a3 3 0 016 0v4M11 10a2 2 0 110-4 2 2 0 010 4zM21 10a2 2 0 110-4 2 2 0 010 4z",
  "dribble-king": "M10 22c1-4 2-4 3-8s1-4 3-4 2 0 3 4 2 4 3 8M12 8c2 1 6 1 8 0",
  "clean-operator": "M8 17l5 5 11-12",
  "decision-maker": "M8 22h16M10 22V12h5l1-4 1 4h5v10",
  "mr-reliable": "M8 20h16M10 20V10a6 6 0 0112 0v10M16 8V5",
  "iron-man": "M10 22V12h12v10M12 12V8h8v4M16 16v3",
  "golden-boot": "M11 8h10l1 8H10zM9 20h14v3H9zM13 8V5h6v3",
  "defensive-wall": "M7 22V10h18v12M7 15h18M12 10v5M20 15v5",
  "ball-winner": "M16 7a9 9 0 100 18 9 9 0 000-18zM12 14h8M16 10v8",
  development: "M7 22l6-6 4 4 8-9M18 11h7v7",
  performance: "M18 4L8 18h7l-1 10 10-14h-7z",
  technical: "M8 20c4-8 12-8 16 0M10 14h12M16 8v4",
  efficiency: "M8 17l5 5 11-12",
  reliability: "M8 20h16M10 20V10a6 6 0 0112 0v10M16 8V5",
  skills: "M11 8h10l1 8H10zM9 20h14v3H9zM13 8V5h6v3",
};

export function AwardIcon({ id, stroke = "#e8b84a" }: { id: string; stroke?: string }) {
  if (id === "player-of-the-term" || id === "player-of-the-month") {
    return (
      <svg viewBox="0 0 32 32" className="h-8 w-8 drop-shadow-[0_0_8px_rgba(125,214,255,0.9)]" aria-hidden="true">
        <defs>
          <linearGradient id="potm-shine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="36%" stopColor="#9aefff" />
            <stop offset="100%" stopColor="#3b6dff" />
          </linearGradient>
        </defs>
        <path d="M16 3.5l2.8 6.6 7.1.7-5.4 4.6 1.7 6.9L16 18.8l-6.2 3.5 1.7-6.9-5.4-4.6 7.1-.7z" fill="url(#potm-shine)" />
        <path d="M12.2 8.2c1.4 1.5 1.8 2.4.3 4.2" fill="none" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
      <path d={iconPaths[id] ?? iconPaths["top-performer"]} fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const medalFace: Record<Medal, { background: string; shine: string; icon: string; label: string }> = {
  gold: {
    background: "radial-gradient(circle at 30% 22%, #fff6d2 0%, #f0c14a 38%, #a56b16 72%, #6d430c 100%)",
    shine: "rgba(255, 248, 220, 0.72)",
    icon: "#3a2508",
    label: "1st",
  },
  silver: {
    background: "radial-gradient(circle at 30% 22%, #ffffff 0%, #d5dee8 40%, #8b97a6 74%, #4e5966 100%)",
    shine: "rgba(255, 255, 255, 0.8)",
    icon: "#1c2633",
    label: "2nd",
  },
  bronze: {
    background: "radial-gradient(circle at 30% 22%, #ffe0c4 0%, #e08a45 40%, #a45322 74%, #5c2c10 100%)",
    shine: "rgba(255, 228, 204, 0.7)",
    icon: "#3a1c0c",
    label: "3rd",
  },
};

function awardKey(award: CabinetAward) {
  return `${award.periodKey}-${award.id}`;
}

export function AwardsCabinet({ awards }: { awards: CabinetAward[] }) {
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ left: number; top: number; below: boolean } | null>(null);
  const openAward = awards.find((award) => awardKey(award) === openKey) ?? null;

  function placeMenu(button: HTMLElement) {
    const rect = button.getBoundingClientRect();
    const below = rect.top < 180;
    setMenu({
      left: Math.min(Math.max(12, rect.left), window.innerWidth - 220),
      top: below ? rect.bottom + 8 : rect.top - 8,
      below,
    });
  }

  useEffect(() => {
    if (!openKey) return;
    const close = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("button[aria-expanded]")) return;
      if (target.closest("[data-award-menu]")) return;
      setOpenKey(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenKey(null);
    };
    const onReposition = () => {
      const button = rootRef.current?.querySelector<HTMLElement>(`button[aria-expanded="true"]`);
      if (button) placeMenu(button);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onReposition, true);
    window.addEventListener("resize", onReposition);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onReposition, true);
      window.removeEventListener("resize", onReposition);
    };
  }, [openKey]);

  if (awards.length === 0) {
    return <p className="mt-5 text-sm leading-6 text-[#9aa6b6]">No top-three award for this team yet.</p>;
  }

  return (
    <div ref={rootRef} className="award-cabinet mt-5">
      <h2 className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e8b84a]">My awards cabinet</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {awards.map((award) => {
          const face = medalFace[award.medal];
          const key = awardKey(award);
          const open = openKey === key;
          return (
            <li key={key} className="relative">
              <button
                type="button"
                className="award-badge relative grid h-12 w-12 place-items-center overflow-hidden rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.7),inset_0_-3px_5px_rgba(0,0,0,0.35),0_8px_14px_rgba(0,0,0,0.28)] transition hover:brightness-110"
                style={{ background: face.background }}
                aria-label={`${award.title}, ${face.label}`}
                aria-expanded={open}
                aria-controls={open ? menuId : undefined}
                onClick={(event) => {
                  placeMenu(event.currentTarget);
                  setOpenKey((current) => (current === key ? null : key));
                }}
              >
                <span
                  className="pointer-events-none absolute inset-0 opacity-50"
                  style={{ backgroundImage: "repeating-linear-gradient(118deg, transparent 0 2px, rgba(255,255,255,0.28) 2px 3px)" }}
                />
                <span className="pointer-events-none absolute inset-x-1 top-1 h-1/2 rounded-t-xl" style={{ background: `linear-gradient(${face.shine}, transparent)` }} />
                <span className="relative">
                  <AwardIcon id={award.id} stroke={face.icon} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {openAward && menu
        ? createPortal(
            <div
              id={menuId}
              data-award-menu=""
              role="tooltip"
              className={`fixed z-[60] w-max max-w-[14rem] rounded-xl border border-white/15 bg-[#2c2540] px-3 py-2 text-left shadow-lg ${menu.below ? "" : "-translate-y-full"}`}
              style={{ left: menu.left, top: menu.top }}
            >
              <span className="block text-xs font-black text-white">{openAward.title}</span>
              <span className="mt-0.5 block text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[#f3d48a]">
                {medalFace[openAward.medal].label}
                {openAward.period ? ` · ${openAward.period}` : ""}
              </span>
              {openAward.stat ? <span className="mt-1 block text-xs text-[#c5d0dc]">{openAward.stat}</span> : null}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
