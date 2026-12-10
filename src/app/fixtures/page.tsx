import type { Metadata } from "next";
import { LeaguePage } from "@/components/page-band";
import { FixtureList } from "@/components/upcoming-fixtures";

export const metadata: Metadata = {
  title: "Fixtures",
};

export default function FixturesPage() {
  return (
    <LeaguePage>
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Schedule</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Fixtures</h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-white/70">
        The full fixture list will live here. No match dates have been added yet.
      </p>
      <div className="mt-8">
        <FixtureList />
      </div>
    </LeaguePage>
  );
}
