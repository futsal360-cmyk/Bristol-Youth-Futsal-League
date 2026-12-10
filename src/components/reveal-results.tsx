"use client";

import { Children, useState, type ReactNode } from "react";

export function RevealResults({ children, limit = 4 }: { children: ReactNode; limit?: number }) {
  const [open, setOpen] = useState(false);
  const items = Children.toArray(children);
  const visible = open ? items : items.slice(0, limit);
  const earlier = items.length - limit;

  return (
    <>
      <ul className="mt-4 grid gap-4 lg:grid-cols-2">{visible}</ul>
      {earlier > 0 ? (
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="mt-4 text-sm font-semibold text-[var(--club,#f0b45a)] underline-offset-4 hover:underline"
        >
          {open ? "Show the latest 4" : `Show ${earlier} earlier ${earlier === 1 ? "game" : "games"}`}
        </button>
      ) : null}
    </>
  );
}
