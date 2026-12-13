import { HighlightReel } from "@/components/highlight-reel";
import { PlayerStatsBoard } from "@/components/player-stats-board";
import { PerformanceTrend } from "@/components/performance-trend";
import { matchRatingColor, matchRatingText } from "@/data/senior-ratings";
import { SeniorLogo } from "@/components/senior-logo";
import type { SeniorRatings } from "@/data/senior-ratings";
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
        <span className="inline-flex items-center gap-2 text-brand">
          <span className="h-3 w-3 rounded-sm bg-[#067642]" />
          {shortName}
        </span>
        <span className="inline-flex items-center gap-2 text-muted">
          <span className="h-3 w-3 rounded-sm bg-[#0b1016]/25" />
          Outfield average
        </span>
      </div>
      <div className="space-y-5">
        {attributes.map((attribute) => (
          <div key={attribute.label}>
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <p className="text-sm font-semibold text-brand">
                {attribute.label}
                {attribute.lowerIsBetter ? <span className="ml-2 text-xs font-medium text-muted">Lower is stronger</span> : null}
              </p>
              <p className="text-sm font-semibold tabular-nums text-brand">{points(attribute.player)}</p>
            </div>
            <div className="relative h-8">
              <div className="absolute inset-y-0 w-px bg-[#0b1016]/30" style={{ left: `${zero}%` }} />
              <Bar value={attribute.average} min={compareMin} max={compareMax} className="top-1 bg-[#0b1016]/25" />
              <Bar value={attribute.player} min={compareMin} max={compareMax} className="bottom-1 bg-[#067642]" />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Points per 20 minutes</p>
    </div>
  );
}

function Bar({ value, min, max, className }: { value: number; min: number; max: number; className: string }) {
  const start = share(Math.min(0, value), min, max);
  const end = share(Math.max(0, value), min, max);
  return <span className={`absolute h-3 rounded-sm ${className}`} style={{ left: `${start}%`, width: `${Math.max(end - start, 0.6)}%` }} />;
}

function DifferenceChart({ rows }: { rows: SeniorDifference[] }) {
  return (
    <div className="space-y-4">
      {rows.map((row) => {
        const zero = share(0, diffMin, diffMax);
        const start = share(Math.min(0, row.value), diffMin, diffMax);
        const end = share(Math.max(0, row.value), diffMin, diffMax);
        return (
          <div key={row.label} className="grid items-center gap-3 sm:grid-cols-[9rem_1fr_4.5rem]">
            <p className="text-sm font-semibold text-brand">{row.label}</p>
            <div className="relative h-7">
              <div className="absolute inset-y-0 w-px bg-[#0b1016]/30" style={{ left: `${zero}%` }} />
              <span
                className={`absolute top-1 h-5 rounded-sm ${row.value >= 0 ? "bg-[#067642]" : "bg-red-700"}`}
                style={{ left: `${start}%`, width: `${Math.max(end - start, 0.6)}%` }}
              />
            </div>
            <p className={`text-sm font-semibold tabular-nums sm:text-right ${row.value >= 0 ? "text-[#045530]" : "text-red-700"}`}>
              {signed(row.value)}
            </p>
          </div>
        );
      })}
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Difference from the outfield average. Positive is favourable.</p>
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
        <span className="inline-flex items-center gap-2 text-muted">
          <span className="h-3 w-3 rounded-sm bg-[#0b1016]/25" />
          {development.firstLabel}
        </span>
        <span className="inline-flex items-center gap-2 text-brand">
          <span className="h-3 w-3 rounded-sm bg-[#067642]" />
          {development.latestLabel}
        </span>
      </div>
      <div className="space-y-5">
        {development.rows.map((row) => (
          <div key={row.label} className="grid items-center gap-3 sm:grid-cols-[11rem_1fr_5.5rem]">
            <p className="text-sm font-semibold text-brand">
              {row.label}
              <span className="mt-0.5 block text-xs font-medium tabular-nums text-muted">
                {points(row.first)} to {points(row.latest)}
              </span>
            </p>
            <div className="relative h-8">
              <div className="absolute inset-y-0 w-px bg-[#0b1016]/30" style={{ left: `${zero}%` }} />
              <Bar value={row.first} min={developMin} max={developMax} className="top-1 bg-[#0b1016]/25" />
              <Bar value={row.latest} min={developMin} max={developMax} className="bottom-1 bg-[#067642]" />
            </div>
            <p className={`text-sm font-semibold tabular-nums sm:text-right ${row.improved ? "text-[#045530]" : "text-red-700"}`}>
              {signed(row.change)}
              <span className="mt-0.5 block text-xs font-medium">{row.improved ? "Improved" : "Declined"}</span>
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
  const label = dark ? "text-[#9aa6b6]" : "text-muted";
  const title = dark ? "text-[#e8b84a]" : "text-brand";
  return (
    <section className={dark ? "p-5 sm:p-6" : "seniors-panel mt-8 card p-6 shadow-sm sm:p-8"}>
      <h2 className={`text-xs font-bold uppercase tracking-[0.18em] ${title}`}>Match ratings</h2>
      <p className={`mt-2 max-w-2xl text-sm leading-6 ${label}`}>
        {average != null ? `Average ${matchRatingText(average)}. ` : ""}
        6.5 is a typical packing game for that role on this team. The rating rises when positive actions outweigh negative ones for the time on court.
      </p>
      <ul className="mt-4 divide-y divide-white/10">
        {matches.map((match, index) => (
          <li key={`${match.opponent}-${index}`} className="flex items-center justify-between gap-4 py-2 text-sm font-semibold">
            <span>{match.opponent}</span>
            <span className="text-lg font-black tabular-nums" style={{ color: match.rating == null ? undefined : matchRatingColor(match.rating) }}>
              {match.rating == null ? "—" : matchRatingText(match.rating)}
            </span>
          </li>
        ))}
        {average != null ? (
          <li className="flex items-center justify-between gap-4 py-2 text-sm font-bold">
            <span>Average</span>
            <span className="text-lg font-black tabular-nums" style={{ color: matchRatingColor(average) }}>
              {matchRatingText(average)}
            </span>
          </li>
        ) : null}
      </ul>
    </section>
  );
}

function heatClass(value: number) {
  if (value >= 0.1) return "bg-[#067642] text-white";
  if (value <= -0.1) return "bg-red-700 text-white";
  return "bg-[#0b1016]/10 text-[#0b1016]";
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
      <p className="mt-8 rounded-3xl border border-amber-200 bg-amber-50 px-6 py-5 text-base leading-7 text-amber-950">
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
    <section className="seniors-panel mt-8 card p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">National Futsal Series</h2>
        <a href={shown.sourceUrl} className="text-sm font-semibold text-brand underline-offset-4 hover:underline">
          National Futsal Series
        </a>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {tiles.map(([label, value]) => (
          <div key={label} className="seniors-tile rounded-2xl px-4 py-4">
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-deep">{label}</dt>
            <dd className="mt-2 text-3xl font-semibold tabular-nums text-brand">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm leading-6 text-muted">Read from Full-Time just now.</p>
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
      <p className="mt-8 rounded-3xl border border-amber-200 bg-amber-50 px-6 py-5 text-base leading-7 text-amber-950">
        The National Futsal League statistics could not be loaded. Refresh the page to read them again.
      </p>
    );
  }

  if (!record || lines.length === 0) return null;

  return (
    <section className="seniors-panel mt-8 card p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">National Futsal League</h2>
        <a
          href={record.profileUrl}
          className="text-sm font-semibold text-brand underline-offset-4 hover:underline"
        >
          League statistics
        </a>
      </div>
      <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-[0.14em] text-muted">
                {["Competition", "Apps", "Goals", "Yellows", "2nd yellow", "Reds"].map((heading) => (
                  <th key={heading} scope="col" className="px-3 py-2 font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => (
                <tr key={`${line.kind}-${line.competition}`} className="border-b border-line last:border-b-0">
                  <th scope="row" className="px-3 py-3 font-semibold text-brand">
                    {line.club}
                    <span className="mt-1 block text-xs font-medium uppercase tracking-[0.12em] text-muted">
                      {line.kind === "cup" ? "Cup" : "League"} · {line.competition}
                    </span>
                  </th>
                  <td className="px-3 py-3 tabular-nums">{line.appearances}</td>
                  <td className="px-3 py-3 tabular-nums">{line.goals}</td>
                  <td className="px-3 py-3 tabular-nums">{line.yellowCards}</td>
                  <td className="px-3 py-3 tabular-nums">{line.secondYellows}</td>
                  <td className="px-3 py-3 tabular-nums">{line.straightReds}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-sm leading-6 text-muted">Read from the National Futsal League statistics just now.</p>
        </div>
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
}) {
  const shortName = profile?.shortName ?? name.split(" ")[0] ?? name;
  const image = seniorPortrait(name);
  return (
    <article className="mt-8">
      <div className="seniors-hero relative overflow-hidden rounded-[2rem] text-white">
        <div className="h-1.5 bg-[#e8b84a]" />
        <SeniorLogo className="seniors-logo" />
        <div className={`grid items-end ${image ? "lg:grid-cols-[18rem_1fr]" : ""}`}>
          {image ? (
            <img src={image} alt="" width={320} height={384} className="mx-auto h-80 w-full max-w-xs object-contain object-bottom lg:h-[24rem] lg:max-w-none" />
          ) : null}
          <div className="px-6 py-6 pr-24 sm:px-8 sm:py-8 sm:pr-40">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f3d48a]">Futsal 360 · {side}</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-6xl">{profile?.name ?? name}</h1>
            {profile?.boots ? (
              <img src={profile.boots} alt={`${profile.name}'s futsal boots`} width={192} height={96} loading="lazy" className="mt-6 h-24 w-auto max-w-xs object-contain" />
            ) : null}
          </div>
        </div>
      </div>
      <SeasonRecord record={record} unavailable={recordUnavailable} />
      <LeagueRecord record={league} unavailable={leagueUnavailable} />
      {ratings ? (
        <div className="seniors-board mt-8 overflow-hidden rounded-lg border border-[#2a3344] text-[#e7edf4]">
          <PlayerStatsBoard ratings={ratings} name={shortName} average={profile?.averageRating ?? averageRating} teamAverage={teamAverage} />
        </div>
      ) : null}

      {profile ? (
      <>
      <section className="seniors-panel mt-8 card p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">{profile.shortName} against the average {side} outfield player</h2>
        <div className="mt-6">
          <CompareChart attributes={profile.attributes} shortName={profile.shortName} />
        </div>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-[0.14em] text-muted">
                <th scope="col" className="py-2 pr-4 font-semibold">Attribute</th>
                <th scope="col" className="py-2 pr-4 font-semibold">{profile.shortName}</th>
                <th scope="col" className="py-2 font-semibold">Average</th>
              </tr>
            </thead>
            <tbody>
              {profile.attributes.map((attribute) => (
                <tr key={attribute.label} className="border-b border-line last:border-b-0">
                  <th scope="row" className="py-3 pr-4 font-semibold text-brand">
                    {attribute.label}
                    {attribute.lowerIsBetter ? " ↓" : ""}
                  </th>
                  <td className="py-3 pr-4 font-semibold tabular-nums text-brand">{points(attribute.player)}</td>
                  <td className="py-3 tabular-nums text-muted">{points(attribute.average)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {profile.development ? (
        <section className="seniors-panel mt-8 card p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight text-brand">Performance development</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            {profile.development.firstLabel}: {profile.development.firstMatches}. {profile.development.latestLabel}:{" "}
            {profile.development.latestMatches}.
          </p>
          <div className="mt-6">
            <DevelopmentChart development={profile.development} />
          </div>
          <p className="mt-4 text-sm leading-6 text-muted">{profile.development.note}</p>
        </section>
      ) : null}

      <section className="seniors-panel mt-8 card p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Above or below average</h2>
        <div className="mt-6">
          <DifferenceChart rows={profile.differences} />
        </div>
      </section>

      {profile.matches.length > 0 ? (
      <section className="seniors-panel mt-8 card p-6 shadow-sm sm:p-8">
        <PerformanceTrend matches={profile.matches} average={profile.averageRating} tone="light" className="" />
        <h2 className="mt-8 text-2xl font-semibold tracking-tight text-brand">Each match</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          {profile.averageRating != null ? `Average match rating ${matchRatingText(profile.averageRating)}. ` : ""}
          6.5 is a typical packing game for that role on this team. The rating rises when positive actions outweigh negative ones for the time on court. The other columns are the gap against the other outfield players in that match. Green is better, red is below them.
          {profile.matchNote ? ` ${profile.matchNote}` : ""}
        </p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-center text-sm">
            <thead>
              <tr>
                <th scope="col" className="pb-3 pr-3 text-left font-semibold text-brand">
                  <span className="sr-only">Opponent</span>
                </th>
                <th scope="col" className="px-2 pb-3 font-semibold text-brand">Rating</th>
                {profile.matchColumns.map((column) => (
                  <th key={column} scope="col" className="px-2 pb-3 font-semibold text-brand">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {profile.matches.map((match, matchIndex) => (
                <tr key={`${match.opponent}-${matchIndex}`}>
                  <th scope="row" className="py-1.5 pr-3 text-left font-semibold text-brand">
                    {match.opponent}
                  </th>
                  <td className="p-1.5">
                    <span className="flex h-12 items-center justify-center rounded-xl text-lg font-black tabular-nums" style={{ color: match.rating == null ? undefined : matchRatingColor(match.rating) }}>
                      {match.rating == null ? "—" : matchRatingText(match.rating)}
                    </span>
                  </td>
                  {profile.matchColumns.map((column, index) => {
                    const value = match.values[index];
                    return (
                      <td key={`${match.opponent}-${column}`} className="p-1.5">
                        {value === undefined ? (
                          <span className="flex h-12 items-center justify-center rounded-xl text-muted">—</span>
                        ) : (
                          <span className={`flex h-12 items-center justify-center rounded-xl font-semibold tabular-nums ${heatClass(value)}`}>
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
                  <th scope="row" className="py-1.5 pr-3 text-left font-semibold text-brand">Average</th>
                  <td className="p-1.5">
                    <span className="flex h-12 items-center justify-center rounded-xl text-lg font-black tabular-nums" style={{ color: matchRatingColor(profile.averageRating) }}>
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
          <p className="mt-8 text-sm leading-6 text-white/70">Comparisons use only this team’s games, and only after three of them. This player is not in that comparison yet.</p>
          <MatchRatingSummary matches={packingMatches} average={averageRating} dark />
        </>
      )}
      <HighlightReel clips={clips.map((clip) => ({ ...clip, label: clip.kind }))} />
    </article>
  );
}
