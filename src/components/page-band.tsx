import type { ReactNode } from "react";
import { LeagueWordmark } from "@/components/league-wordmark";

export function PageBand({
  children,
  width = "max-w-7xl",
}: {
  children: ReactNode;
  width?: string;
}) {
  return (
    <section className="band-a">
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
      <PageBand width={width}>{children}</PageBand>
    </>
  );
}
