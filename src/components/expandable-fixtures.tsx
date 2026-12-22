"use client";

import { useState, type ReactNode } from "react";

export function ExpandableFixtures({
  soon,
  later,
  laterCount,
}: {
  soon: ReactNode;
  later: ReactNode;
  laterCount: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <ul className="grid gap-4 lg:grid-cols-3">
        {soon}
        {open ? later : null}
      </ul>
      {laterCount > 0 ? (
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-[#1a1204] transition hover:bg-[#f3d48a]"
        >
          {open ? "Show fewer fixtures" : `See ${laterCount} more ${laterCount === 1 ? "fixture" : "fixtures"}`}
        </button>
      ) : null}
    </>
  );
}
