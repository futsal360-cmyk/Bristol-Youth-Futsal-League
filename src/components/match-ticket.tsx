import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { DivisionName } from "@/components/division-name";
import { TeamName } from "@/components/team-name";
import { accentInk } from "@/data/team-kits";

function themeStyle(accent?: string | null): CSSProperties | undefined {
  if (!accent) return undefined;
  return { "--club": accent, "--club-ink": accentInk(accent) } as CSSProperties;
}

export function MatchBoard({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] text-white shadow-[0_28px_70px_rgba(0,0,0,0.35)]">
      <div className="h-1.5 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
      {children}
    </div>
  );
}

export function ScorePill({
  children,
  quiet = false,
  champion = false,
}: {
  children: ReactNode;
  quiet?: boolean;
  champion?: boolean;
}) {
  const tone = champion
    ? "bg-[#f0c14a] text-[#241804] ring-2 ring-[#fff1c2]"
    : quiet
      ? "bg-white/10 text-white"
      : "bg-[var(--club,#e89020)] text-[var(--club-ink,#1a1204)]";
  return <p className={`w-fit rounded-full px-3 py-1.5 text-center text-sm font-black tabular-nums ${tone}`}>{children}</p>;
}

export function FixtureTicket({
  ageGroup,
  home,
  away,
  when,
  recordHref,
  recordLabel,
  accent,
  round,
  cancelled = false,
  previewHref,
}: {
  ageGroup: string;
  home: string;
  away: string;
  when: string;
  recordHref?: string;
  recordLabel?: string;
  accent?: string | null;
  round?: string;
  cancelled?: boolean;
  previewHref?: string;
}) {
  return (
    <li style={themeStyle(accent)} className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] text-white shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
      <div className="h-1.5 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[var(--club,#f0b45a)]">
          <DivisionName division={ageGroup} />
        </p>
        <p className={`text-xs font-bold uppercase tracking-[0.16em] ${cancelled ? "text-[#f0b45a]" : "text-white/50"}`}>
          {cancelled ? "Cancelled" : (round ?? "Fixture")}
        </p>
      </div>
      <div className="grid flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-5 py-5">
        <p className="flex justify-end text-base font-semibold">
          <TeamName name={home} className="flex-row-reverse text-right" />
        </p>
        {cancelled || !previewHref ? (
          <p className="rounded-full bg-white/10 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[var(--club,#f0b45a)]">
            {cancelled ? "Off" : "vs"}
          </p>
        ) : (
          <Link
            href={previewHref}
            aria-label={`Match preview, ${home} versus ${away}`}
            className="rounded-full bg-white/10 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[var(--club,#f0b45a)] transition hover:bg-[#f0b45a] hover:text-[#1a1204]"
          >
            vs
          </Link>
        )}
        <p className="text-base font-semibold">
          <TeamName name={away} />
        </p>
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 px-5 py-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/55">{when}</p>
        {!cancelled && recordHref ? <WhoPlayed href={recordHref} label={recordLabel} /> : null}
      </div>
    </li>
  );
}

function WhoPlayed({ href, label = "Edit game" }: { href: string; label?: string }) {
  return (
    <a href={href} className="shrink-0 text-xs font-bold uppercase tracking-[0.14em] text-[var(--club,#ffe08a)]">
      {label}
    </a>
  );
}

export function ResultTicket({
  division,
  status,
  home,
  away,
  score,
  quiet = false,
  meta,
  note,
  camera,
  highlight = false,
  recordHref,
  recordLabel,
  accent,
}: {
  division: string;
  status: string;
  home: string;
  away: string;
  score: ReactNode;
  quiet?: boolean;
  meta: string;
  note?: string;
  camera?: ReactNode;
  highlight?: boolean;
  recordHref?: string;
  recordLabel?: string;
  accent?: string | null;
}) {
  return (
    <li
      style={themeStyle(accent)}
      className={
        highlight
          ? "flex h-full min-h-56 flex-col overflow-hidden rounded-[1.5rem] bg-[#3a2c12] text-white shadow-[0_16px_40px_rgba(240,193,74,0.28)] ring-2 ring-[#f0c14a] lg:col-span-3"
          : "flex h-full min-h-52 flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] text-white shadow-[0_18px_40px_rgba(0,0,0,0.28)]"
      }
    >
      <div className="h-1.5 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <p className={`text-[0.68rem] font-bold uppercase tracking-[0.16em] ${highlight ? "text-[#ffe7a3]" : "text-[var(--club,#f0b45a)]"}`}>
          <DivisionName division={division} />
        </p>
        {highlight ? (
          <p className="rounded-full bg-[#f0c14a] px-3 py-1 text-[0.68rem] font-black uppercase tracking-[0.18em] text-[#241804]">★ Playoff final</p>
        ) : (
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/50">{status}</p>
        )}
      </div>
      <div className="grid flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-5 py-6">
        <p className={`flex justify-end font-semibold ${highlight ? "text-xl sm:text-2xl" : "text-base"}`}>
          <TeamName name={home} className="flex-row-reverse" />
        </p>
        <ScorePill quiet={quiet} champion={highlight}>{score}</ScorePill>
        <p className={`font-semibold ${highlight ? "text-xl sm:text-2xl" : "text-base"}`}>
          <TeamName name={away} />
        </p>
      </div>
      {note ? <p className="px-5 pb-4 text-center text-sm leading-6 text-white/75">{note}</p> : null}
      <div className={`mt-auto flex items-center justify-between gap-3 border-t px-5 py-3 ${highlight ? "border-[#f0c14a]/40" : "border-white/10"}`}>
        <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${highlight ? "text-[#ffe7a3]" : "text-white/55"}`}>{meta}</p>
        <span className="flex items-center gap-3">
          {recordHref ? <WhoPlayed href={recordHref} label={recordLabel} /> : null}
          {camera}
        </span>
      </div>
    </li>
  );
}
