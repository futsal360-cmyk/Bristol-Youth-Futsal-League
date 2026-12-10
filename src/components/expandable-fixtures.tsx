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
        <button type="button" onClick={() => setOpen((current) => !current)} className="btn mt-6">
          {open ? "Show the next month" : `See ${laterCount} more ${laterCount === 1 ? "fixture" : "fixtures"}`}
        </button>
      ) : null}
    </>
  );
}
