import type { Metadata } from "next";
import Link from "next/link";
import { LeaguePage } from "@/components/page-band";

export const metadata: Metadata = {
  title: "League Tables",
};

export default function LeagueTablesPage() {
  return (
    <LeaguePage width="max-w-3xl">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Tables</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">League tables</h1>
      <p className="mt-5 text-lg leading-8 text-white/70">
        The Winter League divisions are on the homepage. They have no results yet, so those tables are not ranked. The Autumn League standings are on the results page.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="btn"
        >
          Winter League
        </Link>
        <Link
          href="/results"
          className="inline-flex h-12 items-center justify-center rounded-full border border-white/20 px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:border-white"
        >
          Autumn League tables
        </Link>
      </div>
    </LeaguePage>
  );
}
