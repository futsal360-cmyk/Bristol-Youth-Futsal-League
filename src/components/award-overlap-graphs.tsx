"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { overlapRegionLabel, type OverlapGraph, type OverlapPlayer } from "@/data/award-overlaps";
import { seniorPortrait } from "@/data/senior-profiles";
import { seniorBySlug, seniorSlug } from "@/data/seniors";

const circleTone = [
  { fill: "rgba(125, 255, 168, 0.18)", stroke: "#7dffa8", label: "#c8ffd8" },
  { fill: "rgba(196, 181, 253, 0.2)", stroke: "#c4b5fd", label: "#e4dcff" },
  { fill: "rgba(232, 184, 74, 0.18)", stroke: "#e8b84a", label: "#f6d98a" },
] as const;

const regionSpot: Record<string, { left: string; top: string }> = {
  "100": { left: "22%", top: "36%" },
  "010": { left: "78%", top: "36%" },
  "001": { left: "50%", top: "62%" },
  "110": { left: "50%", top: "31%" },
  "101": { left: "33%", top: "49%" },
  "011": { left: "67%", top: "49%" },
  "111": { left: "50%", top: "45%" },
};

function regionKey(circles: [boolean, boolean, boolean]) {
  return circles.map((on) => (on ? "1" : "0")).join("");
}

function diagramUnit(unit: string, lowerIsBetter?: boolean) {
  if (lowerIsBetter) return "lower is better";
  return unit;
}

function shortName(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0] ?? name;
  return `${parts[0]} ${parts[parts.length - 1]?.[0] ?? ""}`.trim();
}

