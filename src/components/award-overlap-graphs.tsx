import Link from "next/link";
import { overlapRegionLabel, type OverlapGraph, type OverlapPlayer } from "@/data/award-overlaps";
import { seniorPortrait } from "@/data/senior-profiles";
import { seniorBySlug, seniorSlug } from "@/data/seniors";

const circleTone = [
  { fill: "rgba(125, 255, 168, 0.16)", stroke: "#7dffa8", label: "#b8ffd0" },
  { fill: "rgba(196, 181, 253, 0.18)", stroke: "#c4b5fd", label: "#ddd6fe" },
  { fill: "rgba(232, 184, 74, 0.16)", stroke: "#e8b84a", label: "#f3d48a" },
] as const;

const regionSpot: Record<string, { left: string; top: string }> = {
  "100": { left: "21%", top: "37%" },
  "010": { left: "79%", top: "37%" },
  "001": { left: "50%", top: "75%" },
  "110": { left: "50%", top: "32%" },
  "101": { left: "34%", top: "53%" },
  "011": { left: "66%", top: "53%" },
  "111": { left: "50%", top: "48%" },
};

function regionKey(circles: [boolean, boolean, boolean]) {
  return circles.map((on) => (on ? "1" : "0")).join("");
}

function shortName(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0] ?? name;
  return `${parts[0]} ${parts[parts.length - 1]?.[0] ?? ""}`.trim();
}

function Face({ name }: { name: string }) {
  const image = seniorPortrait(name);
  if (image) {
    return <img src={image} alt="" width={28} height={28} loading="lazy" className="h-6 w-6 rounded-full object-cover object-top ring-1 ring-white/25 sm:h-7 sm:w-7" />;
  }
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("");
  return <span className="grid h-6 w-6 place-items-center rounded-full bg-white/10 text-[0.55rem] font-black text-white ring-1 ring-white/20 sm:h-7 sm:w-7 sm:text-[0.6rem]">{initials}</span>;
}

function PlayerChip({
  player,
  linked,
  team,
}: {
  player: OverlapPlayer;
  linked: boolean;
  team?: string;
}) {
  const label = shortName(player.name);
  const title = `${player.name}: ${player.values.join(" · ")}`;
  const body = (
    <>
      <Face name={player.name} />
      <span className="max-w-[3.3rem] truncate text-center text-[0.58rem] font-bold leading-3 text-white sm:max-w-[4.6rem] sm:text-[0.62rem]">{label}</span>
    </>
  );
  if (!linked || !seniorBySlug(seniorSlug(player.name))) {
    return (
      <span className="flex w-[3.1rem] flex-col items-center gap-0.5 sm:w-[3.4rem]" title={title}>
        {body}
      </span>
    );
  }
  const href = team ? `/seniors/${seniorSlug(player.name)}?team=${team}` : `/seniors/${seniorSlug(player.name)}`;
  return (
    <Link href={href} className="flex w-[3.1rem] flex-col items-center gap-0.5 hover:brightness-110 sm:w-[3.4rem]" title={title}>
      {body}
    </Link>
  );
}

