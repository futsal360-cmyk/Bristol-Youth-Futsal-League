import Link from "next/link";
import { site } from "@/data/site";
import { CourtGraphic } from "@/components/court-graphic";
import { ExamplePlayerCard } from "@/components/example-player-card";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-accent text-white">
      <div className="relative mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:py-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-warm">
          {site.season} · Starts {site.seasonStart}
        </p>
        <h1 className="sr-only">Bristol Youth Futsal League</h1>
        <div className="mt-4 grid items-start gap-6 lg:grid-cols-2">
          <ExamplePlayerCard />
          <div className="rounded-[2rem] border border-white/15 bg-white/5 p-3 shadow-2xl shadow-black/20 sm:p-4">
            <CourtGraphic />
          </div>
        </div>
        <p className="mt-4 max-w-lg text-base leading-7 text-white/80 sm:text-lg">
          {site.tagline}
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/fixtures"
              className="inline-flex h-11 items-center justify-center rounded-full border border-white/30 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              View Fixtures
            </Link>
            <a
              href={site.shopUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center rounded-full border border-white/30 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Futsal Shoes Shop
            </a>
        </div>
      </div>
    </section>
  );
}
