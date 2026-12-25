import { HighlightReel } from "@/components/highlight-reel";
import { StagePanel } from "@/components/stage-panel";
import { packingCoachReport, packingMission } from "@/data/packing-feedback";
import type { PackingMatch, PackingTotals } from "@/data/senior-leaderboard";
import { PerformanceTrend } from "@/components/performance-trend";
import { PlayerStatsBoard } from "@/components/player-stats-board";
import { AwardsCabinet } from "@/components/senior-awards";
import { PlayerIdentity } from "@/components/player-header-name";
import { matchRatingColor, matchRatingText, seniorRatings, type GoalContext, type SeniorRatings } from "@/data/senior-ratings";
import type { CabinetAward } from "@/data/senior-awards";
import { isYouthSide, type PlayerOfTheMonth, type SeniorSide } from "@/data/senior-teams";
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
  packing = [],
  packingMatches = [],
  teamAverage = null,
  averageLabel = "Team average",
  awards = [],
  cabinet = null,
}: {
  profile: SeniorProfile;
  record: FullTimeRecord | null;
  recordUnavailable: boolean;
  league: NationalLeagueRecord | null;
  leagueUnavailable: boolean;
  clips?: HighlightClip[];
  goals?: GoalContext | null;
  side?: SeniorSide;
  packing?: readonly PackingTotals[];
  packingMatches?: readonly PackingMatch[];
  teamAverage?: SeniorRatings | null;
  averageLabel?: string;
  awards?: PlayerOfTheMonth[];
  cabinet?: { awards: CabinetAward[]; highest: CabinetAward[] } | null;
}) {
  const ratings = seniorRatings(profile.name, goals, profile, false);
  const image = seniorPortrait(profile.name);
  const strengths = profile.differences.filter((row) => row.value >= 1).sort((a, b) => b.value - a.value);
  const weaknesses = profile.differences.filter((row) => row.value <= -1).sort((a, b) => a.value - b.value);
  const development = packingCoachReport(profile.name, side, packing, packingMatches)?.nextStep ?? null;
  const mission = packingMission(profile.name, side, packing, packingMatches);
  const season = seasonTiles(record);
  const leagueLines =
    league?.lines.filter((line) =>
      [line.appearances, line.goals, line.yellowCards, line.secondYellows, line.straightReds].some((value) => value > 0),
    ) ?? [];

  return (
    <article className={`player-dashboard seniors-board mt-8 overflow-hidden rounded-[2rem] border border-white/10 text-[#e7edf4] shadow-[0_28px_70px_rgba(0,0,0,0.35)]${isYouthSide(side) ? " youth-pack-card" : ""}`}>
      <div className={`hidden h-1.5 bg-gradient-to-r xl:block ${isYouthSide(side) ? "from-[#7dffa8] via-[#f6d98a] to-[#c4b5fd]" : "from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]"}`} />
      <div className={ratings ? "xl:grid xl:grid-cols-[18rem_minmax(0,1fr)] xl:items-start" : ""}>
        <PlayerIdentity
          name={profile.name}
          side={side}
          image={image}
          overall={ratings?.overall}
          awards={awards}
          boots={profile.boots}
          facts={season}
          note={recordUnavailable ? "The National Futsal Series record could not be loaded." : null}
          mission={mission}
          youthCard={isYouthSide(side)}
        />
        {ratings ? (
          <PlayerStatsBoard
            ratings={ratings}
            name={profile.shortName}
            headlineName={profile.name}
            average={profile.averageRating}
            teamAverage={teamAverage}
            averageLabel={averageLabel}
            chartFirst
            youth={Boolean(profile.youth) || isYouthSide(side)}
          />
        ) : (
          <section className="border-b border-[#2a3344] p-5 sm:p-6">
            <ProfileNotes strengths={strengths} weaknesses={weaknesses} />
            {cabinet ? <AwardsCabinet awards={cabinet.awards} /> : null}
            {development && !mission ? <DevelopmentPoint text={development} /> : null}
          </section>
        )}
      </div>
      {ratings ? (
        <section className="border-b border-white/10 p-5 sm:p-6">
          {cabinet ? <AwardsCabinet awards={cabinet.awards} /> : null}
          {development && !mission ? <DevelopmentPoint text={development} /> : null}
          <ProfileNotes strengths={strengths} weaknesses={weaknesses} />
        </section>
      ) : null}

      {profile.matches.length > 0 ? (
      <section className="p-5 sm:p-6">
        <PerformanceTrend matches={profile.matches} average={profile.averageRating} className="" />
        <div className="mt-5 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#3a3154_0%,#2c2540_72%)] p-4 sm:p-5">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Recent matches</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-center text-sm">
              <thead>
                <tr className="text-[0.65rem] uppercase tracking-[0.12em] text-[#8ea0b5]">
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
                    <th scope="row" className="py-1.5 pr-3 text-left text-sm font-semibold text-white">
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
                            <span className={`flex h-10 items-center justify-center rounded-xl font-bold tabular-nums ${tone(value)}`}>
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
                    <th scope="row" className="py-2 pr-3 text-left text-sm font-bold text-[#f3d48a]">Average</th>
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
        </div>
      </section>
      ) : null}
      <section className="px-5 pb-2 sm:px-6">
        {leagueLines.length > 0 ? (
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#3a3154_0%,#2c2540_72%)] p-4 sm:p-5">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#e8b84a]">National Futsal League</h3>
            <ul className="mt-4 space-y-2">
              {leagueLines.map((line) => (
                <li key={`${line.kind}-${line.competition}`} className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
                  <p className="font-semibold text-white">{line.club}</p>
                  <p className="mt-0.5 text-[0.65rem] font-medium uppercase tracking-[0.12em] text-[#9aa6b6]">
                    {line.kind === "cup" ? "Cup" : "League"} · {line.competition}
                  </p>
                  <dl className="mt-3 grid grid-cols-4 gap-2 text-center">
                    {[
                      ["Apps", line.appearances],
                      ["Goals", line.goals],
                      ["Yellows", line.yellowCards],
                      ["Reds", line.straightReds + line.secondYellows],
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
          </div>
        ) : null}
        {leagueUnavailable ? <p className="mt-4 rounded-2xl border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-4 py-3 text-sm text-[#e6c15a]">The National Futsal League statistics could not be loaded.</p> : null}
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
  if (strengths.length === 0 && weaknesses.length === 0) return null;
  const summary = [
    strengths.length > 0 ? `${strengths.length} strength${strengths.length === 1 ? "" : "s"}` : null,
    weaknesses.length > 0 ? `${weaknesses.length} weakness${weaknesses.length === 1 ? "" : "es"}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <details className="group mt-5 overflow-hidden rounded-2xl border border-white/10 bg-black/25">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-white marker:content-none [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">Strengths and weaknesses</span>
          <span className="mt-1 block text-xs font-medium text-[#9aa6b6]">{summary}</span>
        </span>
        <span className="text-lg leading-none text-[#f3d48a] transition group-open:rotate-45" aria-hidden="true">+</span>
      </summary>
      <div className="grid gap-3 border-t border-white/10 p-4">
        {strengths.length > 0 ? (
          <div className="rounded-2xl border border-[#3ddc6a]/25 bg-[#3ddc6a]/10 p-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#8fd14f]">Strengths</h3>
            <ul className="mt-3 space-y-2">
              {strengths.map((row) => (
                <li key={row.label} className="flex items-center justify-between gap-3 rounded-xl bg-black/30 px-3 py-2 text-sm">
                  <span>{row.label}</span>
                  <span className="font-black tabular-nums text-[#8fd14f]">{signed(row.value)}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {weaknesses.length > 0 ? (
          <div className="rounded-2xl border border-[#e08a3c]/30 bg-[#e08a3c]/10 p-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#f0b45a]">Weaknesses</h3>
            <ul className="mt-3 space-y-2">
              {weaknesses.map((row) => (
                <li key={row.label} className="flex items-center justify-between gap-3 rounded-xl bg-black/30 px-3 py-2 text-sm">
                  <span>{row.label}</span>
                  <span className="font-black tabular-nums text-[#f0b45a]">{signed(row.value)}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </details>
  );
}

function DevelopmentPoint({ text }: { text: string }) {
  return (
    <StagePanel className="mt-5">
      <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#f0b45a]">Next</p>
      <h2 className="mt-2 text-xl font-black tracking-tight text-white">Next step</h2>
      <p className="mt-3 text-base leading-7 text-[#c5d0dc]">{text}</p>
    </StagePanel>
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
