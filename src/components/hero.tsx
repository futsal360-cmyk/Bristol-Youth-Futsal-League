import Link from "next/link";
import { site } from "@/data/site";
import { CourtGraphic } from "@/components/court-graphic";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-brand text-white">
      <div className="pointer-events-none absolute inset-0 opacity-40">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-warm/25 blur-3xl" />
      </div>
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-warm">
            {site.season} · Starts {site.seasonStart}
          </p>
          <h1 className="mt-5 max-w-xl text-4xl font-semibold uppercase leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Bristol Youth Futsal League
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-white/80 sm:text-xl">
            {site.tagline}
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/membership"
              className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-white transition hover:bg-accent-deep"
            >
              Join the League
            </Link>
            <Link
              href="/fixtures"
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/30 px-6 text-base font-semibold text-white transition hover:bg-white/10"
            >
              View Fixtures
            </Link>
            <a
              href={site.shopUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/30 px-6 text-base font-semibold text-white transition hover:bg-white/10"
            >
              Futsal Shoes Shop
            </a>
          </div>
        </div>
        <div className="rounded-[2rem] border border-white/15 bg-white/5 p-4 shadow-2xl shadow-black/20 sm:p-6">
          <CourtGraphic />
        </div>
      </div>
    </section>
  );
}
