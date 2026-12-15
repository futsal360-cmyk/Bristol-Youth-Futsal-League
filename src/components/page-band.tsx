import type { CSSProperties, ReactNode } from "react";
import { LeagueWordmark } from "@/components/league-wordmark";
import { accentInk } from "@/data/team-kits";

export function PageBand({
  children,
  width = "max-w-7xl",
  accent = null,
  className = "",
}: {
  children: ReactNode;
  width?: string;
  accent?: string | null;
  className?: string;
}) {
  const style: CSSProperties | undefined = accent
    ? ({
        background: `color-mix(in srgb, ${accent} 18%, #141218)`,
        "--club": accent,
        "--club-ink": accentInk(accent),
      } as CSSProperties)
    : undefined;
  return (
    <section className={`band-a ${className}`.trim()} style={style}>
      <div className={`mx-auto w-full min-w-0 ${width} px-5 py-14 sm:px-8 sm:py-20`}>{children}</div>
    </section>
  );
}

export function LeaguePage({
  children,
  width = "max-w-7xl",
}: {
  children: ReactNode;
  width?: string;
}) {
  return (
    <>
      <LeagueWordmark className="block w-full" />
      <PageBand width={width} className="seniors-stage">{children}</PageBand>
    </>
  );
}
