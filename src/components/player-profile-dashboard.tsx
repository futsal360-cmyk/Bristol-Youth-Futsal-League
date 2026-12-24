"use client";

import { useEffect, useState, type ReactNode } from "react";
import { PlayerStatsBoard } from "@/components/player-stats-board";
import { PerformanceTrend } from "@/components/performance-trend";
import { matchRatingColor, matchRatingText, ratingBand, type SeniorRatings } from "@/data/senior-ratings";
import type { SeniorMatch } from "@/data/senior-profiles";
import { playerProfileTab, type PlayerProfileTab } from "@/data/player-profile-tab";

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

const tabs: { id: PlayerProfileTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "attributes", label: "Attributes" },
  { id: "form", label: "Form" },
  { id: "reports", label: "Report" },
  { id: "awards", label: "Awards" },
];

function tabHref(slug: string, tab: PlayerProfileTab, team?: string, app?: boolean, base = "/seniors") {
  const params = new URLSearchParams();
  if (tab !== "overview") params.set("view", tab);
  if (team) params.set("team", team);
  if (app) params.set("app", "1");
  const query = params.toString();
  return query ? `${base}/${slug}?${query}` : `${base}/${slug}`;
}

function firstName(name: string) {
  return name.split(" ")[0] ?? name;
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
  base = "/seniors",
  initialTab,
  extra = null,
  report,
  awardsPanel,
  cabinetPanel = null,
  compare = null,
  formExtra = null,
  nextStep = null,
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
  base?: string;
  initialTab: PlayerProfileTab;
  extra?: ReactNode;
  report: ReactNode;
  awardsPanel: ReactNode;
  cabinetPanel?: ReactNode;
  compare?: ReactNode;
  formExtra?: ReactNode;
  nextStep?: string | null;
}) {
  const [tab, setTab] = useState<PlayerProfileTab>(initialTab);
  const [showExtra, setShowExtra] = useState(Boolean(extra));
  const [openMatch, setOpenMatch] = useState<number | null>(null);

  useEffect(() => {
    const sync = () => {
      const view = new URLSearchParams(window.location.search).get("view") ?? undefined;
      if (view === "games" || view === "youth") return;
      setShowExtra(false);
      setTab(playerProfileTab(view));
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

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
              <Portrait image={image} name={name} />
              <div className="min-w-0">
                <p className="player-section-kicker">Welcome back</p>
                <h1 id="player-overview-heading" className="text-xl font-black uppercase tracking-tight text-white">
                  {name}
                </h1>
                <p className="player-section-meta truncate text-sm text-[#c5d0dc]">{side}</p>
              </div>
            </header>
            <div className="player-rating-summary">
              <p className="player-rating-card">
                <span>OVR</span>
                <strong style={{ color: ratings ? ratingBand(ratings.overall) : "#9aa6b6" }}>{ratings ? ratings.overall : "—"}</strong>
              </p>
              <p className="player-rating-card">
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
                <p className="player-section-kicker">Next</p>
                <h2>Next step</h2>
                <p>{nextStep}</p>
              </div>
            ) : null}
          </section>
        ) : null}
        {!showExtra && tab === "attributes" ? (
          <section className="player-panel" aria-labelledby="player-attributes-heading">
            <p className="player-section-kicker">Player analytics</p>
            <h1 id="player-attributes-heading" className="text-xl font-black tracking-tight text-white">
              Attributes
            </h1>
            {ratings ? (
              <div className="mt-3">
                <PlayerStatsBoard ratings={ratings} name={name} panel="attributes" compact average={null} />
              </div>
            ) : (
              <p className="mt-3 rounded-2xl border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-4 py-3 text-sm text-[#e6c15a]">
                Attribute marks use only this team’s games, and only once there are enough of them.
              </p>
            )}
            {cabinetPanel ? <div className="player-overview-cabinet">{cabinetPanel}</div> : null}
            {compare}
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
        </div>
      </div>
      <nav className="player-dock" aria-label="Player profile">
        {tabs.map((item) => {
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
              <span>{item.label}</span>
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
  const rows: { label: string; value: string }[] = [{ label: "Minutes played", value: packingNumber(game.time * 20) }];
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

function Portrait({ image, name }: { image: string; name: string }) {
  if (image) {
    return (
      <img
        src={image}
        alt=""
        width={96}
        height={112}
        className="player-overview-photo"
      />
    );
  }
  return (
    <div className="player-overview-photo player-home-fallback" aria-hidden="true">
      {firstName(name).slice(0, 1)}
    </div>
  );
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
            : "M12 4.5 14 9h4.5l-3.6 2.8 1.4 4.4L12 13.8 7.7 16.2l1.4-4.4L5.5 9H10z";
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

