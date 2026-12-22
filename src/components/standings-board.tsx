import type { ReactNode } from "react";
import { teamCrest } from "@/components/futsal-shirt";
import { teamPageHref } from "@/lib/team-page";

export function StandingsBoard({
  title,
  aside,
  note,
  children,
}: {
  title: ReactNode;
  aside?: ReactNode;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] text-white shadow-[0_28px_70px_rgba(0,0,0,0.35)]">
      <div className="h-1.5 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
      <div className="flex flex-col gap-3 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-lg font-black uppercase tracking-wide">{title}</p>
        {aside}
      </div>
      <div className="overflow-x-auto">{children}</div>
      {note ? <p className="border-t border-white/10 px-5 py-3 text-xs leading-5 text-white/55">{note}</p> : null}
    </div>
  );
}

export function PositionBadge({ position }: { position: number | string }) {
  const tone =
    position === 1
      ? "bg-[#f0c14a] text-[#241804]"
      : position === 2
        ? "bg-[#ececec] text-[#1c1c1c]"
        : position === 3
          ? "bg-[#d4894a] text-[#241804]"
          : "bg-white/10 text-white";
  return (
    <span className={`inline-flex h-8 min-w-8 items-center justify-center rounded-full px-1 text-sm font-black tabular-nums ${tone}`}>
      {position}
    </span>
  );
}

export function PointsMark({ value }: { value: number }) {
  return (
    <span className="inline-flex min-w-9 items-center justify-center rounded-full bg-[var(--club,#e89020)] px-2 py-1 text-sm font-black tabular-nums text-[var(--club-ink,#1a1204)]">
      {value}
    </span>
  );
}

export const standingsTableClass = "min-w-[720px] w-full border-collapse text-left text-sm text-white";
export const standingsHeadClass = "text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[var(--club,#f0b45a)]";
export const standingsRowClass = "border-t border-white/10";

const topTwoDivisions = new Set(["u12", "under 12s", "u13 green", "under 13 green", "u12/13s gold", "u15 green", "u15.16s"]);

export function playoffPlaces(division: string) {
  return topTwoDivisions.has(division.trim().toLowerCase()) ? 2 : 4;
}

export function standingRowClass(position: number | string, division: string) {
  const places = playoffPlaces(division);
  const inPlayoff = typeof position === "number" && position >= 1 && position <= places;
  const wash = inPlayoff ? " bg-[color-mix(in_srgb,var(--club,#e89020)_22%,transparent)]" : "";
  const cutoff = inPlayoff && position === places ? " shadow-[inset_0_-3px_0_var(--club,#e89020)]" : "";
  return `${standingsRowClass}${wash}${cutoff}`;
}

export function playoffNote(division: string) {
  const places = playoffPlaces(division);
  return `Shaded rows are the playoff places. This division qualifies the top ${places}.`;
}
export const standingsCellClass = "px-4 py-3 text-center tabular-nums text-white/75";

export function differenceClass(value: number) {
  if (value > 0) return "px-4 py-3 text-center font-semibold tabular-nums text-[#f0c14a]";
  if (value < 0) return "px-4 py-3 text-center font-semibold tabular-nums text-white/45";
  return "px-4 py-3 text-center font-semibold tabular-nums text-white/75";
}

const columnLabels: Record<string, string> = {
  Pos: "Position",
  Team: "Team",
  Division: "Division",
  P: "Played",
  W: "Won",
  D: "Drawn",
  L: "Lost",
  GD: "Goal difference",
  Pts: "Points",
};

export function StandingsHead({ columns }: { columns: string[] }) {
  return (
    <tr className={standingsHeadClass}>
      {columns.map((heading) => (
        <th
          key={heading}
          scope="col"
          aria-label={columnLabels[heading] ?? heading}
          className={`px-4 py-3 ${heading === "Team" || heading === "Division" ? "text-left" : "text-center"}`}
        >
          {heading}
        </th>
      ))}
    </tr>
  );
}

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export function positionBadgeHtml(position: number | string) {
  const tone =
    position === 1
      ? "bg-[#f0c14a] text-[#241804]"
      : position === 2
        ? "bg-[#ececec] text-[#1c1c1c]"
        : position === 3
          ? "bg-[#d4894a] text-[#241804]"
          : "bg-white/10 text-white";
  return `<span class="inline-flex h-8 min-w-8 items-center justify-center rounded-full px-1 text-sm font-black tabular-nums ${tone}">${escapeHtml(String(position))}</span>`;
}

export function pointsMarkHtml(value: number) {
  return `<span class="inline-flex min-w-9 items-center justify-center rounded-full bg-[var(--club,#e89020)] px-2 py-1 text-sm font-black tabular-nums text-[var(--club-ink,#1a1204)]">${value}</span>`;
}

export function teamCellHtml(name: string, champion: boolean) {
  const crest = teamCrest(name);
  const img = crest
    ? `<img src="${crest}" alt="" width="24" height="24" class="h-6 w-6 shrink-0 object-contain"/>`
    : "";
  const trophy = champion
    ? `<svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0" role="img" aria-label="Playoff final winners"><path fill="#e8a317" d="M7 3h10v2h3.2A2.8 2.8 0 0 1 18 9.6 6.2 6.2 0 0 1 13.2 14H13a4 4 0 0 1-2 .8V17h4v2H9v-2h4v-2.2A4 4 0 0 1 11 14h-.2A6.2 6.2 0 0 1 6 9.6 2.8 2.8 0 0 1 3.8 5H7V3zm0 4H5.5A1.2 1.2 0 0 0 6.6 8.4c.3.5.7.8 1.2 1 .1-.7.2-1.5.2-2.4zm10 0c0 .9.1 1.7.2 2.4.5-.2.9-.5 1.2-1A1.2 1.2 0 0 0 18.5 7H17z"/></svg>`
    : "";
  const inner = `${img}<span class="min-w-0">${escapeHtml(name)}</span>${trophy}`;
  const href = teamPageHref(name);
  if (!href) return `<span class="inline-flex max-w-full items-center gap-2">${inner}</span>`;
  return `<a href="${escapeHtml(href)}" class="inline-flex max-w-full items-center gap-2 rounded-md underline-offset-4 hover:underline">${inner}</a>`;
}

export function standingsTableHtml({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: { className: string; cells: { html: string; className: string }[] }[];
}) {
  const head = columns
    .map((heading) => {
      const align = heading === "Team" || heading === "Division" ? "text-left" : "text-center";
      const label = escapeHtml(columnLabels[heading] ?? heading);
      return `<th scope="col" aria-label="${label}" class="px-4 py-3 ${align}">${escapeHtml(heading)}</th>`;
    })
    .join("");
  const body = rows
    .map((row) => {
      const cells = row.cells.map((cell) => `<td class="${cell.className}">${cell.html}</td>`).join("");
      return `<tr class="${row.className}">${cells}</tr>`;
    })
    .join("");
  return `<table class="${standingsTableClass}"><caption class="sr-only">${escapeHtml(caption)}</caption><thead><tr class="${standingsHeadClass}">${head}</tr></thead><tbody>${body}</tbody></table>`;
}
