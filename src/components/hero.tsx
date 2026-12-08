import Link from "next/link";
import { site } from "@/data/site";
import { CourtGraphic } from "@/components/court-graphic";
import { ExamplePlayerCard } from "@/components/example-player-card";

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
          <h1 className="sr-only">Bristol Youth Futsal League</h1>
          <p className="mt-4 max-w-lg text-lg leading-8 text-white/80 sm:text-xl">
            {site.tagline}
          </p>
          <div className="mt-8 grid max-w-lg gap-3">
            <Link
              href="/login"
              className="rounded-2xl border border-white/20 bg-white/10 px-5 py-4 transition hover:bg-white/15"
            >
              <span className="block text-base font-semibold">Club login</span>
              <span className="mt-1 block text-sm text-white/75">Free. Coaches sign in, or register their club.</span>
            </Link>
            <Link
              href="/login/player"
              className="rounded-2xl border border-white/20 bg-white/10 px-5 py-4 transition hover:bg-white/15"
            >
              <span className="block text-base font-semibold">Player login</span>
              <span className="mt-1 block text-sm text-white/75">For a parent who already has a membership.</span>
            </Link>
            <Link
              href="/membership"
              className="rounded-2xl bg-accent px-5 py-4 transition hover:bg-accent-deep"
            >
              <span className="block text-base font-semibold">New Membership</span>
              <span className="mt-1 block text-sm text-white/85">£5. Parents register a player and pay by card.</span>
            </Link>
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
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
          <ExamplePlayerCard />
        </div>
        <div className="rounded-[2rem] border border-white/15 bg-white/5 p-4 shadow-2xl shadow-black/20 sm:p-6">
          <CourtGraphic />
        </div>
      </div>
    </section>
  );
}
