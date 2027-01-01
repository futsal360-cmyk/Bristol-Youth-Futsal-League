import type { CSSProperties, ReactNode } from "react";
import { accentInk } from "@/data/team-kits";

export function PageBand({
  children,
  width = "max-w-7xl",
  accent = null,
  className = "",
  tone,
}: {
  children: ReactNode;
  width?: string;
  accent?: string | null;
  className?: string;
  tone?: "club";
}) {
  const club = tone === "club";
  const style: CSSProperties | undefined = accent || club
    ? ({
        ...(accent && !club ? { background: `color-mix(in srgb, ${accent} 18%, #141218)` } : {}),
        "--club": accent ?? "#f0b45a",
        "--club-ink": accentInk(accent ?? "#f0b45a"),
      } as CSSProperties)
    : undefined;
  return (
    <section className={`band-a ${club ? "club-hub" : ""} ${className}`.trim()} style={style}>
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
  return <PageBand width={width} className="seniors-stage">{children}</PageBand>;
}
