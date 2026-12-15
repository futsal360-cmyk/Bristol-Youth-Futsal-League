"use client";

import Link from "next/link";
import { useState } from "react";
import { matchRatingColor, matchRatingText } from "@/data/senior-ratings";

export type SeniorTableColumn = {
  key: string;
  label: string;
  score: boolean;
  digits?: number;
};

export type SeniorTableRow = {
  player: string;
  href: string;
  highlight: boolean;
  values: Record<string, number | null>;
};

type Sort = {
  key: string;
  direction: "desc" | "asc";
};

function scoreColor(value: number) {
  if (value >= 85) return "#3ddc6a";
  if (value >= 78) return "#8fd14f";
  if (value >= 72) return "#e6c15a";
  if (value >= 60) return "#e08a3c";
  return "#e05a4f";
}

function byName(left: SeniorTableRow, right: SeniorTableRow) {
  return left.player.localeCompare(right.player, "en", { sensitivity: "base" });
}

export function SeniorPlayerTable({
  columns,
  rows,
  notice,
  sortable,
  linked = true,
}: {
  columns: SeniorTableColumn[];
  rows: SeniorTableRow[];
  notice: string | null;
  sortable: boolean;
  linked?: boolean;
}) {
  const [sort, setSort] = useState<Sort | null>(null);
  const ordered = [...rows];
  if (sort) {
    const column = sort;
    ordered.sort((left, right) => {
      const leftValue = left.values[column.key];
      const rightValue = right.values[column.key];
      if (leftValue === null && rightValue === null) return byName(left, right);
      if (leftValue === null) return 1;
      if (rightValue === null) return -1;
      const difference = column.direction === "desc" ? rightValue - leftValue : leftValue - rightValue;
      return difference === 0 ? byName(left, right) : difference;
    });
  } else {
    ordered.sort(byName);
  }

  function choose(key: string) {
    setSort((current) => {
      if (current?.key !== key) return { key, direction: "desc" };
      if (current.direction === "desc") return { key, direction: "asc" };
      return null;
    });
  }

  return (
    <div className="mt-4 overflow-hidden rounded-[1.75rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] shadow-[0_28px_70px_rgba(0,0,0,0.35)]">
      <div className="h-1 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
      <div className="overflow-x-auto">
      <table className={`${sortable ? "min-w-[1080px]" : "min-w-[760px]"} w-full border-collapse text-left text-sm text-[#e7edf4]`}>
        <thead className="text-[0.65rem] uppercase tracking-[0.14em] text-[#8ea0b5]">
          <tr className="border-b border-white/10">
            <th scope="col" className="px-4 py-3 font-bold" aria-sort={sort ? "none" : "ascending"}>
              Player
            </th>
            {columns.map((column) => {
              const active = sort?.key === column.key;
              const label = column.score ? `${column.label} score` : column.label;
              return (
                <th
                  key={column.key}
                  scope="col"
                  className="px-4 py-3 font-bold"
                  aria-sort={active ? (sort.direction === "desc" ? "descending" : "ascending") : "none"}
                >
                  {sortable ? (
                    <button
                      type="button"
                      onClick={() => choose(column.key)}
                      className={`inline-flex items-center gap-1 text-left font-bold ${active ? "text-[#f3d48a]" : "text-[#8ea0b5] hover:text-white"}`}
                      aria-label={
                        active && sort.direction === "desc"
                          ? `${label}, highest first. Show the lowest first`
                          : active
                            ? `${label}, lowest first. Return to name order`
                            : `Sort ${label} by the highest`
                      }
                    >
                      {column.label}
                      {active ? <span aria-hidden="true">{sort.direction === "desc" ? "↓" : "↑"}</span> : null}
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {notice ? (
            <tr>
              <td colSpan={columns.length + 1} className="px-4 py-4 text-[#f3d48a]">
                {notice}
              </td>
            </tr>
          ) : null}
          {ordered.map((row) => (
            <tr
              key={row.player}
              className={`border-t border-white/10 ${row.highlight ? "bg-[#e8b84a]/10" : "even:bg-white/[0.03]"}`}
            >
              <th scope="row" className="px-4 py-3 font-semibold text-white">
                {linked ? (
                  <Link
                    href={row.href}
                    className="text-white underline decoration-[#e8b84a]/50 underline-offset-4 hover:decoration-[#e8b84a]"
                  >
                    {row.player}
                  </Link>
                ) : (
                  row.player
                )}
              </th>
              {columns.map((column) => {
                const value = row.values[column.key];
                return (
                  <td key={column.key} className={`px-4 py-3 tabular-nums ${column.key === "overall" ? "text-lg" : ""}`}>
                    {value === null ? (
                      "—"
                    ) : column.digits ? (
                      <span className="font-black tabular-nums" style={{ color: matchRatingColor(value) }}>
                        {matchRatingText(value)}
                      </span>
                    ) : column.score ? (
                      <span className="font-black tabular-nums" style={{ color: scoreColor(value) }}>
                        {value}
                      </span>
                    ) : (
                      value
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
