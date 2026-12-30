"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import { SeniorTeamSummary, type TeamSummary } from "@/components/senior-team-summary";
import { matchRatingColor, matchRatingText } from "@/data/senior-ratings";
import {
  attackingStats,
  coachingInsight,
  comparisonBoards,
  competitionChoices,
  defensiveStats,
  developmentOpportunities,
  filterSideGames,
  fixturesFrom,
  focusChoices,
  formatMatchDate,
  oneDecimal,
  percentText,
  recordedFixtures,
  sampleStatusLabel,
  seasonChoices,
  signed,
  squadPacking,
  teamTotals,
  trendMetrics,
  trendSeries,
  whole,
  type FixturePack,
  type PackingFocus,
  type PackingStat,
  type SampleStatus,
  type TrainingArea,
  type TeamPackingFilters,
  type TrendMetric,
  type TrendMode,
} from "@/data/team-packing";
import { seniorSlug } from "@/data/seniors";
import { averagePackingRating, minimumSideGames, ratedPackingMatches, seniorSides, sideQuery, type SeniorSide, type SideGame } from "@/data/senior-teams";

const teamTrendColor: Record<string, string> = {
  Seniors: "#e8b84a",
  Development: "#8fd14f",
  Reserves: "#c4b5fd",
};

const youthTrendColors = ["#e8b84a", "#8fd14f", "#c4b5fd", "#7eb6ff", "#ff8d86", "#f3d48a"];

function trendColor(side: string, index: number) {
  return teamTrendColor[side] ?? youthTrendColors[index % youthTrendColors.length];
}

const emptyFilters: TeamPackingFilters = { season: "all", competition: "all", from: "", to: "" };

