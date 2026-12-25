import { HighlightReel } from "@/components/highlight-reel";
import { PlayerStatsBoard } from "@/components/player-stats-board";
import { PerformanceTrend } from "@/components/performance-trend";
import { AwardsCabinet } from "@/components/senior-awards";
import { matchRatingColor, matchRatingText } from "@/data/senior-ratings";
import { isYouthSide } from "@/data/senior-teams";
import { PlayerIdentity } from "@/components/player-header-name";
import type { SeniorRatings } from "@/data/senior-ratings";
import type { CabinetAward } from "@/data/senior-awards";
import type { PlayerOfTheMonth } from "@/data/senior-teams";
import type { HighlightClip } from "@/data/veo-highlights";
import { seniorPortrait, type SeniorAttribute, type SeniorDevelopment, type SeniorDifference, type SeniorProfile } from "@/data/senior-profiles";
import type { FullTimeRecord } from "@/lib/fulltime";
import type { NationalLeagueRecord } from "@/lib/national-league";

const compareMin = -10;
const compareMax = 40;
const diffMin = -20;
const diffMax = 24;

function points(value: number) {
  return value.toFixed(2);
}

function signed(value: number, digits = 2) {
  const text = Math.abs(value).toFixed(digits);
  if (value > 0 || value === 0) return `+${text}`;
  return `-${text}`;
}

function share(value: number, min: number, max: number) {
  return ((value - min) / (max - min)) * 100;
}

