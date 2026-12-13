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
}: {
  columns: SeniorTableColumn[];
  rows: SeniorTableRow[];
  notice: string | null;
  sortable: boolean;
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
    <div className="seniors-panel mt-4 card">
      <div className="overflow-x-auto">
      <table className={`${sortable ? "min-w-[1080px]" : "min-w-[760px]"} w-full border-collapse text-left text-sm text-[#0b1016]`}>
        <thead className="bg-[#5c2d91] text-white">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold" aria-sort={sort ? "none" : "ascending"}>
              Player
            </th>
            {columns.map((column) => {
              const active = sort?.key === column.key;
              const label = column.score ? `${column.label} score` : column.label;
              return (
                <th
                  key={column.key}
                  scope="col"
                  className="px-4 py-3 font-semibold"
                  aria-sort={active ? (sort.direction === "desc" ? "descending" : "ascending") : "none"}
                >
                  {sortable ? (
                    <button
                      type="button"
                      onClick={() => choose(column.key)}
                      className={`inline-flex items-center gap-1 text-left font-semibold ${active ? "text-[#f0b45a]" : "text-white"}`}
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
              <td colSpan={columns.length + 1} className="px-4 py-4 text-amber-950">
                {notice}
              </td>
            </tr>
          ) : null}
          {ordered.map((row) => (
            <tr
              key={row.player}
              className={`border-t border-[#5c2d91]/15 ${row.highlight ? "bg-[#5c2d91]/10" : "even:bg-white/35"}`}
            >
              <th scope="row" className="px-4 py-3 font-semibold text-foreground">
                <Link
                  href={row.href}
                  className="text-brand underline decoration-brand/40 underline-offset-4 hover:decoration-brand"
                >
                  {row.player}
                </Link>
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