function OverlapDiagram({ graph, linked, team }: { graph: OverlapGraph; linked: boolean; team?: string }) {
  const grouped = new Map<string, OverlapPlayer[]>();
  for (const player of graph.players) {
    const key = regionKey(player.circles);
    grouped.set(key, [...(grouped.get(key) ?? []), player]);
  }
  const centre = grouped.get("111") ?? [];

  return (
    <div>
      <div className="relative mx-auto aspect-[5/5.6] w-full max-w-[34rem]">
        <svg viewBox="0 0 560 630" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <text x="36" y="36" fill={circleTone[0].label} fontSize="16" fontWeight="800">
            {graph.metrics[0].label}
          </text>
          <text x="36" y="54" fill="rgba(255,255,255,0.55)" fontSize="11">
            {graph.metrics[0].unit}
          </text>
          <text x="524" y="36" textAnchor="end" fill={circleTone[1].label} fontSize="16" fontWeight="800">
            {graph.metrics[1].label}
          </text>
          <text x="524" y="54" textAnchor="end" fill="rgba(255,255,255,0.55)" fontSize="11">
            {graph.metrics[1].unit}
          </text>
          <circle cx="200" cy="250" r="132" fill={circleTone[0].fill} stroke={circleTone[0].stroke} strokeWidth="2.2" />
          <circle cx="360" cy="250" r="132" fill={circleTone[1].fill} stroke={circleTone[1].stroke} strokeWidth="2.2" />
          <circle cx="280" cy="378" r="132" fill={circleTone[2].fill} stroke={circleTone[2].stroke} strokeWidth="2.2" />
          <text x="280" y="590" textAnchor="middle" fill={circleTone[2].label} fontSize="16" fontWeight="800">
            {graph.metrics[2].label}
          </text>
          <text x="280" y="608" textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="11">
            {graph.metrics[2].unit}
          </text>
        </svg>
        {graph.players.length === 0 ? (
          <p className="absolute inset-x-8 top-[42%] text-center text-sm leading-6 text-[#9aa6b6]">{graph.empty ?? "Nobody is in the top quarter yet."}</p>
        ) : (
          Object.entries(regionSpot).map(([key, spot]) => {
            const players = grouped.get(key) ?? [];
            if (players.length === 0) return null;
            return (
              <div
                key={key}
                className={`absolute flex max-w-[8.4rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-1 ${players.length > 1 ? "flex-col sm:flex-row sm:flex-wrap" : ""}`}
                style={{ left: spot.left, top: spot.top }}
              >
                {players.map((player) => (
                  <PlayerChip key={player.name} player={player} linked={linked} team={team} />
                ))}
              </div>
            );
          })
        )}
      </div>
      {graph.players.length > 0 && centre.length === 0 ? (
        <p className="mt-1 text-center text-xs font-semibold text-white/55">No player is in the top quarter for all three.</p>
      ) : null}
    </div>
  );
}

function RegionList({ graph, linked, team }: { graph: OverlapGraph; linked: boolean; team?: string }) {
  const order = ["111", "110", "101", "011", "100", "010", "001"];
  const grouped = new Map<string, OverlapPlayer[]>();
  for (const player of graph.players) {
    const key = regionKey(player.circles);
    grouped.set(key, [...(grouped.get(key) ?? []), player]);
  }
  return (
    <ul className="mt-4 grid gap-2">
      {order.map((key) => {
        const players = grouped.get(key) ?? [];
        if (players.length === 0) return null;
        const circles = [key[0] === "1", key[1] === "1", key[2] === "1"] as [boolean, boolean, boolean];
        return (
          <li key={key} className="rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[#f3d48a]">{overlapRegionLabel(circles, graph.metrics)}</p>
            <ul className="mt-1 grid gap-1">
              {players.map((player) => (
                <li key={player.name} className="flex items-baseline justify-between gap-3 text-sm">
                  {linked && seniorBySlug(seniorSlug(player.name)) ? (
                    <Link
                      href={team ? `/seniors/${seniorSlug(player.name)}?team=${team}` : `/seniors/${seniorSlug(player.name)}`}
                      className="font-semibold text-white underline decoration-[#f0c14a]/50 underline-offset-4 hover:decoration-[#f0c14a]"
                    >
                      {player.name}
                    </Link>
                  ) : (
                    <span className="font-semibold text-white">{player.name}</span>
                  )}
                  <span className="shrink-0 tabular-nums text-[#ffe7a3]">{player.values.join(" · ")}</span>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

export function AwardOverlapGraphs({
  graphs,
  linked,
  team,
}: {
  graphs: OverlapGraph[];
  linked: boolean;
  team?: string;
}) {
  if (graphs.length === 0) return null;
  return (
    <section className="leaderboard-card" aria-labelledby="overlap-heading">
      <div className="h-1 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
      <div className="px-4 py-6 sm:px-6 sm:py-7">
        <h2 id="overlap-heading" className="text-xl font-black tracking-tight text-white sm:text-2xl">
          Overlap
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9aa6b6]">
          Each circle holds the top quarter of this squad for that measure. A player in an overlap is in the top quarter for every circle that covers them. Two games are required.
        </p>
        <div className="mt-6 grid gap-5">
          {graphs.map((graph) => (
            <article key={graph.id} className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-[radial-gradient(circle_at_top,#243044_0%,#101820_72%)]">
              <div className="h-1 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
              <div className="px-4 py-4">
                <h3 className="text-lg font-black tracking-tight text-white">{graph.title}</h3>
                <p className="mt-1 text-sm leading-6 text-[#9aa6b6]">{graph.summary}</p>
                {graph.empty && graph.players.length === 0 ? <p className="mt-4 text-sm leading-6 text-[#f3d48a]">{graph.empty}</p> : null}
                <OverlapDiagram graph={graph} linked={linked} team={team} />
                {graph.players.length > 0 ? <RegionList graph={graph} linked={linked} team={team} /> : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
