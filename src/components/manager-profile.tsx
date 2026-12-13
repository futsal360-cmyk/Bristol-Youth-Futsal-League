import { HighlightReel } from "@/components/highlight-reel";
import { PerformanceTrend } from "@/components/performance-trend";
import { PlayerStatsBoard } from "@/components/player-stats-board";
import { SeniorLogo } from "@/components/senior-logo";
import { matchRatingColor, matchRatingText, seniorRatings, type GoalContext, type SeniorRatings } from "@/data/senior-ratings";
import type { HighlightClip } from "@/data/veo-highlights";
import { seniorPortrait, type SeniorProfile } from "@/data/senior-profiles";
import type { FullTimeRecord } from "@/lib/fulltime";
import type { NationalLeagueRecord } from "@/lib/national-league";

function points(value: number) {
  return value.toFixed(2);
}

function signed(value: number) {
  const text = Math.abs(value).toFixed(2);
  if (value > 0 || value === 0) return `+${text}`;
  return `-${text}`;
}

function tone(value: number) {
  if (value >= 5) return "bg-[#2f9e44] text-white";
  if (value >= 1.5) return "bg-[#74c06a] text-[#10210f]";
  if (value >= -1.5) return "bg-[#e6c15a] text-[#2a2208]";
  if (value >= -5) return "bg-[#e08a3c] text-[#2a1606]";
  return "bg-[#d64545] text-white";
}

