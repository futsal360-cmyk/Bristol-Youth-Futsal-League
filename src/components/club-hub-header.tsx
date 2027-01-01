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
    <header className="club-hero px-4 py-4 sm:px-8 sm:py-7">
      <div className="relative flex items-start justify-between gap-3 sm:gap-5">
        <div className="min-w-0 max-w-2xl">
          <p className="text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-[var(--club,#f0b45a)] sm:text-[0.7rem] sm:tracking-[0.2em]">{eyebrow}</p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-white sm:mt-2 sm:text-5xl">{name}</h1>
          <p className="mt-2 max-w-xl text-sm leading-5 text-white/75 sm:mt-3 sm:leading-6">{detail}</p>
          {actions ? <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-4 sm:gap-3">{actions}</div> : null}
        </div>
        <div className="club-hero-mark shrink-0">
          <ClubIdentity teams={teams} logoUrl={logoUrl} compact />
        </div>
      </div>
    </header>
  );
}
