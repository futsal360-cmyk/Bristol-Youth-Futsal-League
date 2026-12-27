"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Oswald } from "next/font/google";
import { AttributePackingDrop } from "@/components/attribute-packing-drop";
import { PackingGuide } from "@/components/packing-guide";
import { PackingLeagueCard } from "@/components/packing-league-card";
import { PlayerStatsBoard } from "@/components/player-stats-board";
import { PerformanceTrend } from "@/components/performance-trend";
import { attributeRatingText, matchRatingColor, matchRatingText, ratingBand, ratingGroups, type SeniorRatings } from "@/data/senior-ratings";
import type { SeniorMatch } from "@/data/senior-profiles";
import { playerProfileTab, type PlayerProfileTab } from "@/data/player-profile-tab";
import type { OverviewAttributeDetail } from "@/data/overview-attribute-detail";

const attrStatFont = Oswald({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export type FormPackingGame = {
  date: string;
  opponent?: string;
  time: number;
  positive?: number;
  negative?: number;
  positivePasses?: number;
  negativePasses?: number;
  positiveDribbles?: number;
  negativeDribbles?: number;
  positiveReceiving?: number;
  positiveInvolvement?: number;
  negativeTackles?: number;
  negativeRuns?: number;
  weighted?: number;
};

type FormMatch = {
  opponent: string;
  rating?: number;
  result?: SeniorMatch["result"];
  score?: string;
  date?: string;
  values?: number[];
};

export type { PlayerProfileTab };

const tabs: { id: PlayerProfileTab; label: string; dockLabel?: string }[] = [
  { id: "attributes", label: "Attributes" },
  { id: "overview", label: "Overview" },
  { id: "form", label: "Form" },
  { id: "reports", label: "Report" },
  { id: "awards", label: "Awards" },
  { id: "packing", label: "What is Packing?", dockLabel: "Packing" },
];

function tabHref(slug: string, tab: PlayerProfileTab, team?: string, app?: boolean, base = "/seniors") {
  const params = new URLSearchParams();
  const fallback = app ? "attributes" : "overview";
  if (tab !== fallback) params.set("view", tab);
  if (team) params.set("team", team);
  if (app) params.set("app", "1");
  const query = params.toString();
  return query ? `${base}/${slug}?${query}` : `${base}/${slug}`;
}

export function PlayerProfileDashboard({
  slug,
  name,
  side,
  image,
  ratings,
  average,
  teamAverage,
  averageLabel,
  matches,
  packingGames = [],
  team,
  app = false,
  signOut,
  base = "/seniors",
  initialTab,
  extra = null,
  showPackingGuide = false,
  report,
  awardsPanel,
  cabinetPanel: _cabinetPanel = null,
  compare: _compare = null,
  formExtra = null,
  nextStep = null,
  nextStepArea = null,
  nextStepExplain = null,
  attributeDetails = [],
}: {
  slug: string;
  name: string;
  side: string;
  image: string;
  ratings: SeniorRatings | null;
  average: number | null;
  teamAverage: SeniorRatings | null;
  averageLabel: string;
  matches: readonly SeniorMatch[] | readonly { opponent: string; rating?: number }[];
  packingGames?: readonly FormPackingGame[];
  team?: string;
  app?: boolean;
  signOut?: (formData: FormData) => void | Promise<void>;
  base?: string;
  initialTab: PlayerProfileTab;
  extra?: ReactNode;
  showPackingGuide?: boolean;
  report: ReactNode;
  awardsPanel: ReactNode;
  cabinetPanel?: ReactNode;
  compare?: ReactNode;
  formExtra?: ReactNode;
  nextStep?: string | null;
  nextStepArea?: string | null;
  nextStepExplain?: string | null;
  attributeDetails?: readonly OverviewAttributeDetail[];
}) {
  const [tab, setTab] = useState<PlayerProfileTab>(initialTab === "packing" && !showPackingGuide ? (app ? "attributes" : "overview") : initialTab);
  const visibleTabs = showPackingGuide ? tabs : tabs.filter((item) => item.id !== "packing");
  const [showExtra, setShowExtra] = useState(Boolean(extra));
  const [openMatch, setOpenMatch] = useState<number | null>(null);
  const [openAttr, setOpenAttr] = useState<(typeof ratingGroups)[number]["key"] | null>(null);

  useEffect(() => {
    const sync = () => {
      const view = new URLSearchParams(window.location.search).get("view") ?? undefined;
      if (view === "games" || view === "youth") return;
      setShowExtra(false);
      const next = playerProfileTab(view, app);
      setTab(next === "packing" && !showPackingGuide ? (app ? "attributes" : "overview") : next);
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [app, showPackingGuide]);

  useEffect(() => {
    setOpenAttr(null);
  }, [tab, showExtra]);

  useEffect(() => {
    if (!openAttr) return;
    const dismiss = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("[data-attr-keep]")) return;
      setOpenAttr(null);
    };
    window.addEventListener("pointerdown", dismiss);
    return () => window.removeEventListener("pointerdown", dismiss);
  }, [openAttr]);

  function openTab(next: PlayerProfileTab) {
    setShowExtra(false);
    setTab(next);
    window.history.replaceState(window.history.state, "", tabHref(slug, next, team, app, base));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const rated = matches.flatMap((match) => (match.rating == null ? [] : [match.rating]));
  const best = rated.length > 0 ? Math.max(...rated) : null;
  const worst = rated.length > 0 ? Math.min(...rated) : null;

  return (
    <div className={`player-dash ${app ? "player-dash-app" : ""}`}>
      <div className="player-dash-body">
        <div key={showExtra ? "extra" : tab} className="player-dash-view">
        {showExtra && extra ? extra : null}
        {!showExtra && tab === "overview" ? (
          <section className="player-overview" aria-labelledby="player-overview-heading">
            <div className="player-overview-stage">
            <header className="player-overview-id">
              <PackingLeagueCard name={name} side={side} image={image} compact />
              <h1 id="player-overview-heading" className="sr-only">
                {name}
              </h1>
            </header>
            <div className="player-rating-summary">
              <p className="player-rating-card is-ovr">
                <span>OVR</span>
                <strong style={{ color: ratings ? ratingBand(ratings.overall) : "#9aa6b6" }}>{ratings ? ratings.overall : "—"}</strong>
              </p>
              <p className="player-rating-card is-average">
                <span>Average rating</span>
                <strong style={{ color: average != null ? matchRatingColor(average) : "#9aa6b6" }}>
                  {average != null ? matchRatingText(average) : "—"}
                </strong>
              </p>
            </div>
              <div className="player-radar-card is-showcase">
                {ratings ? (
                  <PlayerStatsBoard
                    ratings={ratings}
                    name={name}
                    headlineName={name}
                    teamAverage={teamAverage}
                    averageLabel={averageLabel}
                    panel="radar"
                    compact
                    showcase
                    dismissOnOutside
                    attributeDetails={attributeDetails}
                  />
                ) : (
                  <p className="mt-3 rounded-2xl border border-white/10 bg-black/25 px-3 py-3 text-sm leading-6 text-[#c5d0dc]">
                    The Stats Radar appears once there are enough games for this team.
                  </p>
                )}
              </div>
            </div>
            {nextStep ? (
              <div className="player-next-step">
                <div className="player-next-step-head">
                  <span className="player-next-step-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.8" />
                      <circle cx="12" cy="12" r="3.1" fill="currentColor" />
                      <path d="M12 3.4v2.2M12 18.4v2.2M3.4 12h2.2M18.4 12h2.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </span>
                  <div>
                    <p className="player-section-kicker">Coaching insight</p>
                    <p className="player-next-step-kicker">Development priority</p>
                    <h2>{nextStepArea ?? "Next step"}</h2>
                  </div>
                </div>
                {nextStepExplain ? <p className="player-next-step-explain">{nextStepExplain}</p> : null}
                <div className="player-next-step-action">
                  <p className="player-next-step-action-label">Try this next</p>
                  <p>{nextStep}</p>
                </div>
              </div>
            ) : null}
          </section>
        ) : null}
        {!showExtra && tab === "attributes" ? (
          <section className="player-attr-card" aria-labelledby="player-attributes-heading">
            <h1 id="player-attributes-heading" className="sr-only">
              {name} attributes
            </h1>
            <PackingLeagueCard name={name} side={side} image={image} overall={ratings?.overall} compact />
            {ratings ? (
              <ol className={`${attrStatFont.className} player-attr-card-stats`}>
                {ratingGroups.flatMap((group) => {
                  const value = ratings[group.key];
                  if (value == null) return [];
                  const open = openAttr === group.key;
                  const teamScore = teamAverage?.[group.key] ?? null;
                  return [
                    <li key={group.key} className="player-attr-card-item">
                      <button
                        type="button"
                        className="player-attr-card-row"
                        data-attr={group.key}
                        data-attr-keep=""
                        aria-expanded={open}
                        style={{ ["--attr-score" as string]: String(value) }}
                        onClick={() => setOpenAttr(open ? null : group.key)}
                      >
                        <strong>{attributeRatingText(value)}</strong>
                        <span>{group.label}</span>
                        <span className="player-attr-card-bar" aria-hidden="true">
                          <span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
                        </span>
                      </button>
                      {open ? (
                        <AttributePackingDrop
                          detail={attributeDetails.find((item) => item.key === group.key) ?? null}
                          label={group.label}
                          score={value}
                          teamScore={teamScore}
                        />
                      ) : null}
                    </li>,
                  ];
                })}
              </ol>
            ) : (
              <p className="player-attr-card-empty">
                Attribute marks use only this team’s games, and only once there are enough of them.
              </p>
            )}
          </section>
        ) : null}
        {!showExtra && tab === "form" ? (
          <section className="player-panel" aria-labelledby="player-form-heading">
            <p className="player-section-kicker">Match performance</p>
            <h1 id="player-form-heading" className="text-xl font-black tracking-tight text-white">
              Form
            </h1>
            {rated.length > 0 ? (
              <dl className="mt-3 grid grid-cols-3 gap-2">
                {[
                  ["Average", average != null ? matchRatingText(average) : "—"],
                  ["Best", best != null ? matchRatingText(best) : "—"],
                  ["Lowest", worst != null ? matchRatingText(worst) : "—"],
                ].map(([label, value]) => (
                  <div key={label} className="player-form-stat rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-center">
                    <dt className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#f3d48a]">{label}</dt>
                    <dd className="mt-1 text-xl font-black tabular-nums text-white">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {matches.length > 1 ? (
              <div className="mt-3">
                <PerformanceTrend matches={[...matches]} average={average} className="" />
              </div>
            ) : null}
            {matches.length > 0 ? (
              <ul className="player-form-list mt-3 grid gap-1.5">
                {matches.map((match, index) => {
                  const open = openMatch === index;
                  const packing = packingGameForMatch(match, packingGames);
                  const stats = packingStats(packing);
                  return (
                    <li key={`${match.opponent}-${index}`} className={`player-form-match rounded-2xl border border-white/10 bg-black/25 ${open ? "is-open" : ""}`}>
                      <button
                        type="button"
                        className="player-form-match-toggle flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left"
                        aria-expanded={open}
                        onClick={() => setOpenMatch((current) => (current === index ? null : index))}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-white">{match.opponent}</span>
                          {"result" in match && match.result ? (
                            <span className={`player-form-result ${match.result === "W" ? "is-win" : match.result === "D" ? "is-draw" : "is-loss"}`}>
                              {match.result}
                              {"score" in match && match.score ? ` ${match.score}` : ""}
                            </span>
                          ) : null}
                        </span>
                        <span className="player-form-rating text-xl font-black tabular-nums" style={{ color: match.rating == null ? "#9aa6b6" : matchRatingColor(match.rating) }}>
                          {match.rating == null ? "—" : matchRatingText(match.rating)}
                        </span>
                      </button>
                      {open ? (
                        <div className="player-form-pack px-3 pb-3">
                          {stats.length > 0 ? (
                            <dl className="player-form-pack-grid">
                              {stats.map((stat) => (
                                <div key={stat.label}>
                                  <dt>{stat.label}</dt>
                                  <dd>{stat.value}</dd>
                                </div>
                              ))}
                            </dl>
                          ) : (
                            <p className="player-form-pack-empty">No packing stats for this game.</p>
                          )}
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm leading-6 text-[#c5d0dc]">
                Match ratings appear after games for this team.
              </p>
            )}
            {formExtra}
          </section>
        ) : null}
        {!showExtra && tab === "reports" ? <div className="player-panel player-panel-flush">{report}</div> : null}
        {!showExtra && tab === "awards" ? <div className="player-panel">{awardsPanel}</div> : null}
        {!showExtra && tab === "packing" && showPackingGuide ? (
          <div className="player-panel packing-guide-panel">
            <PackingGuide app />
          </div>
        ) : null}
        </div>
        {app && signOut ? (
          <form action={signOut} className="player-app-signout">
            <button type="submit">Sign out</button>
          </form>
        ) : null}
      </div>
      <nav className={visibleTabs.length > 5 ? "player-dock is-six" : "player-dock"} aria-label="Player profile">
        {visibleTabs.map((item) => {
          const on = !showExtra && tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={on ? "player-dock-item is-active" : "player-dock-item"}
              aria-current={on ? "page" : undefined}
              onClick={() => openTab(item.id)}
            >
              <TabIcon id={item.id} />
              <span>{item.dockLabel ?? item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function packingGameForMatch(match: FormMatch, games: readonly FormPackingGame[]) {
  const date = match.date ?? "";
  const dated = date ? games.filter((game) => game.date === date) : [];
  const pool = dated.length > 0 ? dated : [...games];
  const label = (game: FormPackingGame) => game.opponent || game.date;
  const exact = pool.find((game) => label(game) === match.opponent);
  if (exact) return exact;
  const prefixed = pool.find((game) => match.opponent.startsWith(`${label(game)} ·`));
  if (prefixed) return prefixed;
  if (dated.length === 1) return dated[0] ?? null;
  return null;
}

function packingNumber(value: number) {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
}

function packingStats(game: FormPackingGame | null) {
  if (!game) return [];
  const hasPacking = game.time > 0 && (game.positive !== undefined || game.positivePasses !== undefined);
  if (!hasPacking) return [];
  const rows: { label: string; value: string }[] = [{ label: "Minutes played", value: packingNumber(game.time * 40) }];
  const fields: [string, number | undefined][] = [
    ["Positive passes", game.positivePasses],
    ["Negative passes", game.negativePasses],
    ["Positive dribbles", game.positiveDribbles],
    ["Negative dribbles", game.negativeDribbles],
    ["Positive receives", game.positiveReceiving],
    ["Positive interceptions", game.positiveInvolvement],
    ["Negative tackles", game.negativeTackles],
    ["Negative following runners", game.negativeRuns],
    ["Positive actions", game.positive],
    ["Negative actions", game.negative],
    ["Weighted packing", game.weighted],
  ];
  for (const [label, value] of fields) {
    if (value === undefined) continue;
    rows.push({ label, value: packingNumber(value) });
  }
  return rows;
}

function TabIcon({ id }: { id: PlayerProfileTab }) {
  const path =
    id === "overview"
      ? "M5 19V9m7 10V5m7 14v-7"
      : id === "attributes"
        ? "M12 3.5 14.2 9l5.8.5-4.4 3.8 1.4 5.7L12 16.8 6.999 19l1.4-5.7L4 9.5 9.8 9z"
        : id === "form"
          ? "M4 16.5 9 11l3.5 3.5L20 7"
          : id === "reports"
            ? "M7 4h10v16H7zM9.5 8h5M9.5 12h5M9.5 16h3"
            : id === "packing"
              ? "M12 4.2a7.8 7.8 0 1 1 0 15.6 7.8 7.8 0 0 1 0-15.6zM12 10.4v5.2M12 8.1h.01"
              : "M12 4.5 14 9h4.5l-3.6 2.8 1.4 4.4L12 13.8 7.7 16.2l1.4-4.4L5.5 9H10z";
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

