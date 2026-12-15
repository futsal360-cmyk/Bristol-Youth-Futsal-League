import type { ReactNode } from "react";

export function StagePanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] text-white shadow-[0_28px_70px_rgba(0,0,0,0.35)] ${className}`}>
      <div className="h-1 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
      <div className="px-5 py-6 sm:px-8 sm:py-8">{children}</div>
    </div>
  );
}

export function PageHeading({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">{kicker}</p>
      <h1 className="mt-2 text-4xl font-black uppercase tracking-tight text-white sm:text-5xl">{title}</h1>
      {children ? <div className="mt-4 max-w-2xl text-sm leading-6 text-[#9aa6b6]">{children}</div> : null}
    </div>
  );
}

export const fieldClass =
  "mt-2 h-12 w-full rounded-2xl border border-white/15 bg-[#101820] px-4 text-base text-white outline-none focus-visible:ring-2 focus-visible:ring-[#e8b84a]";

export const labelClass = "mt-5 block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]";

export const formPanelClass = "rounded-[1.5rem] border border-white/10 bg-black/25 px-5 py-6 sm:px-6";

export const noticeClass = "mt-5 rounded-2xl border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-4 py-3 text-sm leading-6 text-[#f3d48a]";

export const okNoticeClass = "mt-5 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm leading-6 text-emerald-100";

export const textLinkClass = "font-semibold text-[#f3d48a] underline-offset-4 hover:underline";
