"use client";

import { useEffect, useState, type ReactNode } from "react";
import { PlayerHeaderName } from "@/components/player-header-name";
import { PlayerStatsBoard } from "@/components/player-stats-board";
import { PerformanceTrend } from "@/components/performance-trend";
import { matchRatingColor, matchRatingText, ratingBand, ratingGroups, type SeniorRatings } from "@/data/senior-ratings";
import type { SeniorMatch } from "@/data/senior-profiles";
import type { PlayerOfTheMonth } from "@/data/senior-teams";
import { playerProfileTab, type PlayerProfileTab } from "@/data/player-profile-tab";

export type { PlayerProfileTab };

const tabs: { id: PlayerProfileTab; label: string; short: string }[] = [
  { id: "home", label: "Home", short: "Home" },
  { id: "overview", label: "Overview", short: "Over" },
  { id: "attributes", label: "Attributes", short: "Stats" },
  { id: "form", label: "Form", short: "Form" },
  { id: "reports", label: "Coaches Report", short: "Report" },
  { id: "awards", label: "Awards", short: "Awards" },
];

function tabHref(slug: string, tab: PlayerProfileTab, team?: string, app?: boolean, base = "/seniors") {
  const params = new URLSearchParams();
  if (tab !== "home") params.set("view", tab);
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
  awards,
  awardCount,
  team,
  app = false,
  base = "/seniors",
  initialTab,
  extra = null,
  report,
  awardsPanel,
  compare = null,
  formExtra = null,
  note = null,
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
  awards: PlayerOfTheMonth[];
  awardCount: number;
  team?: string;
  app?: boolean;
  base?: string;
  initialTab: PlayerProfileTab;
  extra?: ReactNode;
  report: ReactNode;
  awardsPanel: ReactNode;
  compare?: ReactNode;
  formExtra?: ReactNode;
  note?: string | null;
}) {
  const [tab, setTab] = useState<PlayerProfileTab>(initialTab);
  const [showExtra, setShowExtra] = useState(Boolean(extra));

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

  const recent = matches.slice(0, 4);
  const rated = matches.flatMap((match) => (match.rating == null ? [] : [match.rating]));
  const best = rated.length > 0 ? Math.max(...rated) : null;
  const worst = rated.length > 0 ? Math.min(...rated) : null;

  return (
    <div className={`player-dash ${app ? "player-dash-app" : ""}`}>
      <div className="player-dash-body">
        {showExtra && extra ? extra : null}
        {!showExtra && tab === "home" ? (
          <HomeScreen name={name} side={side} image={image} ratings={ratings} note={note} />
        ) : null}
        {!showExtra && tab === "overview" ? (
          <section className="player-overview" aria-labelledby="player-overview-heading">
            <header className="player-overview-id">
              <Portrait image={image} name={name} size="sm" />
              <div className="min-w-0">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#f3d48a]">Welcome back</p>
                <h1 id="player-overview-heading" className="truncate text-2xl font-black uppercase tracking-tight text-white">
                  {firstName(name)}
                </h1>
                <p className="truncate text-sm text-[#c5d0dc]">
                  {name} · {side}
                </p>
              </div>
              {ratings ? (
                <p className="player-ovr" style={{ color: ratingBand(ratings.overall) }}>
                  <span>OVR</span>
                  {ratings.overall}
                </p>
              ) : null}
            </header>
            <div className="player-overview-metrics">
              <div className="player-avg-card">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Average rating</p>
                {average != null ? (
                  <>
                    <p className="mt-1 text-5xl font-black tabular-nums leading-none" style={{ color: matchRatingColor(average) }}>
                      <span className="sr-only">Average match rating </span>
                      {matchRatingText(average)}
                    </p>
                    <p className="mt-2 text-xs leading-5 text-[#c5d0dc]">{formLine(average)}</p>
                  </>
                ) : (
                  <p className="mt-2 text-sm leading-6 text-[#c5d0dc]">Average rating appears after rated games.</p>
                )}
              </div>
              <div className="player-radar-card">
                <p className="px-1 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Stats Radar</p>
                {ratings ? (
                  <PlayerStatsBoard
                    ratings={ratings}
                    name={name}
                    headlineName={name}
                    teamAverage={teamAverage}
                    averageLabel={averageLabel}
                    panel="radar"
                    compact
                  />
                ) : (
                  <p className="mt-3 rounded-2xl border border-white/10 bg-black/25 px-3 py-3 text-sm leading-6 text-[#c5d0dc]">
                    The Stats Radar appears once there are enough games for this team.
                  </p>
                )}
              </div>
            </div>
            <div className="player-snapshot">
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#e8b84a]">Recent form</p>
                {recent.length > 0 ? (
                  <ul className="mt-2 grid gap-1.5">
                    {recent.map((match, index) => (
                      <li key={`${match.opponent}-${index}`} className="flex items-center justify-between gap-3 rounded-xl bg-black/25 px-3 py-2">
                        <span className="truncate text-sm font-semibold text-white">{match.opponent}</span>
                        <span className="text-base font-black tabular-nums" style={{ color: match.rating == null ? "#9aa6b6" : matchRatingColor(match.rating) }}>
                          {match.rating == null ? "—" : matchRatingText(match.rating)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-[#9aa6b6]">Recent matches appear after rated games.</p>
                )}
              </div>
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#e8b84a]">Achievements</p>
                <p className="mt-2 text-3xl font-black tabular-nums text-white">{awardCount}</p>
                <p className="mt-1 text-sm text-[#9aa6b6]">
                  {awardCount === 1 ? "Cabinet award" : "Cabinet awards"}
                  {awards[0] ? ` · ${awards[0].label}` : ""}
                </p>
              </div>
            </div>
            {compare}
          </section>
        ) : null}
        {!showExtra && tab === "attributes" ? (
          <section className="player-panel" aria-labelledby="player-attributes-heading">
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
          </section>
        ) : null}
        {!showExtra && tab === "form" ? (
          <section className="player-panel" aria-labelledby="player-form-heading">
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
                  <div key={label} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-center">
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
              <ul className="mt-3 grid gap-1.5">
                {matches.map((match, index) => (
                  <li key={`${match.opponent}-${index}`} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-white">{match.opponent}</span>
                      {"result" in match && match.result ? (
                        <span className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#8ea0b5]">
                          {match.result}
                          {"score" in match && match.score ? ` ${match.score}` : ""}
                        </span>
                      ) : null}
                    </span>
                    <span className="text-xl font-black tabular-nums" style={{ color: match.rating == null ? "#9aa6b6" : matchRatingColor(match.rating) }}>
                      {match.rating == null ? "—" : matchRatingText(match.rating)}
                    </span>
                  </li>
                ))}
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
              <span>{item.short}</span>
              <span className="sr-only">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function HomeScreen({
  name,
  side,
  image,
  ratings,
  note,
}: {
  name: string;
  side: string;
  image: string;
  ratings: SeniorRatings | null;
  note: string | null;
}) {
  const groups = ratings ? ratingGroups.filter((group) => ratings[group.key] != null) : [];
  return (
    <section className="player-home" aria-labelledby="player-home-heading">
      <div className="player-home-hero">
        <div className="player-home-glow" />
        <Portrait image={image} name={name} size="lg" />
        <div className="player-home-id">
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360 · {side}</p>
          <div className="mt-1 flex items-end justify-between gap-3">
            <div id="player-home-heading" className="min-w-0">
              <PlayerHeaderName>{name}</PlayerHeaderName>
            </div>
            {ratings ? (
              <p className="player-ovr player-ovr-lg" style={{ color: ratingBand(ratings.overall) }}>
                <span>OVR</span>
                {ratings.overall}
              </p>
            ) : null}
          </div>
        </div>
      </div>
      <div className="player-home-attrs">
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Overview attributes</p>
        {ratings ? (
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {groups.map((group) => {
              const value = ratings[group.key] ?? 0;
              const color = ratingBand(value);
              return (
                <li key={group.key} className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[#c5d0dc]">{group.label}</span>
                    <span className="text-xl font-black tabular-nums leading-none" style={{ color }}>
                      {value}
                    </span>
                  </div>
                  <span className="relative mt-2 block h-1.5 overflow-hidden rounded-full bg-black/45">
                    <span className="block h-full rounded-full" style={{ width: `${value}%`, background: color }} />
                    <span className="absolute inset-y-0 left-[75%] w-px bg-white/40" />
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm leading-6 text-[#c5d0dc]">
            {note ?? "Overview attributes appear once there are enough games for this team."}
          </p>
        )}
      </div>
    </section>
  );
}

function Portrait({ image, name, size }: { image: string; name: string; size: "sm" | "lg" }) {
  if (image) {
    return (
      <img
        src={image}
        alt=""
        width={size === "lg" ? 320 : 96}
        height={size === "lg" ? 384 : 112}
        className={size === "lg" ? "player-home-photo" : "player-overview-photo"}
      />
    );
  }
  return (
    <div className={size === "lg" ? "player-home-photo player-home-fallback" : "player-overview-photo player-home-fallback"} aria-hidden="true">
      {firstName(name).slice(0, 1)}
    </div>
  );
}

function TabIcon({ id }: { id: PlayerProfileTab }) {
  const path =
    id === "home"
      ? "M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"
      : id === "overview"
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

function formLine(average: number) {
  const gap = Math.round((average - 6.5) * 10) / 10;
  if (gap >= 0.1) return `${gap.toFixed(1)} above a typical game`;
  if (gap <= -0.1) return `${Math.abs(gap).toFixed(1)} below a typical game`;
  return "In line with a typical game";
}
