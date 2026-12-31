"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

const tabs = [
  { id: "tables", label: "Tables" },
  { id: "fixtures", label: "Next fixtures" },
  { id: "results", label: "Results" },
] as const;

const STORAGE_KEY = "byfl-home-match-panel";

function nestedScroller(target: EventTarget | null, root: HTMLElement) {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== root) {
    const overflowX = getComputedStyle(node).overflowX;
    if ((overflowX === "auto" || overflowX === "scroll") && node.scrollWidth > node.clientWidth + 2) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

function canScrollFurther(scroller: HTMLElement, direction: -1 | 1) {
  if (direction < 0) return scroller.scrollLeft > 2;
  return scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 2;
}

export function HomeMatchSwipe({
  tables,
  fixtures,
  results,
}: {
  tables: ReactNode;
  fixtures: ReactNode;
  results: ReactNode;
}) {
  const panels = [tables, fixtures, results];
  const viewportRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const drag = useRef<{ x: number; y: number; scroller: HTMLElement | null } | null>(null);
  const [index, setIndex] = useState(0);
  const [height, setHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      const storedIndex = tabs.findIndex((tab) => tab.id === stored);
      if (storedIndex >= 0) setIndex(storedIndex);
    } catch {
      // Ignore private-mode storage failures.
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, tabs[index].id);
    } catch {
      // Ignore private-mode storage failures.
    }
  }, [index]);

  useEffect(() => {
    const panel = panelRefs.current[index];
    if (!panel) return;
    const update = () => setHeight(panel.offsetHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(panel);
    return () => observer.disconnect();
  }, [index]);

  function goTo(next: number) {
    setIndex(Math.max(0, Math.min(tabs.length - 1, next)));
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const root = viewportRef.current;
    if (!root) return;
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      scroller: nestedScroller(event.target, root),
    };
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    drag.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
    const direction: -1 | 1 = dx < 0 ? 1 : -1;
    if (start.scroller && canScrollFurther(start.scroller, direction)) return;
    goTo(index + direction);
  }

  return (
    <section className="band-b" aria-labelledby="match-swipe-heading">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Match centre</p>
            <h2 id="match-swipe-heading" className="mt-2 text-4xl font-black uppercase tracking-tight text-white sm:text-5xl">
              Tables, fixtures and results
            </h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous match panel"
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg font-black text-[#1a1204] transition hover:bg-[#f3d48a] disabled:cursor-not-allowed disabled:opacity-40"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next match panel"
              onClick={() => goTo(index + 1)}
              disabled={index === tabs.length - 1}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg font-black text-[#1a1204] transition hover:bg-[#f3d48a] disabled:cursor-not-allowed disabled:opacity-40"
            >
              ›
            </button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Match information"
          className="mt-6 flex flex-wrap gap-1 rounded-[1.25rem] border border-white/10 bg-black/30 p-1"
        >
          {tabs.map((tab, tabIndex) => {
            const selected = tabIndex === index;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`match-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`match-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => goTo(tabIndex)}
                className={`inline-flex min-h-10 min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-2xl px-2 py-2 text-center text-xs font-semibold sm:px-3 sm:text-sm ${
                  selected ? "bg-white text-[#1a1204]" : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-white/55">Swipe sideways to switch between tables, next fixtures and results.</p>

        <div
          ref={viewportRef}
          className="relative mt-6 touch-pan-y overflow-hidden"
          style={height ? { height } : undefined}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          <div
            className="flex items-start transition-transform duration-300 ease-out"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {tabs.map((tab, tabIndex) => (
              <div
                key={tab.id}
                ref={(node) => {
                  panelRefs.current[tabIndex] = node;
                }}
                role="tabpanel"
                id={`match-panel-${tab.id}`}
                aria-labelledby={`match-tab-${tab.id}`}
                aria-hidden={tabIndex !== index}
                className="w-full shrink-0"
              >
                {panels[tabIndex]}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