function CompareChart({ attributes, shortName }: { attributes: SeniorAttribute[]; shortName: string }) {
  const zero = share(0, compareMin, compareMax);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-4 text-sm font-semibold">
        <span className="inline-flex items-center gap-2 text-[#8fd14f]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#8fd14f] shadow-[0_0_10px_#8fd14f]" />
          {shortName}
        </span>
        <span className="inline-flex items-center gap-2 text-[#9aa6b6]">
          <span className="h-2.5 w-2.5 rounded-full bg-white/35" />
          Outfield average
        </span>
      </div>
      <div className="space-y-4">
        {attributes.map((attribute) => (
          <div key={attribute.label} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-3">
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <p className="text-sm font-semibold text-white">
                {attribute.label}
                {attribute.lowerIsBetter ? <span className="ml-2 text-xs font-medium text-[#9aa6b6]">Lower is stronger</span> : null}
              </p>
              <p className="text-sm font-black tabular-nums text-[#8fd14f]">{points(attribute.player)}</p>
            </div>
            <div className="relative h-7 rounded-full bg-black/40">
              <div className="absolute inset-y-0 w-px bg-[#e8b84a]/70" style={{ left: `${zero}%` }} />
              <Bar value={attribute.average} min={compareMin} max={compareMax} className="top-1 bg-white/25" />
              <Bar value={attribute.player} min={compareMin} max={compareMax} className="bottom-1 bg-[#8fd14f] shadow-[0_0_12px_rgba(143,209,79,0.55)]" />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#9aa6b6]">Points per 20 minutes</p>
    </div>
  );
}

function Bar({ value, min, max, className }: { value: number; min: number; max: number; className: string }) {
  const start = share(Math.min(0, value), min, max);
  const end = share(Math.max(0, value), min, max);
  return <span className={`absolute h-2.5 rounded-full ${className}`} style={{ left: `${start}%`, width: `${Math.max(end - start, 0.8)}%` }} />;
}

function DifferenceChart({ rows }: { rows: SeniorDifference[] }) {
  return (
    <div className="space-y-4">
      {rows.map((row) => {
        const zero = share(0, diffMin, diffMax);
        const start = share(Math.min(0, row.value), diffMin, diffMax);
        const end = share(Math.max(0, row.value), diffMin, diffMax);
        return (
          <div key={row.label} className="grid items-center gap-3 rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5 sm:grid-cols-[9rem_1fr_4.5rem]">
            <p className="text-sm font-semibold text-white">{row.label}</p>
            <div className="relative h-6 rounded-full bg-black/40">
              <div className="absolute inset-y-0 w-px bg-[#e8b84a]/70" style={{ left: `${zero}%` }} />
              <span
                className={`absolute top-1.5 h-3 rounded-full ${row.value >= 0 ? "bg-[#8fd14f] shadow-[0_0_12px_rgba(143,209,79,0.5)]" : "bg-[#ff7a72] shadow-[0_0_12px_rgba(255,122,114,0.45)]"}`}
                style={{ left: `${start}%`, width: `${Math.max(end - start, 0.8)}%` }}
              />
            </div>
            <p className={`text-sm font-black tabular-nums sm:text-right ${row.value >= 0 ? "text-[#8fd14f]" : "text-[#ff7a72]"}`}>
              {signed(row.value)}
            </p>
          </div>
        );
      })}
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9aa6b6]">Difference from the outfield average. Positive is favourable.</p>
    </div>
  );
}

const developMin = -2;
const developMax = 12;

function DevelopmentChart({ development }: { development: SeniorDevelopment }) {
  const zero = share(0, developMin, developMax);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-4 text-sm font-semibold">
        <span className="inline-flex items-center gap-2 text-[#9aa6b6]">
          <span className="h-2.5 w-2.5 rounded-full bg-white/35" />
          {development.firstLabel}
        </span>
        <span className="inline-flex items-center gap-2 text-[#8fd14f]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#8fd14f] shadow-[0_0_10px_#8fd14f]" />
          {development.latestLabel}
        </span>
      </div>
      <div className="space-y-3">
        {development.rows.map((row) => (
          <div key={row.label} className="grid items-center gap-3 rounded-2xl border border-white/10 bg-black/25 px-3 py-3 sm:grid-cols-[11rem_1fr_5.5rem]">
            <p className="text-sm font-semibold text-white">
              {row.label}
              <span className="mt-0.5 block text-xs font-medium tabular-nums text-[#9aa6b6]">
                {points(row.first)} to {points(row.latest)}
              </span>
            </p>
            <div className="relative h-7 rounded-full bg-black/40">
              <div className="absolute inset-y-0 w-px bg-[#e8b84a]/70" style={{ left: `${zero}%` }} />
              <Bar value={row.first} min={developMin} max={developMax} className="top-1 bg-white/25" />
              <Bar value={row.latest} min={developMin} max={developMax} className="bottom-1 bg-[#8fd14f] shadow-[0_0_12px_rgba(143,209,79,0.55)]" />
            </div>
            <p className={`text-sm font-black tabular-nums sm:text-right ${row.improved ? "text-[#8fd14f]" : "text-[#ff7a72]"}`}>
              {signed(row.change)}
              <span className="mt-0.5 block text-xs font-semibold">{row.improved ? "Improved" : "Declined"}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MatchRatingSummary({
  matches,
  average,
  dark = false,
}: {
  matches: { opponent: string; rating?: number }[];
  average: number | null;
  dark?: boolean;
}) {
  if (matches.length === 0) return null;
  return (
    <section className={dark ? "p-5 sm:p-6" : "mt-8"}>
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#3a3154_0%,#2c2540_72%)] p-4 text-[#e7edf4] sm:p-5">
        <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Match ratings</h2>
        <ul className="mt-4 space-y-2">
          {matches.map((match, index) => (
            <li key={`${match.opponent}-${index}`} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm font-semibold">
              <span>{match.opponent}</span>
              <span className="text-2xl font-black tabular-nums" style={{ color: match.rating == null ? "#9aa6b6" : matchRatingColor(match.rating) }}>
                {match.rating == null ? "—" : matchRatingText(match.rating)}
              </span>
            </li>
          ))}
          {average != null ? (
            <li className="flex items-center justify-between gap-4 rounded-2xl border border-[#e8b84a]/35 bg-[#e8b84a]/10 px-4 py-3 text-sm font-bold">
              <span className="text-[#f3d48a]">Average</span>
              <span className="text-2xl font-black tabular-nums" style={{ color: matchRatingColor(average) }}>
                {matchRatingText(average)}
              </span>
            </li>
          ) : null}
        </ul>
      </div>
    </section>
  );
}

function profileSeasonFacts(record: FullTimeRecord | null) {
  if (!record || [record.appearances, record.goals, record.assists, record.yellow, record.captain].every((value) => value === 0)) {
    return null;
  }
  return [
    ["Apps", record.appearances],
    ["Goals", record.goals],
    ["Assists", record.assists],
    ["Yellows", record.yellow],
    ["Captain", record.captain],
  ] as const;
}

function heatClass(value: number) {
  if (value >= 0.1) return "bg-[#2f9e44] text-white";
  if (value <= -0.1) return "bg-[#d64545] text-white";
  return "bg-white/10 text-white";
}

export function SeasonRecord({
  record,
  unavailable,
}: {
  record: FullTimeRecord | null;
  unavailable: boolean;
}) {
  if (unavailable) {
    return (
      <p className="mt-8 rounded-3xl border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-6 py-5 text-base leading-7 text-[#f3d48a]">
        The National Futsal Series record could not be loaded. Refresh the page to read it again.
      </p>
    );
  }

  if (!record || [record.appearances, record.goals, record.assists, record.yellow, record.captain].every((value) => value === 0)) {
    return null;
  }

  const shown = record;
  const tiles = [
    ["Appearances", shown.appearances],
    ["Goals", shown.goals],
    ["Assists", shown.assists],
    ["Yellow cards", shown.yellow],
    ["Captain", shown.captain],
  ];

  return (
    <section className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#3a3154_0%,#2c2540_72%)] p-5 text-[#e7edf4] sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">National Futsal Series</h2>
        <a href={shown.sourceUrl} className="text-sm font-semibold text-[#f3d48a] underline-offset-4 hover:underline">
          National Futsal Series
        </a>
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {tiles.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-black/30 px-4 py-4">
            <dt className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[#f3d48a]">{label}</dt>
            <dd className="mt-2 text-3xl font-black tabular-nums text-white">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs leading-5 text-[#9aa6b6]">Read from Full-Time just now.</p>
    </section>
  );
}

export function LeagueRecord({
  record,
  unavailable,
}: {
  record: NationalLeagueRecord | null;
  unavailable: boolean;
}) {
  const lines =
    record?.lines.filter((line) =>
      [line.appearances, line.goals, line.yellowCards, line.secondYellows, line.straightReds].some((value) => value > 0),
    ) ?? [];

  if (unavailable) {
    return (
      <p className="mt-8 rounded-3xl border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-6 py-5 text-base leading-7 text-[#f3d48a]">
        The National Futsal League statistics could not be loaded. Refresh the page to read them again.
      </p>
    );
  }

  if (!record || lines.length === 0) return null;

  return (
    <section className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#3a3154_0%,#2c2540_72%)] p-5 text-[#e7edf4] sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">National Futsal League</h2>
        <a href={record.profileUrl} className="text-sm font-semibold text-[#f3d48a] underline-offset-4 hover:underline">
          League statistics
        </a>
      </div>
      <ul className="mt-5 space-y-2">
        {lines.map((line) => (
          <li key={`${line.kind}-${line.competition}`} className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
            <p className="font-semibold text-white">{line.club}</p>
            <p className="mt-0.5 text-[0.65rem] font-medium uppercase tracking-[0.12em] text-[#9aa6b6]">
              {line.kind === "cup" ? "Cup" : "League"} · {line.competition}
            </p>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center sm:grid-cols-5">
              {[
                ["Apps", line.appearances],
                ["Goals", line.goals],
                ["Yellows", line.yellowCards],
                ["2nd yellow", line.secondYellows],
                ["Reds", line.straightReds],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-[#8ea0b5]">{label}</dt>
                  <dd className="mt-1 text-lg font-black tabular-nums text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs leading-5 text-[#9aa6b6]">Read from the National Futsal League statistics just now.</p>
    </section>
  );
}

export function SeniorProfileView({
  name,
  profile,
  ratings,
  record,
  recordUnavailable,
  league,
  leagueUnavailable,
  clips = [],
  side = "Seniors",
  packingMatches = [],
  averageRating = null,
  teamAverage = null,
  averageLabel = "Team average",
  awards = [],
  cabinet = null,
  trendFirst = false,
  mission = null,
  youthCard = false,
}: {
  name: string;
  profile: SeniorProfile | null;
  ratings: SeniorRatings | null;
  record: FullTimeRecord | null;
  recordUnavailable: boolean;
  league: NationalLeagueRecord | null;
  leagueUnavailable: boolean;
  clips?: HighlightClip[];
  side?: string;
  packingMatches?: { opponent: string; rating?: number }[];
  averageRating?: number | null;
  teamAverage?: SeniorRatings | null;
  averageLabel?: string;
  awards?: PlayerOfTheMonth[];
  cabinet?: { awards: CabinetAward[]; highest: CabinetAward[] } | null;
  trendFirst?: boolean;
  mission?: { title: string | null; text: string } | null;
  youthCard?: boolean;
}) {
  const shortName = profile?.shortName ?? name.split(" ")[0] ?? name;
  const image = seniorPortrait(name);
  const season = profileSeasonFacts(record);
  return (
    <article className={`mt-8${youthCard ? " youth-pack-stage" : ""}`}>
      <div className={`player-dashboard seniors-board overflow-hidden rounded-[2rem] border border-white/10 text-[#e7edf4] shadow-[0_28px_70px_rgba(0,0,0,0.35)]${youthCard ? " youth-pack-card" : ""}`}>
      <div className={`hidden h-1.5 bg-gradient-to-r xl:block ${youthCard ? "from-[#7dffa8] via-[#f6d98a] to-[#c4b5fd]" : "from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]"}`} />
      <div className="xl:grid xl:grid-cols-[18rem_minmax(0,1fr)] xl:items-start">
        <PlayerIdentity
          name={profile?.name ?? name}
          side={side}
          image={image}
          overall={ratings?.overall}
          awards={awards}
          boots={profile?.boots}
          facts={season}
          note={recordUnavailable ? "The National Futsal Series record could not be loaded." : null}
          mission={mission}
          youthCard={youthCard}
        />
        {ratings ? (
          <PlayerStatsBoard
            ratings={ratings}
            name={shortName}
            headlineName={profile?.name ?? name}
            average={profile?.averageRating ?? averageRating}
            teamAverage={teamAverage}
            averageLabel={averageLabel}
            chartFirst
            youth={Boolean(profile?.youth) || isYouthSide(side)}
            afterAverage={cabinet ? <AwardsCabinet awards={cabinet.awards} /> : null}
          />
        ) : cabinet ? (
          <div className="px-5 py-5 sm:px-6">
            <AwardsCabinet awards={cabinet.awards} />
          </div>
        ) : null}
      </div>
      </div>
      <LeagueRecord record={league} unavailable={leagueUnavailable} />

      {profile ? (
      <>
      {trendFirst && profile.matches.length > 0 ? (
      <section className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#3a3154_0%,#2c2540_72%)] p-5 text-[#e7edf4] sm:p-6">
        <PerformanceTrend matches={profile.matches} average={profile.averageRating} className="" />
      </section>
      ) : null}
      <section className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#3a3154_0%,#2c2540_72%)] p-5 text-[#e7edf4] sm:p-6">
        <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">{profile.shortName} against the average {side} outfield player</h2>
        <div className="mt-5">
          <CompareChart attributes={profile.attributes} shortName={profile.shortName} />
        </div>
        <div className="mt-5 flex justify-end gap-4 pr-4 text-[0.65rem] font-bold uppercase tracking-[0.12em]">
          <span className="text-[#8fd14f]">{profile.shortName}</span>
          <span className="w-14 text-right text-[#8ea0b5]">Average</span>
        </div>
        <ul className="mt-2 space-y-2">
          {profile.attributes.map((attribute) => (
            <li key={attribute.label} className="grid grid-cols-[1fr_auto_auto] items-center gap-4 rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm">
              <span className="font-semibold text-white">
                {attribute.label}
                {attribute.lowerIsBetter ? " ↓" : ""}
              </span>
              <span className="font-black tabular-nums text-[#8fd14f]">{points(attribute.player)}</span>
              <span className="w-14 text-right tabular-nums text-[#9aa6b6]">{points(attribute.average)}</span>
            </li>
          ))}
        </ul>
      </section>

      {profile.development ? (
        <section className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#3a3154_0%,#2c2540_72%)] p-5 text-[#e7edf4] sm:p-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Performance development</h2>
          <p className="mt-2 text-sm leading-6 text-[#9aa6b6]">
            {profile.development.firstLabel}: {profile.development.firstMatches}. {profile.development.latestLabel}:{" "}
            {profile.development.latestMatches}.
          </p>
          <div className="mt-5">
            <DevelopmentChart development={profile.development} />
          </div>
          <p className="mt-4 text-sm leading-6 text-[#9aa6b6]">{profile.development.note}</p>
        </section>
      ) : null}

      <section className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#3a3154_0%,#2c2540_72%)] p-5 text-[#e7edf4] sm:p-6">
        <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Above or below average</h2>
        <div className="mt-5">
          <DifferenceChart rows={profile.differences} />
        </div>
      </section>

      {profile.matches.length > 0 ? (
      <section className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#3a3154_0%,#2c2540_72%)] p-5 text-[#e7edf4] sm:p-6">
        {trendFirst ? null : <PerformanceTrend matches={profile.matches} average={profile.averageRating} className="" />}
        <h2 className={`${trendFirst ? "" : "mt-6 "}text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]`}>Each match</h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-center text-sm">
            <thead>
              <tr className="text-[0.65rem] uppercase tracking-[0.12em] text-[#8ea0b5]">
                <th scope="col" className="pb-2 pr-3 text-left font-bold">
                  <span className="sr-only">Opponent</span>
                </th>
                <th scope="col" className="px-1.5 pb-2 font-bold">Rating</th>
                {profile.matchColumns.map((column) => (
                  <th key={column} scope="col" className="px-1.5 pb-2 font-bold">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {profile.matches.map((match, matchIndex) => (
                <tr key={`${match.opponent}-${matchIndex}`}>
                  <th scope="row" className="py-1.5 pr-3 text-left font-semibold text-white">
                    {match.opponent}
                  </th>
                  <td className="p-1">
                    <span className="flex h-10 items-center justify-center rounded-xl bg-black/35 text-base font-black tabular-nums" style={{ color: match.rating == null ? "#9aa6b6" : matchRatingColor(match.rating) }}>
                      {match.rating == null ? "—" : matchRatingText(match.rating)}
                    </span>
                  </td>
                  {profile.matchColumns.map((column, index) => {
                    const value = match.values[index];
                    return (
                      <td key={`${match.opponent}-${column}`} className="p-1">
                        {value === undefined ? (
                          <span className="flex h-10 items-center justify-center rounded-xl bg-black/25 text-[#9aa6b6]">—</span>
                        ) : (
                          <span className={`flex h-10 items-center justify-center rounded-xl font-bold tabular-nums ${heatClass(value)}`}>
                            {signed(value, 1)}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {profile.averageRating != null ? (
                <tr>
                  <th scope="row" className="py-2 pr-3 text-left font-bold text-[#f3d48a]">Average</th>
                  <td className="p-1">
                    <span className="flex h-10 items-center justify-center rounded-xl bg-black/35 text-base font-black tabular-nums" style={{ color: matchRatingColor(profile.averageRating) }}>
                      {matchRatingText(profile.averageRating)}
                    </span>
                  </td>
                  {profile.matchColumns.map((column) => (
                    <td key={`average-${column}`} />
                  ))}
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
      ) : null}
      </>
      ) : (
        <>
          <p className="mt-8 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm leading-6 text-white/70">Comparisons use only this team’s games, and only after three of them. This player is not in that comparison yet.</p>
          <MatchRatingSummary matches={packingMatches} average={averageRating} dark />
        </>
      )}
      <HighlightReel clips={clips.map((clip) => ({ ...clip, label: clip.kind }))} />
    </article>
  );
}