export function ManagerProfile({
  profile,
  record,
  recordUnavailable,
  league,
  leagueUnavailable,
  clips = [],
  goals = null,
  side = "Seniors",
  teamAverage = null,
}: {
  profile: SeniorProfile;
  record: FullTimeRecord | null;
  recordUnavailable: boolean;
  league: NationalLeagueRecord | null;
  leagueUnavailable: boolean;
  clips?: HighlightClip[];
  goals?: GoalContext | null;
  side?: string;
  teamAverage?: SeniorRatings | null;
}) {
  const ratings = seniorRatings(profile.name, goals, profile, false);
  const image = seniorPortrait(profile.name);
  const strengths = profile.differences.filter((row) => row.value >= 1).sort((a, b) => b.value - a.value);
  const weaknesses = profile.differences.filter((row) => row.value <= -1).sort((a, b) => a.value - b.value);
  const season = seasonTiles(record);
  const leagueLines =
    league?.lines.filter((line) =>
      [line.appearances, line.goals, line.yellowCards, line.secondYellows, line.straightReds].some((value) => value > 0),
    ) ?? [];

  return (
    <article className="seniors-board mt-8 overflow-hidden rounded-lg border border-[#2a3344] text-[#e7edf4]">
      <header className="seniors-hero relative overflow-hidden">
        <div className="h-1.5 bg-[#e8b84a]" />
        <SeniorLogo className="seniors-logo" />
        <div className="grid items-end sm:grid-cols-[16rem_1fr]">
          {image ? (
            <img src={image} alt="" width={320} height={384} className="mx-auto h-80 w-full max-w-xs object-contain object-bottom sm:h-[24rem] sm:max-w-none" />
          ) : (
            <div />
          )}
          <div className="px-5 pb-6 pr-24 pt-5 sm:px-8 sm:pb-8 sm:pr-40 sm:pt-8">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360 · {side}</p>
            <h1 className="mt-2 text-4xl font-black uppercase leading-none tracking-tight text-white sm:text-6xl">{profile.name}</h1>
            {profile.boots ? (
              <img src={profile.boots} alt={`${profile.name}'s futsal boots`} width={192} height={96} loading="lazy" className="mt-5 h-20 w-auto max-w-[16rem] object-contain sm:h-24" />
            ) : null}
            {season ? (
              <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {season.map(([label, value]) => (
                  <div key={label} className="bg-black/25 px-3 py-2">
                    <dt className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[#f3d48a]">{label}</dt>
                    <dd className="mt-1 text-2xl font-black tabular-nums text-white">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {recordUnavailable ? (
              <p className="mt-4 text-sm text-[#f3d48a]">The National Futsal Series record could not be loaded.</p>
            ) : null}
          </div>
        </div>
      </header>

      {ratings ? (
        <PlayerStatsBoard ratings={ratings} name={profile.shortName} average={profile.averageRating} teamAverage={teamAverage}>
          <ProfileNotes strengths={strengths} weaknesses={weaknesses} />
        </PlayerStatsBoard>
      ) : (
        <section className="border-b border-[#2a3344] p-5 sm:p-6">
          <ProfileNotes strengths={strengths} weaknesses={weaknesses} />
        </section>
      )}

      {profile.matches.length > 0 ? (
      <section className="p-5 sm:p-6">
        <PerformanceTrend matches={profile.matches} average={profile.averageRating} className="" />
        <h2 className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Recent matches</h2>
        <p className="mt-1 text-xs leading-5 text-[#9aa6b6]">
          {profile.averageRating != null ? `Average match rating ${matchRatingText(profile.averageRating)}. ` : ""}
          6.5 is a typical packing game for that role on this team. The rating rises when positive actions outweigh negative ones for the time on court.
          {profile.matchNote ? ` ${profile.matchNote}` : ""}
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-center text-sm">
            <thead>
              <tr className="text-[0.65rem] uppercase tracking-[0.12em] text-[#9aa6b6]">
                <th scope="col" className="pb-2 pr-3 text-left font-bold">Opponent</th>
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
                  <th scope="row" className="py-1 pr-3 text-left text-sm font-semibold">
                    {match.opponent}
                  </th>
                  <td className="p-1">
                    <span className="flex h-9 items-center justify-center text-base font-black tabular-nums" style={{ color: match.rating == null ? undefined : matchRatingColor(match.rating) }}>
                      {match.rating == null ? "—" : matchRatingText(match.rating)}
                    </span>
                  </td>
                  {profile.matchColumns.map((column, index) => {
                    const value = match.values[index];
                    return (
                      <td key={`${match.opponent}-${column}`} className="p-1">
                        {value === undefined ? (
                          <span className="flex h-9 items-center justify-center text-[#9aa6b6]">—</span>
                        ) : (
                          <span className={`flex h-9 items-center justify-center font-bold tabular-nums ${tone(value)}`}>
                            {signed(value)}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {profile.averageRating != null ? (
                <tr>
                  <th scope="row" className="py-2 pr-3 text-left text-sm font-bold">Average</th>
                  <td className="p-1">
                    <span className="flex h-9 items-center justify-center text-base font-black tabular-nums" style={{ color: matchRatingColor(profile.averageRating) }}>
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
      <section className="p-5 sm:p-6">
        {leagueLines.length > 0 ? (
          <div className="mt-6 overflow-x-auto">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#e8b84a]">National Futsal League</h3>
            <table className="mt-3 w-full min-w-[32rem] border-collapse text-left text-sm">
              <thead>
                <tr className="text-[0.65rem] uppercase tracking-[0.12em] text-[#9aa6b6]">
                  {["Competition", "Apps", "Goals", "Yellows", "Reds"].map((heading) => (
                    <th key={heading} scope="col" className="border-b border-[#2a3344] px-2 py-2 font-bold">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leagueLines.map((line) => (
                  <tr key={`${line.kind}-${line.competition}`} className="border-b border-[#2a3344]">
                    <th scope="row" className="px-2 py-2 font-semibold">
                      {line.club}
                      <span className="mt-0.5 block text-[0.65rem] font-medium uppercase tracking-[0.12em] text-[#9aa6b6]">
                        {line.kind === "cup" ? "Cup" : "League"} · {line.competition}
                      </span>
                    </th>
                    <td className="px-2 py-2 tabular-nums">{line.appearances}</td>
                    <td className="px-2 py-2 tabular-nums">{line.goals}</td>
                    <td className="px-2 py-2 tabular-nums">{line.yellowCards}</td>
                    <td className="px-2 py-2 tabular-nums">{line.straightReds + line.secondYellows}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        {leagueUnavailable ? <p className="mt-4 text-sm text-[#e6c15a]">The National Futsal League statistics could not be loaded.</p> : null}
      </section>
      <div className="px-5 pb-6 sm:px-6">
        <HighlightReel clips={clips.map((clip) => ({ ...clip, label: clip.kind }))} />
      </div>
    </article>
  );
}

function ProfileNotes({
  strengths,
  weaknesses,
}: {
  strengths: { label: string; value: number }[];
  weaknesses: { label: string; value: number }[];
}) {
  return (
    <>
      <h2 className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Profile</h2>
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#74c06a]">Strengths</h3>
          <ul className="mt-2 space-y-2">
            {strengths.map((row) => (
              <li key={row.label} className="flex items-center justify-between gap-3 text-sm">
                <span>{row.label}</span>
                <span className="font-bold tabular-nums text-[#74c06a]">{signed(row.value)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#e08a3c]">Weaknesses</h3>
          <ul className="mt-2 space-y-2">
            {weaknesses.map((row) => (
              <li key={row.label} className="flex items-center justify-between gap-3 text-sm">
                <span>{row.label}</span>
                <span className="font-bold tabular-nums text-[#e08a3c]">{signed(row.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

function seasonTiles(record: FullTimeRecord | null) {
  if (!record || [record.appearances, record.goals, record.yellow, record.captain].every((value) => value === 0)) {
    return null;
  }
  return [
    ["Apps", record.appearances],
    ["Goals", record.goals],
    ["Yellows", record.yellow],
    ["Captain", record.captain],
  ] as const;
}