export function TeamPackingBoard({
  games,
  side,
  linked,
  scorer,
  playerHrefs,
  compareSides = [...seniorSides],
  view = "full",
}: {
  games: SideGame[];
  side: string;
  linked: boolean;
  scorer: { name: string; href: string; goals: number } | null;
  playerHrefs?: Record<string, string>;
  compareSides?: string[];
  view?: "full" | "squad" | "team";
}) {
  const hrefFor = useCallback(
    (name: string) =>
      playerHrefs?.[name] ?? `/seniors/${seniorSlug(name)}?team=${sideQuery((seniorSides as readonly string[]).includes(side) ? (side as SeniorSide) : "Seniors")}`,
    [playerHrefs, side],
  );
  const [filters, setFilters] = useState<TeamPackingFilters>(emptyFilters);
  const [focus, setFocus] = useState<PackingFocus>("overall");
  const [metric, setMetric] = useState<TrendMetric>("net");
  const [mode, setMode] = useState<TrendMode>("match");
  const [compareTeams, setCompareTeams] = useState(false);
  const [visibleSides, setVisibleSides] = useState<string[]>(compareSides);
  const [sort, setSort] = useState<{ key: string; direction: "asc" | "desc" }>({ key: "contribution", direction: "desc" });
  const [openPriority, setOpenPriority] = useState<TrainingArea | null>(null);
  const seasons = seasonChoices(games, side);
  const competitions = competitionChoices(games, side, filters.season);
  const filtered = useMemo(() => filterSideGames(games, side, filters), [games, side, filters]);
  const fixtures = useMemo(() => fixturesFrom(filtered), [filtered]);
  const totals = teamTotals(fixtures);
  const attack = attackingStats(fixtures);
  const defence = defensiveStats(fixtures);
  const insight = coachingInsight(fixtures);
  const recorded = recordedFixtures(fixtures);
  const points = trendSeries(fixtures, metric, mode);
  const metricMeta = trendMetrics.find((item) => item.id === metric) ?? trendMetrics[0];
  const teamSeries = useMemo(
    () =>
      compareSides.map((team, index) => ({
        side: team,
        color: trendColor(team, index),
        points: trendSeries(fixturesFrom(filterSideGames(games, team, filters)), metric, mode),
      })),
    [games, filters, metric, mode, compareSides],
  );
  const rows = useMemo(() => squadPacking(filtered, side, focus), [filtered, side, focus]);
  const comparisons = useMemo(() => comparisonBoards(filtered, side), [filtered, side]);
  const summary = useMemo(() => buildSummary(filtered, side, scorer, hrefFor), [filtered, side, scorer, hrefFor]);
  const datesActive = filters.from !== "" || filters.to !== "";
  const narrowed = filters.season !== "all" || filters.competition !== "all" || datesActive;
  const opportunities = openPriority ? developmentOpportunities(filtered, side, openPriority) : null;

  function setFilter(patch: Partial<TeamPackingFilters>) {
    setFilters((current) => {
      const next = { ...current, ...patch };
      if (patch.season && patch.season !== current.season && next.competition !== "all") {
        const stillThere = competitionChoices(games, side, next.season).includes(next.competition);
        if (!stillThere) next.competition = "all";
      }
      return next;
    });
  }

  const showTeam = view !== "squad";
  const showSquad = view !== "team";

  return (
    <div className="mt-5 grid gap-4">
      {showTeam ? (
      <>
      <section className="rounded-[1.75rem] border border-[#6d28d9]/40 bg-black/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Team performance</h2>
            <p className="mt-1 text-sm text-[#c5d0dc]">Packing from the csv output sheet, for {side} games in this view.</p>
          </div>
          <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:grid-cols-2 lg:grid-cols-4">
            <Filter label="Season" value={filters.season} onChange={(season) => setFilter({ season })}>
              <option value="all">All seasons</option>
              {seasons.map((season) => (
                <option key={season} value={season}>{season}</option>
              ))}
            </Filter>
            <Filter label="Competition" value={filters.competition} onChange={(competition) => setFilter({ competition })}>
              <option value="all">All competitions</option>
              {competitions.map((code) => (
                <option key={code} value={code}>{code}</option>
              ))}
            </Filter>
            <Filter label="From" value={filters.from} onChange={(from) => setFilter({ from })} type="date" />
            <Filter label="To" value={filters.to} onChange={(to) => setFilter({ to })} type="date" />
          </div>
        </div>
        <p className="mt-3 text-xs leading-5 text-[#9aa6b6]">{viewDescription(filters, recorded)}</p>
        {datesActive ? (
          <button type="button" className="mt-3 mr-4 text-xs font-semibold text-[#f3d48a] underline-offset-4 hover:underline" onClick={() => setFilter({ from: "", to: "" })}>
            Clear dates
          </button>
        ) : null}
        {filters.season !== "all" || filters.competition !== "all" ? (
          <button type="button" className="mt-3 text-xs font-semibold text-[#f3d48a] underline-offset-4 hover:underline" onClick={() => setFilter({ season: "all", competition: "all" })}>
            Clear season and competition
          </button>
        ) : null}
        <SeniorTeamSummary summary={summary} linked={linked} />
        {narrowed && scorer ? (
          <p className="mt-3 text-xs leading-5 text-[#9aa6b6]">Top scorer stays on the league goal record. That record is not split by season, competition or date.</p>
        ) : null}
        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
          <PackTile label="Positive actions" value={whole(totals.positive)} change={totals.positiveChange} negative={false} />
          <PackTile label="Negative actions" value={whole(totals.negative)} change={totals.negativeChange} negative />
          <PackTile label="Net packing" value={signed(totals.net)} change={totals.netChange} negative={false} signedValue={totals.net} />
          <PackTile label="Net per match" value={totals.perMatch == null ? "—" : signed(totals.perMatch)} change={null} negative={false} signedValue={totals.perMatch} />
        </div>
        <p className="mt-3 text-xs leading-5 text-[#9aa6b6]">
          Net packing is positive actions minus negative actions. Averages divide by the matches in this view that have a recorded court time.
          {totals.netChange ? ` The percentage compares the latest ${totals.netChange.matches} matches in this view with the previous ${totals.netChange.matches}.` : " A percentage needs two equal blocks of at least two matches inside this view, and an earlier average that is not zero."}
        </p>
      </section>

      <Fold title="Team packing profile">
        <div className="grid gap-5 lg:grid-cols-2">
          <StatGroup title="Attacking" stats={attack} />
          <StatGroup title="Defensive" stats={defence} />
        </div>
      </Fold>

      <Fold title="Team coaching insight">
        {insight ? (
          <div className="grid gap-4">
            <InsightBlock title="Strengths" lines={insight.strengths} />
            <InsightBlock title="Weaknesses" lines={insight.weaknesses} />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#e8b84a]">Recommended training priorities</h3>
              <div className="mt-2 grid gap-3">
                {insight.priorities.map((item) => (
                  <div key={item.area}>
                    <p className="text-sm leading-6 text-[#e7edf4]">{item.text}</p>
                    <button
                      type="button"
                      aria-expanded={openPriority === item.area}
                      className="mt-1 text-xs font-semibold text-[#c4b5fd] underline-offset-4 hover:underline"
                      onClick={() => setOpenPriority((current) => (current === item.area ? null : item.area))}
                    >
                      {openPriority === item.area ? "Hide players" : "Players with room to develop"}
                    </button>
                    {openPriority === item.area ? <DevelopmentList area={item.area} opportunities={opportunities} linked={linked} hrefFor={hrefFor} /> : null}
                  </div>
                ))}
              </div>
            </div>
            <p className="text-sm leading-6 text-[#e7edf4]">{insight.receives}</p>
          </div>
        ) : (
          <p className="text-sm text-[#9aa6b6]">No packing actions in this view.</p>
        )}
      </Fold>

      <Fold title="Attacking performance">
        <MatchBreakdown
          rows={recorded}
          columns={[
            { label: "Positive passes", pick: (fixture) => fixture.positivePasses },
            { label: "Negative passes", pick: (fixture) => fixture.negativePasses, negative: true },
            { label: "Positive dribbles", pick: (fixture) => fixture.positiveDribbles },
            { label: "Negative dribbles", pick: (fixture) => fixture.negativeDribbles, negative: true },
            { label: "Positive receives", pick: (fixture) => fixture.positiveReceiving },
          ]}
        />
      </Fold>

      <Fold title="Defensive performance">
        <MatchBreakdown
          rows={recorded}
          columns={[
            { label: "Positive interceptions", pick: (fixture) => fixture.positiveInvolvement },
            { label: "Negative tackles", pick: (fixture) => fixture.negativeTackles, negative: true },
            { label: "Negative following runners", pick: (fixture) => fixture.negativeRuns, negative: true },
          ]}
        />
      </Fold>

      <Fold title="Packing trends">
        <div className="flex flex-wrap gap-2">
          <Filter label="Metric" value={metric} onChange={(value) => setMetric(value as TrendMetric)}>
            {trendMetrics.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </Filter>
          <div className="flex items-end gap-1" role="group" aria-label="Trend view">
            {(["match", "rolling", "season"] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={mode === item}
                className={`h-10 rounded-full px-3 text-xs font-bold uppercase tracking-[0.12em] ${mode === item ? "bg-[#e8b84a] text-[#1a1204]" : "bg-white/10 text-[#e7edf4]"}`}
                onClick={() => setMode(item)}
              >
                {item === "match" ? "Match" : item === "rolling" ? "Rolling average" : "Season average"}
              </button>
            ))}
          </div>
          <div className="flex items-end">
            <button
              type="button"
              aria-pressed={compareTeams}
              className={`h-10 rounded-full px-3 text-xs font-bold uppercase tracking-[0.12em] ${compareTeams ? "bg-[#6d28d9] text-white" : "bg-white/10 text-[#e7edf4]"}`}
              onClick={() => {
                setCompareTeams((current) => !current);
                setVisibleSides(compareSides);
              }}
            >
              {compareTeams ? "Hide other teams" : "Compare other teams"}
            </button>
          </div>
        </div>
        {compareTeams ? (
          <CompareTrendChart
            series={teamSeries}
            visible={visibleSides}
            current={side}
            metric={metric}
            mode={mode}
            label={metricMeta?.label ?? "Packing"}
            onToggle={(team) =>
              setVisibleSides((current) => (current.includes(team) ? current.filter((item) => item !== team) : [...current, team]))
            }
          />
        ) : (
          <TrendChart points={points} metric={metric} negative={metricMeta?.negative ?? false} mode={mode} label={metricMeta?.label ?? "Packing"} />
        )}
      </Fold>

      </>
      ) : null}

      {showSquad ? (
      <Fold title="Squad">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Packing focus">
          {focusChoices.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={focus === item.id}
              className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] ${focus === item.id ? "bg-[#6d28d9] text-white" : "bg-white/10 text-[#e7edf4]"}`}
              onClick={() => setFocus(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs leading-5 text-[#9aa6b6]">
          The table leads with established players, then the developing sample, then limited data. Established is 4 or more appearances, developing sample is 2 or 3, and limited data is 1. Contribution, positive and negative are per 20 minutes of recorded court time. Trend is the latest appearances minus the same number of earlier appearances, using that same per-20-minute contribution. Each period needs at least {minimumSideGames} appearances. A higher trend is an improvement: fewer negative actions raise it, and fewer positive actions lower it. Receiving has no negative action on the sheet.
        </p>
        <div className="mt-4 grid gap-2 md:hidden">
          <div className="flex flex-wrap gap-1" role="group" aria-label="Sort squad">
            {([
              ["appearances", "Apps"],
              ["contribution", "Contribution"],
              ["positive", "Positive"],
              ["negative", "Negative"],
              ["rating", "Rating"],
              ["trend", "Trend"],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] ${sort.key === key ? "bg-white text-[#1a1204]" : "bg-white/10 text-[#e7edf4]"}`}
                onClick={() => setSort((current) => ({ key, direction: current.key === key && current.direction === "desc" ? "asc" : "desc" }))}
              >
                {label}{sort.key === key ? (sort.direction === "desc" ? " ↓" : " ↑") : ""}
              </button>
            ))}
          </div>
          {[...rows].sort((left, right) => compareRows(left, right, sort)).map((row) => {
            const href = hrefFor(row.name);
            return (
              <article key={row.name} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-white">
                      {linked ? <Link href={href} className="underline decoration-[#e8b84a]/50 underline-offset-4 hover:decoration-[#e8b84a]">{row.name}</Link> : row.name}
                    </p>
                    <p className="mt-0.5 text-[0.65rem] font-bold uppercase tracking-[0.12em]" style={{ color: statusColor(row.status) }}>{sampleStatusLabel[row.status]}</p>
                  </div>
                  <p className="shrink-0 text-lg font-black tabular-nums" style={{ color: row.rating == null ? "#9aa6b6" : matchRatingColor(row.rating) }}>{row.rating == null ? "—" : matchRatingText(row.rating)}</p>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <dt className="font-bold uppercase tracking-[0.12em] text-[#c4b5fd]">Apps</dt>
                    <dd className="mt-0.5 tabular-nums text-[#e7edf4]">{row.appearances}</dd>
                  </div>
                  <div>
                    <dt className="font-bold uppercase tracking-[0.12em] text-[#c4b5fd]">Contribution</dt>
                    <dd className="mt-0.5 tabular-nums" style={{ color: tone(row.contribution) }}>{rateText(row.contribution)}</dd>
                  </div>
                  <div>
                    <dt className="font-bold uppercase tracking-[0.12em] text-[#c4b5fd]">Positive</dt>
                    <dd className="mt-0.5 tabular-nums text-[#8fd14f]">{rateText(row.positive)}</dd>
                  </div>
                  <div>
                    <dt className="font-bold uppercase tracking-[0.12em] text-[#c4b5fd]">Negative</dt>
                    <dd className="mt-0.5 tabular-nums text-[#ff8d86]">{row.negative == null ? "—" : oneDecimal(row.negative)}</dd>
                  </div>
                  <div>
                    <dt className="font-bold uppercase tracking-[0.12em] text-[#c4b5fd]">Trend</dt>
                    <dd className="mt-0.5 tabular-nums" style={{ color: tone(row.trend) }}>{row.trend == null ? "—" : signed(row.trend)}</dd>
                  </div>
                </dl>
              </article>
            );
          })}
          {rows.length === 0 ? <p className="text-sm text-[#9aa6b6]">No recorded appearances in this view.</p> : null}
        </div>
        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm text-[#e7edf4]">
            <thead>
              <tr className="text-[0.65rem] uppercase tracking-[0.12em] text-[#c4b5fd]">
                <th className="pb-2 pr-3 font-bold">Player</th>
                {([
                  ["appearances", "Apps"],
                  ["contribution", "Contribution"],
                  ["positive", "Positive"],
                  ["negative", "Negative"],
                  ["rating", "Rating"],
                  ["trend", "Trend"],
                ] as const).map(([key, label]) => (
                  <th key={key} className="px-2 pb-2 text-right font-bold">
                    <button type="button" className="underline-offset-4 hover:underline" onClick={() => setSort((current) => ({ key, direction: current.key === key && current.direction === "desc" ? "asc" : "desc" }))}>
                      {label}{sort.key === key ? (sort.direction === "desc" ? " ↓" : " ↑") : ""}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...rows].sort((left, right) => compareRows(left, right, sort)).map((row) => {
                const href = hrefFor(row.name);
                return (
                  <tr key={row.name} className="border-t border-white/10">
                    <th scope="row" className="py-2 pr-3 font-semibold text-white">
                      {linked ? <Link href={href} className="underline decoration-[#e8b84a]/50 underline-offset-4 hover:decoration-[#e8b84a]">{row.name}</Link> : row.name}
                      <span className="mt-0.5 block text-[0.65rem] font-bold uppercase tracking-[0.12em]" style={{ color: statusColor(row.status) }}>{sampleStatusLabel[row.status]}</span>
                    </th>
                    <td className="px-2 py-2 text-right tabular-nums">{row.appearances}</td>
                    <td className="px-2 py-2 text-right tabular-nums" style={{ color: tone(row.contribution) }}>{rateText(row.contribution)}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-[#8fd14f]">{rateText(row.positive)}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-[#ff8d86]">{row.negative == null ? "—" : oneDecimal(row.negative)}</td>
                    <td className="px-2 py-2 text-right font-black tabular-nums" style={{ color: row.rating == null ? "#9aa6b6" : matchRatingColor(row.rating) }}>{row.rating == null ? "—" : matchRatingText(row.rating)}</td>
                    <td className="px-2 py-2 text-right tabular-nums" style={{ color: tone(row.trend) }}>{row.trend == null ? "—" : signed(row.trend)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 ? <p className="mt-3 text-sm text-[#9aa6b6]">No recorded appearances in this view.</p> : null}
        </div>
      </Fold>
      ) : null}

      {showTeam ? (
      <Fold title="Against the team average">
        <p className="text-xs leading-5 text-[#9aa6b6]">
          The average uses established players and the developing sample. Limited data is left out. Every figure is per 20 minutes of that player’s own court time.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {comparisons.map((board) => (
            <article key={board.label} className="rounded-2xl border border-white/10 bg-black/25 p-3">
              <h3 className="text-sm font-black text-white">{board.label}</h3>
              <p className="mt-1 text-xs leading-5 text-[#9aa6b6]">{board.note} Average {oneDecimal(board.average)}.</p>
              <ul className="mt-3 grid gap-1">
                {board.rows.map((row) => (
                  <li key={row.name} className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 break-words text-[#e7edf4]">{row.name}</span>
                    <span className="shrink-0 tabular-nums" style={{ color: tone(row.delta) }}>
                      {oneDecimal(row.value)} <span className="text-xs">{signed(row.delta)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        {comparisons.length === 0 ? <p className="mt-3 text-sm text-[#9aa6b6]">Not enough players with two appearances in this view.</p> : null}
      </Fold>
      ) : null}
    </div>
  );
}

function buildSummary(
  games: readonly SideGame[],
  side: string,
  scorer: { name: string; href: string; goals: number } | null,
  hrefFor: (name: string) => string,
): TeamSummary {
  const fixtures = fixturesFrom(games.filter((game) => game.side === side));
  const results = fixtures.flatMap((fixture) => (fixture.result ? [fixture.result] : []));
  const names = [...new Set(games.filter((game) => game.side === side).map((game) => game.name))];
  const ratings = names.flatMap((name) => {
    const rating = averagePackingRating(name, side, games);
    return rating == null ? [] : [rating];
  });
  const best = names
    .flatMap((name) => {
      const played = ratedPackingMatches(name, side, games).length;
      if (played < minimumSideGames) return [];
      const rating = averagePackingRating(name, side, games);
      if (rating == null) return [];
      return [{ name, href: hrefFor(name), rating, played }];
    })
    .sort((left, right) => right.rating - left.rating || right.played - left.played || left.name.localeCompare(right.name, "en"))[0];
  const improved = names
    .flatMap((name) => {
      const rated = ratedPackingMatches(name, side, games).flatMap((match) => (match.rating == null || !match.date ? [] : [{ date: match.date, rating: match.rating }]));
      if (rated.length < minimumSideGames) return [];
      const chronological = [...rated].sort((left, right) => left.date.localeCompare(right.date));
      const half = Math.floor(chronological.length / 2);
      const mean = (rows: { rating: number }[]) => rows.reduce((sum, row) => sum + row.rating, 0) / rows.length;
      const change = Math.round((mean(chronological.slice(half)) - mean(chronological.slice(0, half))) * 10) / 10;
      return [{ name, href: hrefFor(name), change }];
    })
    .sort((left, right) => right.change - left.change || left.name.localeCompare(right.name, "en"))[0];
  return {
    played: fixtures.length,
    won: results.filter((result) => result === "W").length,
    drawn: results.filter((result) => result === "D").length,
    lost: results.filter((result) => result === "L").length,
    rating: ratings.length === 0 ? null : Math.round((ratings.reduce((sum, value) => sum + value, 0) / ratings.length) * 10) / 10,
    form: fixtures.slice(-5).flatMap((fixture) => (fixture.result ? [fixture.result] : [])),
    best: best ? { name: best.name, href: best.href, rating: best.rating } : null,
    scorer,
    improved: improved ? { name: improved.name, href: improved.href, change: improved.change } : null,
  };
}

function Filter({
  label,
  value,
  onChange,
  children,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children?: ReactNode;
  type?: string;
}) {
  const field = "h-10 w-full rounded-xl border border-white/15 bg-black/40 px-2 text-sm text-white";
  return (
    <label className="grid gap-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#c4b5fd]">
      {label}{type === "date" && value ? " · Active" : ""}
      {type === "date" ? (
        <span className="relative block">
          <input type="date" value={value} aria-label={value ? `${label} ${formatMatchDate(value)}` : `${label}, no date selected`} className={`${field} ${value ? "text-white" : "text-transparent"}`} onChange={(event) => onChange(event.target.value)} />
          {value ? null : (
            <span className="pointer-events-none absolute inset-0 flex items-center rounded-xl bg-[#100c16] px-2 text-sm font-semibold normal-case tracking-normal text-[#f3d48a]">{label === "From" ? "Any start date" : "Any end date"}</span>
          )}
        </span>
      ) : (
        <select value={value} className={field} onChange={(event) => onChange(event.target.value)}>
          {children}
        </select>
      )}
    </label>
  );
}

function Fold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details open className="min-w-0 w-full rounded-[1.75rem] border border-[#6d28d9]/35 bg-[radial-gradient(circle_at_top,#2a1844_0%,#100c16_72%)] p-4 sm:p-5">
      <summary className="cursor-pointer text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">{title}</summary>
      <div className="mt-4">{children}</div>
    </details>
  );
}

function PackTile({
  label,
  value,
  change,
  negative,
  signedValue,
}: {
  label: string;
  value: string;
  change: { percent: number; matches: number } | null;
  negative: boolean;
  signedValue?: number | null;
}) {
  const color = signedValue == null ? (negative ? "#ff8d86" : "#8fd14f") : tone(negative ? -signedValue : signedValue);
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2.5">
      <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#e8b84a]">{label}</p>
      <p className="mt-1 text-2xl font-black tabular-nums leading-none" style={{ color }}>{value}</p>
      {change?.percent == null ? null : (
        <p className="mt-1 text-xs font-semibold tabular-nums" style={{ color: tone(negative ? -change.percent : change.percent) }}>
          {percentText(change.percent)} vs the previous {change.matches} matches
        </p>
      )}
    </div>
  );
}

function StatGroup({ title, stats }: { title: string; stats: PackingStat[] }) {
  const max = Math.max(...stats.map((item) => item.total), 1);
  return (
    <div>
      <h3 className="text-sm font-black text-white">{title}</h3>
      <ul className="mt-3 grid gap-3">
        {stats.map((item) => {
          return (
            <li key={item.label}>
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 text-sm font-semibold text-[#e7edf4]">{item.label}</p>
                <p className="shrink-0 text-right text-sm font-black tabular-nums" style={{ color: item.negative ? "#ff8d86" : "#8fd14f" }}>
                  <span className="block">{whole(item.total)}</span>
                  <span className="mt-0.5 block text-xs font-semibold text-[#9aa6b6]">{item.perMatch == null ? "—" : `${oneDecimal(item.perMatch)} / match over ${item.matchCount}`}</span>
                </p>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-black/40">
                <div className="h-full rounded-full" style={{ width: `${Math.max(2, (item.total / max) * 100)}%`, background: item.negative ? "#e05a4f" : "#3ddc6a" }} />
              </div>
              {item.change?.percent == null ? null : (
                <p className="mt-1 text-xs font-semibold tabular-nums" style={{ color: tone(item.negative ? -item.change.percent : item.change.percent) }}>
                  {percentText(item.change.percent)} vs the previous {item.change.matches} matches
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function InsightBlock({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div>
      <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#e8b84a]">{title}</h3>
      <div className="mt-2 grid gap-2">
        {lines.map((line) => (
          <p key={line} className="text-sm leading-6 text-[#e7edf4]">{line}</p>
        ))}
      </div>
    </div>
  );
}

function MatchBreakdown({
  rows,
  columns,
}: {
  rows: FixturePack[];
  columns: { label: string; pick: (fixture: FixturePack) => number; negative?: boolean }[];
}) {
  if (rows.length === 0) return <p className="text-sm text-[#9aa6b6]">No matches with packing in this view. Matches without a recorded court time are left out.</p>;
  const totals = columns.map((column) => rows.reduce((sum, row) => sum + column.pick(row), 0));
  return (
    <details>
      <summary className="cursor-pointer text-sm font-semibold text-[#c4b5fd]">Match breakdown</summary>
      <div className="mt-3 grid gap-2 md:hidden">
        {rows.map((row) => (
          <article key={row.key} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-3">
            <p className="text-sm font-semibold text-white">{formatMatchDate(row.date)}</p>
            <p className="text-xs text-[#9aa6b6]">{row.opponent}</p>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-xs">
              {columns.map((column) => (
                <div key={column.label}>
                  <dt className="font-bold uppercase tracking-[0.12em] text-[#c4b5fd]">{column.label}</dt>
                  <dd className="mt-0.5 tabular-nums" style={{ color: column.negative ? "#ff8d86" : "#8fd14f" }}>{whole(column.pick(row))}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
        <article className="rounded-2xl border border-white/10 bg-black/25 px-3 py-3">
          <p className="text-sm font-semibold text-white">Total</p>
          <p className="text-xs text-[#9aa6b6]">Per match over {rows.length}</p>
          <dl className="mt-2 grid grid-cols-2 gap-2 text-xs">
            {columns.map((column, index) => (
              <div key={column.label}>
                <dt className="font-bold uppercase tracking-[0.12em] text-[#c4b5fd]">{column.label}</dt>
                <dd className="mt-0.5 tabular-nums text-[#e7edf4]">{whole(totals[index] ?? 0)}</dd>
                <dd className="tabular-nums text-[#9aa6b6]">{oneDecimal((totals[index] ?? 0) / rows.length)}</dd>
              </div>
            ))}
          </dl>
        </article>
      </div>
      <div className="mt-3 hidden overflow-x-auto md:block">
        <table className="w-full min-w-[36rem] border-collapse text-left text-xs text-[#e7edf4]">
          <thead>
            <tr className="text-[0.65rem] uppercase tracking-[0.12em] text-[#c4b5fd]">
              <th className="pb-2 pr-3 font-bold">Date</th>
              <th className="pb-2 pr-3 font-bold">Opponent</th>
              {columns.map((column) => (
                <th key={column.label} className="px-2 pb-2 text-right font-bold">{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-t border-white/10">
                <td className="py-2 pr-3">{formatMatchDate(row.date)}</td>
                <td className="py-2 pr-3">{row.opponent}</td>
                {columns.map((column) => (
                  <td key={column.label} className="px-2 py-2 text-right tabular-nums" style={{ color: column.negative ? "#ff8d86" : "#8fd14f" }}>{whole(column.pick(row))}</td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-white/20 font-bold">
              <td className="py-2 pr-3" colSpan={2}>Total</td>
              {totals.map((total, index) => (
                <td key={columns[index]?.label} className="px-2 py-2 text-right tabular-nums">{whole(total)}</td>
              ))}
            </tr>
            <tr>
              <td className="py-1 pr-3 text-[#9aa6b6]" colSpan={2}>Per match over {rows.length}</td>
              {totals.map((total, index) => (
                <td key={`${columns[index]?.label}-rate`} className="px-2 py-1 text-right tabular-nums text-[#9aa6b6]">{oneDecimal(total / rows.length)}</td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="mt-2 text-xs leading-5 text-[#9aa6b6]">These totals use the same {rows.length} {rows.length === 1 ? "match" : "matches"} as the profile. A match with no recorded court time is left out, and a recorded zero stays a zero.</p>
    </details>
  );
}

function TrendChart({ points, metric, negative, mode, label }: { points: { date: string; opponent: string; value: number; window: number }[]; metric: TrendMetric; negative: boolean; mode: TrendMode; label: string }) {
  const [active, setActive] = useState<number | null>(null);
  if (points.length === 0) return <p className="mt-4 text-sm text-[#9aa6b6]">No matches with packing in this view. Matches without a recorded time are left out, not plotted as zero.</p>;
  const width = 720;
  const height = 300;
  const pad = { left: 58, right: 16, top: 28, bottom: 72 };
  const values = points.map((point) => point.value);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 0);
  const span = max - min || 1;
  const x = (index: number) => pad.left + (points.length === 1 ? (width - pad.left - pad.right) / 2 : (index / (points.length - 1)) * (width - pad.left - pad.right));
  const y = (value: number) => pad.top + ((max - value) / span) * (height - pad.top - pad.bottom);
  const zero = y(0);
  const axisName = mode === "rolling" ? "3-match rolling average" : mode === "season" ? "Season average" : "Match total";
  const hovered = active == null ? null : points[active];
  const previous = active != null && active > 0 ? points[active - 1] : null;
  const movement = hovered && previous ? hovered.value - previous.value : null;
  const improved = movement == null ? null : negative ? movement < 0 : movement > 0;
  return (
    <div className="mt-4">
      <p className="text-xs leading-5 text-[#9aa6b6]">
        {mode === "rolling"
          ? "Rolling average: each point averages this match with the previous two. The opening matches use one or two games when three are not available yet."
          : mode === "season"
            ? "Season average: each point averages every recorded match from the first date in this view up to that match."
            : "Each point is the total for that match."}
        {` ${movementSentence(metric)} `}
        Green is an improvement on the previous point. Red is a decline. The first point has no earlier point, so it stays gold. The vertical axis is the {axisName.toLowerCase()}. The horizontal axis is the match date.
      </p>
      <div className="relative">
          <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${label} ${axisName}`} className="block h-auto w-full max-w-full" onMouseLeave={() => setActive(null)}>
          <text x="18" y={height / 2} transform={`rotate(-90 18 ${height / 2})`} textAnchor="middle" fill="#c4b5fd" fontSize="11">{axisName}</text>
          {[max, 0, min].filter((value, index, list) => list.indexOf(value) === index).map((value) => (
            <g key={value}>
              <line x1={pad.left} x2={width - pad.right} y1={y(value)} y2={y(value)} stroke="#ffffff" strokeOpacity={value === 0 ? 0.28 : 0.08} />
              <text x={pad.left - 8} y={y(value) + 3} textAnchor="end" fill="#c5d0dc" fontSize="10">{whole(value)}</text>
            </g>
          ))}
          {points.slice(1).map((point, index) => {
            const prior = points[index];
            if (!prior) return null;
            const delta = point.value - prior.value;
            const better = negative ? delta < 0 : delta > 0;
            const stroke = delta === 0 ? "#e6c15a" : better ? "#3ddc6a" : "#e05a4f";
            const midX = (x(index) + x(index + 1)) / 2;
            const midY = (y(prior.value) + y(point.value)) / 2;
            return (
              <g key={`${point.date}-segment`}>
                <line x1={x(index)} y1={y(prior.value)} x2={x(index + 1)} y2={y(point.value)} stroke={stroke} strokeWidth="2.5" />
                <text x={midX} y={midY - 8} textAnchor="middle" fill={stroke} fontSize="10">{signed(delta)}</text>
              </g>
            );
          })}
          {points.map((point, index) => {
            const shortDate = formatMatchDate(point.date).replace(/ \d{4}$/, "");
            const valueY = y(point.value) < pad.top + 16 ? y(point.value) + 16 : y(point.value) - 10;
            return (
              <g key={`${point.date}-${point.opponent}`}>
                <text x={x(index)} y={valueY} textAnchor="middle" fill={changeTone(points, index, negative)} fontSize="10">{mode === "match" ? whole(point.value) : oneDecimal(point.value)}</text>
                <circle cx={x(index)} cy={y(point.value)} r={active === index ? 6 : 4} fill={changeTone(points, index, negative)} />
                <rect x={x(index) - 16} y={pad.top} width="32" height={height - pad.top - 28} fill="transparent" onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} />
                <text transform={`rotate(-40 ${x(index)} ${height - 16})`} x={x(index)} y={height - 16} textAnchor="end" fill="#c5d0dc" fontSize="10">{shortDate}</text>
                <title>{`${formatMatchDate(point.date)} vs ${point.opponent}: ${oneDecimal(point.value)}`}</title>
              </g>
            );
          })}
        </svg>
        {hovered && active != null ? (
          <div
            className="pointer-events-none absolute z-10 max-w-56 rounded-xl border border-[#6d28d9]/50 bg-[#140e1c] px-3 py-2 text-xs leading-5 text-[#e7edf4] shadow-lg"
            style={{ left: `${(x(active) / width) * 100}%`, top: `${(y(hovered.value) / height) * 100}%`, transform: "translate(-50%, -120%)" }}
          >
            <p className="font-bold text-white">{formatMatchDate(hovered.date)} vs {hovered.opponent}</p>
            <p>{label}: {mode === "match" ? whole(hovered.value) : oneDecimal(hovered.value)}</p>
            <p className="text-[#c4b5fd]">{mode === "rolling" ? `Rolling average of ${hovered.window} ${hovered.window === 1 ? "match" : "matches"}` : mode === "season" ? `Season average of ${hovered.window} ${hovered.window === 1 ? "match" : "matches"}` : "Match total"}</p>
            {movement == null ? null : (
              <p style={{ color: improved ? "#3ddc6a" : movement === 0 ? "#e6c15a" : "#e05a4f" }}>
                {movement === 0 ? "No change on the previous point" : `${signed(movement)} on the previous point. ${improved ? "Improvement" : "Decline"}.`}
              </p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function CompareTrendChart({
  series,
  visible,
  current,
  metric,
  mode,
  label,
  onToggle,
}: {
  series: { side: string; color: string; points: { date: string; opponent: string; value: number; window: number }[] }[];
  visible: string[];
  current: string;
  metric: TrendMetric;
  mode: TrendMode;
  label: string;
  onToggle: (side: string) => void;
}) {
  const [active, setActive] = useState<string | null>(null);
  const shown = series.filter((item) => visible.includes(item.side) && item.points.length > 0);
  const dates = [...new Set(shown.flatMap((item) => item.points.map((point) => point.date)))].sort();
  if (dates.length === 0) {
    return <p className="mt-4 text-sm text-[#9aa6b6]">No matches with packing in this view for the selected teams.</p>;
  }
  const width = 720;
  const height = 300;
  const pad = { left: 58, right: 16, top: 28, bottom: 72 };
  const values = shown.flatMap((item) => item.points.map((point) => point.value));
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 0);
  const span = max - min || 1;
  const x = (date: string) => {
    const index = dates.indexOf(date);
    return pad.left + (dates.length === 1 ? (width - pad.left - pad.right) / 2 : (index / (dates.length - 1)) * (width - pad.left - pad.right));
  };
  const y = (value: number) => pad.top + ((max - value) / span) * (height - pad.top - pad.bottom);
  const axisName = mode === "rolling" ? "3-match rolling average" : mode === "season" ? "Season average" : "Match total";
  const hovered = active
    ? shown.flatMap((item) => {
        const point = item.points.find((entry) => entry.date === active);
        return point ? [{ side: item.side, color: item.color, point }] : [];
      })
    : [];

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Teams on the chart">
        {series.map((item) => {
          const on = visible.includes(item.side);
          return (
            <button
              key={item.side}
              type="button"
              aria-pressed={on}
              className={`inline-flex h-8 items-center gap-2 rounded-full border px-3 text-xs font-semibold ${on ? "border-white/20 bg-white/10 text-white" : "border-white/10 bg-transparent text-[#9aa6b6]"}`}
              onClick={() => onToggle(item.side)}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: item.color, opacity: on ? 1 : 0.35 }} />
              {item.side}
              {item.side === current ? " · this team" : ""}
              {item.points.length === 0 ? " · no matches" : ""}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs leading-5 text-[#9aa6b6]">
        Each line is that team’s own packing in this view, using the same season, competition and date filters. The horizontal axis is the match date, so teams can sit on different dates.
        {mode === "rolling"
          ? " Rolling average uses that team’s own previous matches."
          : mode === "season"
            ? " Season average uses that team’s own matches from the first date in this view."
            : " Each point is that team’s total for the match."}
        {` ${movementSentence(metric)}`}
      </p>
      <div className="relative min-w-0">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${label} compared across teams`} className="block h-auto w-full max-w-full" onMouseLeave={() => setActive(null)}>
          <text x="18" y={height / 2} transform={`rotate(-90 18 ${height / 2})`} textAnchor="middle" fill="#c4b5fd" fontSize="11">{axisName}</text>
          {[max, 0, min].filter((value, index, list) => list.indexOf(value) === index).map((value) => (
            <g key={value}>
              <line x1={pad.left} x2={width - pad.right} y1={y(value)} y2={y(value)} stroke="#ffffff" strokeOpacity={value === 0 ? 0.28 : 0.08} />
              <text x={pad.left - 8} y={y(value) + 3} textAnchor="end" fill="#c5d0dc" fontSize="10">{whole(value)}</text>
            </g>
          ))}
          {shown.map((item) => (
            <g key={item.side}>
              {item.points.slice(1).map((point, index) => {
                const prior = item.points[index];
                if (!prior) return null;
                return (
                  <line
                    key={`${item.side}-${point.date}-${point.opponent}`}
                    x1={x(prior.date)}
                    y1={y(prior.value)}
                    x2={x(point.date)}
                    y2={y(point.value)}
                    stroke={item.color}
                    strokeWidth={item.side === current ? 3 : 2}
                    strokeOpacity={item.side === current ? 1 : 0.85}
                  />
                );
              })}
              {item.points.map((point) => (
                <circle
                  key={`${item.side}-${point.date}-${point.opponent}-dot`}
                  cx={x(point.date)}
                  cy={y(point.value)}
                  r={active === point.date ? 5.5 : item.side === current ? 4.5 : 3.5}
                  fill={item.color}
                />
              ))}
            </g>
          ))}
          {dates.map((date, index) => {
            const shortDate = formatMatchDate(date).replace(/ \d{4}$/, "");
            const step = dates.length > 12 ? Math.ceil(dates.length / 8) : 1;
            const showLabel = index === 0 || index === dates.length - 1 || index % step === 0;
            return (
              <g key={date}>
                <rect x={x(date) - 12} y={pad.top} width="24" height={height - pad.top - 28} fill="transparent" onMouseEnter={() => setActive(date)} onFocus={() => setActive(date)} />
                {showLabel ? (
                  <text transform={`rotate(-40 ${x(date)} ${height - 16})`} x={x(date)} y={height - 16} textAnchor="end" fill="#c5d0dc" fontSize="10">{shortDate}</text>
                ) : null}
              </g>
            );
          })}
        </svg>
        {hovered.length > 0 && active ? (
          <div
            className="pointer-events-none absolute z-10 max-w-56 rounded-xl border border-[#6d28d9]/50 bg-[#140e1c] px-3 py-2 text-xs leading-5 text-[#e7edf4] shadow-lg"
            style={{ left: `${(x(active) / width) * 100}%`, top: "18%", transform: "translate(-50%, 0)" }}
          >
            <p className="font-bold text-white">{formatMatchDate(active)}</p>
            {hovered.map((item) => (
              <p key={item.side}>
                <span style={{ color: item.color }}>{item.side}</span>
                {`: ${mode === "match" ? whole(item.point.value) : oneDecimal(item.point.value)} vs ${item.point.opponent}`}
              </p>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function movementSentence(metric: TrendMetric) {
  if (metric === "net") return "Net packing rises when positive actions rise or negative actions fall, so a higher number is an improvement and a lower number is a decline.";
  const item = trendMetrics.find((entry) => entry.id === metric);
  if (item?.negative) return "This counts a negative action, so a lower number is an improvement and a higher number is a decline.";
  return "This counts a positive action, so a higher number is an improvement and a lower number is a decline.";
}

function viewDescription(filters: TeamPackingFilters, recorded: FixturePack[]) {
  const first = recorded[0];
  const last = recorded[recorded.length - 1];
  const season = filters.season === "all" ? "All seasons" : filters.season;
  const competition = filters.competition === "all" ? "all competitions" : filters.competition;
  const dates = filters.from || filters.to
    ? `Date filter active: ${filters.from ? formatMatchDate(filters.from) : "any start"} to ${filters.to ? formatMatchDate(filters.to) : "any end"}. An end date on its own keeps every earlier match. Clearing dates keeps the selected season and competition.`
    : "No date filter. Empty boxes say Any start date and Any end date, so they are not today.";
  const span = first && last ? ` Every section below uses these ${recorded.length} matches, from ${formatMatchDate(first.date)} to ${formatMatchDate(last.date)}.` : " No matches with packing are in this view.";
  return `${season}, ${competition}. ${dates}${span}`;
}

function changeTone(points: { value: number }[], index: number, negative: boolean) {
  const current = points[index];
  const previous = points[index - 1];
  if (!current || !previous) return "#e6c15a";
  const delta = current.value - previous.value;
  if (delta === 0) return "#e6c15a";
  const improved = negative ? delta < 0 : delta > 0;
  return improved ? "#3ddc6a" : "#e05a4f";
}

function statusRank(status: SampleStatus) {
  if (status === "established") return 0;
  if (status === "developing") return 1;
  return 2;
}

function tone(value: number | null) {
  if (value == null) return "#9aa6b6";
  if (value > 0) return "#3ddc6a";
  if (value < 0) return "#e05a4f";
  return "#e6c15a";
}

function rateText(value: number | null) {
  return value == null ? "—" : oneDecimal(value);
}

function statusColor(status: SampleStatus) {
  if (status === "established") return "#8fd14f";
  if (status === "developing") return "#e8b84a";
  return "#e6c15a";
}

function DevelopmentList({
  area,
  opportunities,
  linked,
  hrefFor,
}: {
  area: TrainingArea;
  opportunities: ReturnType<typeof developmentOpportunities>;
  linked: boolean;
  hrefFor: (name: string) => string;
}) {
  return (
    <div className="mt-2 rounded-2xl border border-white/10 bg-black/25 p-3">
      <p className="text-xs leading-5 text-[#9aa6b6]">
        Established players below the established average for {area.toLowerCase()}, per 20 minutes. This is an area to develop. It uses the positive and negative actions in this area together, so one action does not decide it.
      </p>
      {opportunities == null || opportunities.players.length === 0 ? (
        <p className="mt-2 text-sm text-[#e7edf4]">No established player is below the average in this area.</p>
      ) : (
        <ul className="mt-2 grid gap-2">
          {opportunities.players.map((player) => {
            const href = hrefFor(player.name);
            return (
              <li key={player.name} className="text-sm leading-6 text-[#e7edf4]">
                {linked ? <Link href={href} className="font-semibold text-white underline decoration-[#e8b84a]/50 underline-offset-4 hover:decoration-[#e8b84a]">{player.name}</Link> : <span className="font-semibold text-white">{player.name}</span>}
                {` is ${oneDecimal(player.gap)} per 20 minutes below the established average of ${oneDecimal(opportunities.average)}. The rate is ${oneDecimal(player.rate)}`}
                {player.positive != null ? `, from ${oneDecimal(player.positive)} positive` : ""}
                {player.negative != null ? ` and ${oneDecimal(player.negative)} negative actions per 20 minutes` : ""}
                {`, across ${player.appearances} appearances.`}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function compareRows(
  left: { name: string; appearances: number; status: SampleStatus; contribution: number | null; positive: number | null; negative: number | null; rating: number | null; trend: number | null },
  right: typeof left,
  sort: { key: string; direction: "asc" | "desc" },
) {
  const statusOrder = statusRank(left.status) - statusRank(right.status);
  if (statusOrder !== 0) return statusOrder;
  const pick = (row: typeof left) => {
    if (sort.key === "appearances") return row.appearances;
    if (sort.key === "positive") return row.positive;
    if (sort.key === "negative") return row.negative;
    if (sort.key === "rating") return row.rating;
    if (sort.key === "trend") return row.trend;
    return row.contribution;
  };
  const leftValue = pick(left);
  const rightValue = pick(right);
  if (leftValue == null && rightValue == null) return left.name.localeCompare(right.name, "en");
  if (leftValue == null) return 1;
  if (rightValue == null) return -1;
  const difference = sort.direction === "desc" ? rightValue - leftValue : leftValue - rightValue;
  return difference === 0 ? left.name.localeCompare(right.name, "en") : difference;
}
