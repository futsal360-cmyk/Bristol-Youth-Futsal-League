import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "League Tables",
};

export default function LeagueTablesPage() {
  return (
    <section className="mx-auto flex min-h-[50vh] w-full max-w-3xl flex-col justify-center px-5 py-24 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Tables</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">League tables</h1>
      <p className="mt-5 text-lg leading-8 text-muted">
        The Winter League divisions are on the homepage. They have no results yet, so those tables are not ranked. The Autumn League standings are on the results page.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="inline-flex w-fit rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep"
        >
          Winter League
        </Link>
        <Link
          href="/results"
          className="inline-flex w-fit rounded-full border border-line px-5 py-3 text-sm font-semibold text-brand transition hover:border-brand"
        >
          Autumn League tables
        </Link>
      </div>
    </section>
  );
}
