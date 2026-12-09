import type { Metadata } from "next";
import { FixtureList } from "@/components/upcoming-fixtures";

export const metadata: Metadata = {
  title: "Fixtures",
};

export default function FixturesPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Schedule</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand sm:text-5xl">Fixtures</h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-muted">
        The full fixture list will live here. No match dates have been added yet.
      </p>
      <div className="mt-8">
        <FixtureList />
      </div>
    </section>
  );
}
