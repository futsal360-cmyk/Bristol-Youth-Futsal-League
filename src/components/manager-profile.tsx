import { HighlightReel } from "@/components/highlight-reel";
import { StagePanel } from "@/components/stage-panel";
import { PerformanceTrend } from "@/components/performance-trend";
import { PlayerStatsBoard } from "@/components/player-stats-board";
import { AwardsCabinet } from "@/components/senior-awards";
import { MonthAwards } from "@/components/senior-leaderboard";
import { SeniorLogo } from "@/components/senior-logo";
import { matchRatingColor, matchRatingText, seniorRatings, type GoalContext, type SeniorRatings } from "@/data/senior-ratings";
import type { CabinetAward } from "@/data/senior-awards";
import type { PlayerOfTheMonth } from "@/data/senior-teams";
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
  side?: string;
  teamAverage?: SeniorRatings | null;
  averageLabel?: string;
  awards?: PlayerOfTheMonth[];
  cabinet?: { awards: CabinetAward[]; highest: CabinetAward[] } | null;
}) {
  const ratings = seniorRatings(profile.name, goals, profile, false);
  const image = seniorPortrait(profile.name);
  const strengths = profile.differences.filter((row) => row.value >= 1).sort((a, b) => b.value - a.value);
  const weaknesses = profile.differences.filter((row) => row.value <= -1).sort((a, b) => a.value - b.value);
  const development = developmentPoint(profile.differences);
  const season = seasonTiles(record);
  const leagueLines =
    league?.lines.filter((line) =>
      [line.appearances, line.goals, line.yellowCards, line.secondYellows, line.straightReds].some((value) => value > 0),
    ) ?? [];

  return (
    <article className="seniors-board mt-8 overflow-hidden rounded-[2rem] border border-white/10 text-[#e7edf4] shadow-[0_28px_70px_rgba(0,0,0,0.35)]">
      <header className="seniors-hero relative overflow-visible">
        <div className="h-1.5 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
        <SeniorLogo className="seniors-logo" />
        <div className="grid items-end sm:grid-cols-[16rem_1fr]">
          {image ? (
            <img src={image} alt="" width={320} height={384} className="mx-auto h-80 w-full max-w-xs object-contain object-bottom drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)] sm:h-[24rem] sm:max-w-none" />
          ) : (
            <div />
          )}
          <div className="px-5 pb-6 pr-24 pt-5 sm:px-8 sm:pb-8 sm:pr-40 sm:pt-8">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360 · {side}</p>
            <h1 className="mt-2 text-4xl font-black uppercase leading-none tracking-tight text-white sm:text-6xl">{profile.name}</h1>
            <MonthAwards awards={awards} />
            {profile.boots ? (
              <img src={profile.boots} alt={`${profile.name}'s futsal boots`} width={192} height={96} loading="lazy" className="mt-5 h-20 w-auto max-w-[16rem] rounded-2xl bg-white object-contain px-3 py-2 shadow-[0_12px_30px_rgba(0,0,0,0.28)] sm:h-24" />
            ) : null}
            {season ? (
              <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {season.map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2.5 backdrop-blur-sm">
                    <dt className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[#f3d48a]">{label}</dt>
                    <dd className="mt-1 text-2xl font-black tabular-nums text-white">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {recordUnavailable ? (
              <p className="mt-4 rounded-2xl border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-3 py-2 text-sm text-[#f3d48a]">The National Futsal Series record could not be loaded.</p>
            ) : null}
          </div>
        </div>
      </header>
      {ratings ? (
        <PlayerStatsBoard
          ratings={ratings}
          name={profile.shortName}
          average={profile.averageRating}
          teamAverage={teamAverage}
          averageLabel={averageLabel}
          afterAverage={
            <>
              {cabinet ? <AwardsCabinet awards={cabinet.awards} /> : null}
              {development ? <DevelopmentPoint text={development} /> : null}
            </>
          }
        >
          <ProfileNotes strengths={strengths} weaknesses={weaknesses} />
        </PlayerStatsBoard>
      ) : (
        <section className="border-b border-[#2a3344] p-5 sm:p-6">
          <ProfileNotes strengths={strengths} weaknesses={weaknesses} />
          {cabinet ? <AwardsCabinet awards={cabinet.awards} /> : null}
          {development ? <DevelopmentPoint text={development} /> : null}
        </section>
      )}

      {profile.matches.length > 0 ? (
      <section className="p-5 sm:p-6">
        <PerformanceTrend matches={profile.matches} average={profile.averageRating} className="" />
        <div className="mt-5 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] p-4 sm:p-5">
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
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] p-4 sm:p-5">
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
  return (
    <div className="mt-6 grid gap-3">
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
  );
}

const developmentLines: Record<string, string> = {
  Passing: "See the teammate before the ball arrives, and play the simple pass when closed down.",
  Dribbling: "Take a player on only when there is space, and protect the ball when two defenders are close.",
  Movement: "Check your shoulder, step off your marker, and time the run so the passer has a target.",
  "Ball winning": "Close the space as soon as the team loses the ball, then support the player who wins it.",
  Defence: "Stay on your feet, delay the attacker, and step in only when the ball can be won.",
  Shots: "Strike the ball when the goal is open, instead of taking another touch.",
  "Net weighting": "Choose the action that changes the attack, not the safe one that only keeps the ball.",
};

function developmentPoint(rows: { label: string; value: number }[]) {
  const weakest = [...rows].sort((left, right) => left.value - right.value)[0];
  if (!weakest || weakest.value >= 0) return null;
  return developmentLines[weakest.label] ?? `Work on ${weakest.label.toLowerCase()} before the other parts of the game.`;
}

function DevelopmentPoint({ text }: { text: string }) {
  return (
    <StagePanel className="mt-5">
      <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#f0b45a]">Develop</p>
      <h2 className="mt-2 text-xl font-black tracking-tight text-white">One thing to improve</h2>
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
