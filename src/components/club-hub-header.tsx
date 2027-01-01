import type { ReactNode } from "react";
import { ClubIdentity } from "@/components/club-match-centre";

export function ClubHubHeader({
  eyebrow,
  name,
  detail,
  teams,
  logoUrl = null,
  actions,
}: {
  eyebrow: string;
  name: string;
  detail: string;
  teams: string[];
  logoUrl?: string | null;
  actions?: ReactNode;
}) {
  return (
    <header className="club-hero px-5 py-6 sm:px-8 sm:py-7">
      <div className="relative flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0 max-w-2xl">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[var(--club,#f0b45a)]">{eyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-5xl">{name}</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">{detail}</p>
          {actions ? <div className="mt-4 flex flex-wrap items-center gap-3">{actions}</div> : null}
        </div>
        <div className="club-hero-mark">
          <ClubIdentity teams={teams} logoUrl={logoUrl} compact />
        </div>
      </div>
    </header>
  );
}