function Face({ name }: { name: string }) {
  const image = seniorPortrait(name);
  if (image) {
    return <img src={image} alt="" width={32} height={32} loading="lazy" className="overlap-face" />;
  }
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("");
  return <span className="overlap-face overlap-face-fallback">{initials}</span>;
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
      <span className="overlap-chip-name">{label}</span>
    </>
  );
  if (!linked || !seniorBySlug(seniorSlug(player.name))) {
    return (
      <span className="overlap-chip" title={title}>
        {body}
      </span>
    );
  }
  const href = team ? `/seniors/${seniorSlug(player.name)}?team=${team}` : `/seniors/${seniorSlug(player.name)}`;
  return (
    <Link href={href} className="overlap-chip overlap-chip-link" title={title}>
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
  const glowId = `overlap-glow-${graph.id}`;

  return (
    <div className="overlap-diagram-wrap">
      <div className="overlap-diagram">
        <svg viewBox="0 0 560 700" className="overlap-diagram-svg" aria-hidden="true">
          <defs>
            <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <text x="36" y="36" fill={circleTone[0].label} fontSize="16" fontWeight="800">
            {graph.metrics[0].label}
          </text>
          <text x="36" y="54" fill="rgba(255,255,255,0.55)" fontSize="11">
            {diagramUnit(graph.metrics[0].unit, graph.metrics[0].lowerIsBetter)}
          </text>
          <text x="524" y="36" textAnchor="end" fill={circleTone[1].label} fontSize="16" fontWeight="800">
            {graph.metrics[1].label}
          </text>
          <text x="524" y="54" textAnchor="end" fill="rgba(255,255,255,0.55)" fontSize="11">
            {diagramUnit(graph.metrics[1].unit, graph.metrics[1].lowerIsBetter)}
          </text>
          <circle cx="200" cy="250" r="132" fill={circleTone[0].fill} stroke={circleTone[0].stroke} strokeWidth="2.4" filter={`url(#${glowId})`} />
          <circle cx="360" cy="250" r="132" fill={circleTone[1].fill} stroke={circleTone[1].stroke} strokeWidth="2.4" filter={`url(#${glowId})`} />
          <circle cx="280" cy="378" r="132" fill={circleTone[2].fill} stroke={circleTone[2].stroke} strokeWidth="2.4" filter={`url(#${glowId})`} />
          <text x="280" y="656" textAnchor="middle" fill={circleTone[2].label} fontSize="16" fontWeight="800">
            {graph.metrics[2].label}
          </text>
          <text x="280" y="676" textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="11">
            {diagramUnit(graph.metrics[2].unit, graph.metrics[2].lowerIsBetter)}
          </text>
        </svg>
        {graph.players.length === 0 ? (
          <p className="overlap-empty">{graph.empty ?? "Nobody is in the top quarter yet."}</p>
        ) : (
          Object.entries(regionSpot).map(([key, spot]) => {
            const players = grouped.get(key) ?? [];
            if (players.length === 0) return null;
            return (
              <div
                key={key}
                data-region={key}
                data-count={players.length}
                className={`overlap-region ${players.length > 1 ? "is-many" : ""} ${players.length > 2 ? "is-crowd" : ""} ${players.length > 4 ? "is-pack" : ""}`}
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
        <p className="overlap-centre-note">No player is in the top quarter for all three.</p>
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
    <ul className="overlap-regions">
      {order.map((key) => {
        const players = grouped.get(key) ?? [];
        if (players.length === 0) return null;
        const circles = [key[0] === "1", key[1] === "1", key[2] === "1"] as [boolean, boolean, boolean];
        return (
          <li key={key} className="overlap-region-card">
            <p className="overlap-region-label">
              <span className="overlap-region-dots" aria-hidden="true">
                {circles.map((on, index) => (
                  <span key={graph.metrics[index].id} className={on ? "is-on" : ""} style={{ background: on ? circleTone[index].stroke : "transparent", borderColor: circleTone[index].stroke }} />
                ))}
              </span>
              {overlapRegionLabel(circles, graph.metrics)}
            </p>
            <ul className="overlap-region-players">
              {players.map((player) => (
                <li key={player.name}>
                  {linked && seniorBySlug(seniorSlug(player.name)) ? (
                    <Link
                      href={team ? `/seniors/${seniorSlug(player.name)}?team=${team}` : `/seniors/${seniorSlug(player.name)}`}
                      className="overlap-player-name"
                    >
                      {player.name}
                    </Link>
                  ) : (
                    <span className="overlap-player-name">{player.name}</span>
                  )}
                  <span className="overlap-player-values">{player.values.join(" · ")}</span>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

function GraphPanel({ graph, linked, team }: { graph: OverlapGraph; linked: boolean; team?: string }) {
  return (
    <article className="overlap-panel">
      <header className="overlap-panel-head">
        <p className="overlap-kicker">Top quarter overlap</p>
        <h3>{graph.title}</h3>
        <p className="overlap-summary">{graph.summary}</p>
        <ul className="overlap-metrics">
          {graph.metrics.map((metric, index) => (
            <li key={metric.id}>
              <span style={{ background: circleTone[index].stroke }} />
              {metric.label}
            </li>
          ))}
        </ul>
        {graph.empty && graph.players.length === 0 ? <p className="overlap-empty-banner">{graph.empty}</p> : null}
      </header>
      <div className={`overlap-panel-body ${graph.players.length > 0 ? "has-list" : ""}`}>
        <OverlapDiagram graph={graph} linked={linked} team={team} />
        {graph.players.length > 0 ? <RegionList graph={graph} linked={linked} team={team} /> : null}
      </div>
    </article>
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
  const reactId = useId();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dragRef = useRef<{ pointerId: number; startX: number; startScroll: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);

  const goTo = useCallback((index: number, behavior: ScrollBehavior = "smooth") => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const next = Math.max(0, Math.min(graphs.length - 1, index));
    const slide = scroller.children[next] as HTMLElement | undefined;
    scroller.scrollTo({ left: slide?.offsetLeft ?? next * scroller.clientWidth, behavior });
    setActive(next);
  }, [graphs.length]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const sync = () => {
      const slides = [...scroller.children] as HTMLElement[];
      const index = slides.reduce((best, slide, slideIndex) => {
        const distance = Math.abs(slide.offsetLeft - scroller.scrollLeft);
        const bestDistance = Math.abs((slides[best]?.offsetLeft ?? 0) - scroller.scrollLeft);
        return distance < bestDistance ? slideIndex : best;
      }, 0);
      setActive(Math.max(0, Math.min(graphs.length - 1, index)));
    };
    scroller.addEventListener("scroll", sync, { passive: true });
    const onResize = () => {
      const slide = scroller.children[active] as HTMLElement | undefined;
      scroller.scrollTo({ left: slide?.offsetLeft ?? active * scroller.clientWidth, behavior: "auto" });
    };
    window.addEventListener("resize", onResize);
    return () => {
      scroller.removeEventListener("scroll", sync);
      window.removeEventListener("resize", onResize);
    };
  }, [active, graphs.length]);

  useEffect(() => {
    tabRefs.current[active]?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [active]);

  function onTabKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      goTo(active + 1);
      tabRefs.current[Math.min(graphs.length - 1, active + 1)]?.focus();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      goTo(active - 1);
      tabRefs.current[Math.max(0, active - 1)]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
      tabRefs.current[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(graphs.length - 1);
      tabRefs.current[graphs.length - 1]?.focus();
    }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startScroll: scroller.scrollLeft, moved: false };
    scroller.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const scroller = scrollerRef.current;
    if (!drag || !scroller || drag.pointerId !== event.pointerId) return;
    const delta = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(delta) < 8) return;
    drag.moved = true;
    setDragging(true);
    scroller.scrollLeft = drag.startScroll - delta;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const scroller = scrollerRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const moved = drag.moved;
    dragRef.current = null;
    setDragging(false);
    if (!scroller || !moved) return;
    suppressClick.current = true;
    const slides = [...scroller.children] as HTMLElement[];
    const index = slides.reduce((best, slide, slideIndex) => {
      const distance = Math.abs(slide.offsetLeft - scroller.scrollLeft);
      const bestDistance = Math.abs((slides[best]?.offsetLeft ?? 0) - scroller.scrollLeft);
      return distance < bestDistance ? slideIndex : best;
    }, 0);
    goTo(index);
  }

  if (graphs.length === 0) return null;

  const current = graphs[active] ?? graphs[0];

  return (
    <section className="leaderboard-card overlap-card" aria-labelledby="overlap-heading">
      <div className="h-1 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
      <div className="overlap-shell">
        <header className="overlap-intro">
          <p className="overlap-kicker">Squad map</p>
          <h2 id="overlap-heading">Overlap</h2>
          <p>
            Each circle holds the top quarter of this squad for that measure. A player in an overlap is in the top quarter for every circle that covers them. Two games are required.
          </p>
        </header>

        <div className="overlap-tab-row">
          <div
            className="overlap-tabs"
            role="tablist"
            aria-label="Overlap graphs"
            onKeyDown={onTabKey}
          >
            {graphs.map((graph, index) => {
              const selected = index === active;
              return (
                <button
                  key={graph.id}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`${reactId}-tab-${graph.id}`}
                  aria-selected={selected}
                  aria-controls={`${reactId}-panel-${graph.id}`}
                  tabIndex={selected ? 0 : -1}
                  className={`overlap-tab ${selected ? "is-active" : ""}`}
                  onClick={() => goTo(index)}
                >
                  {graph.title}
                </button>
              );
            })}
          </div>
          <p className="overlap-swipe-hint">
            <span aria-hidden="true">↔</span> Swipe
          </p>
        </div>

        <div
          ref={scrollerRef}
          className={`overlap-scroller ${dragging ? "is-dragging" : ""}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onClickCapture={(event) => {
            if (!suppressClick.current) return;
            suppressClick.current = false;
            event.preventDefault();
            event.stopPropagation();
          }}
        >
          {graphs.map((graph, index) => (
            <div
              key={graph.id}
              className="overlap-slide"
              role="tabpanel"
              id={`${reactId}-panel-${graph.id}`}
              aria-labelledby={`${reactId}-tab-${graph.id}`}
              aria-hidden={index !== active}
            >
              <GraphPanel graph={graph} linked={linked} team={team} />
            </div>
          ))}
        </div>

        <div className="overlap-pager" aria-hidden="true">
          {graphs.map((graph, index) => (
            <span key={graph.id} className={index === active ? "is-active" : ""} />
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {current ? `${current.title} overlap graph` : ""}
        </p>
      </div>
    </section>
  );
}
