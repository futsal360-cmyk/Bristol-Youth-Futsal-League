import { PlayerCard } from "@/components/player-card";
import { TeamName } from "@/components/team-name";
import { xpRates } from "@/data/player-xp";
import type { PlayerProfile } from "@/data/players";
import { monthLabel, type PlayerAward } from "@/lib/player-awards";

export type AwardShowcase = {
  award: PlayerAward;
  player: PlayerProfile;
};

export function PlayerAwards({
  week,
  month,
  leading,
  recentWeeks,
}: {
  week: AwardShowcase | null;
  month: AwardShowcase | null;
  leading: { month: string; player: PlayerProfile; xp: number } | null;
  recentWeeks: AwardShowcase[];
}) {
  return (
    <section className="mt-2" aria-labelledby="player-awards-heading">
      <h2 id="player-awards-heading" className="text-3xl font-black tracking-tight text-[#ffe08a] sm:text-4xl">
        Player awards
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70 sm:text-base">
        Player of the Week is the player with the most XP on each date of games, and adds {xpRates.playerOfTheWeek} XP. Player of the Month is the player with the most XP across a calendar month, and adds {xpRates.playerOfTheMonth} XP. The award card stays for 7 days.
      </p>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <AwardPanel
          kicker="Player of the Week"
          empty="No Player of the Week yet. The award is given after a date of games is recorded."
          showcase={week}
          bonus={xpRates.playerOfTheWeek}
          period={week?.award.period ?? ""}
        />
        <AwardPanel
          kicker="Player of the Month"
          empty="No Player of the Month yet. The award is given when a calendar month is complete."
          showcase={month}
          bonus={xpRates.playerOfTheMonth}
          period={month ? monthLabel(month.award.period) : ""}
        />
      </div>
      {leading ? (
        <p className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-6 text-white/75">
          Leading {monthLabel(leading.month)}: <span className="font-semibold text-white">{leading.player.name}</span>
          {" · "}
          <TeamName name={leading.player.team} /> · {leading.xp} XP
        </p>
      ) : null}
      {recentWeeks.length > 1 ? (
        <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#1c1428]">
          <div className="h-1.5 bg-[#f0b45a]" />
          <div className="p-5 sm:p-6">
            <h3 className="text-xl font-semibold tracking-tight text-white">Recent Player of the Week awards</h3>
            <ol className="mt-4 divide-y divide-white/10">
              {recentWeeks.map((row) => (
                <li key={`${row.award.period}-${row.player.id}`} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{row.player.name}</p>
                    <p className="mt-1 truncate text-sm text-white/55">
                      <TeamName name={row.player.team} /> · {row.award.period}
                    </p>
                  </div>
                  <p className="text-right">
                    <span className="block text-lg font-semibold tabular-nums text-[#f0b45a]">{row.award.xp}</span>
                    <span className="text-xs font-semibold uppercase tracking-wide text-white/45">XP</span>
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function AwardPanel({
  kicker,
  empty,
  showcase,
  bonus,
  period,
}: {
  kicker: string;
  empty: string;
  showcase: AwardShowcase | null;
  bonus: number;
  period: string;
}) {
  return (
    <article className="rounded-[1.5rem] border border-[#f0b45a]/30 bg-[#1c1428] p-5 sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">{kicker}</p>
      {showcase ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] sm:items-center">
          <PlayerCard player={showcase.player} featured />
          <div className="min-w-0">
            <h3 className="text-2xl font-semibold tracking-tight text-white">{showcase.player.name}</h3>
            <p className="mt-1 text-sm text-white/65">
              <TeamName name={showcase.player.team} />
            </p>
            <p className="mt-3 text-sm font-semibold text-[#ffe08a]">{period}</p>
            <p className="mt-2 text-sm leading-6 text-white/70">
              {showcase.award.xp} XP in this {showcase.award.kind === "month" ? "month" : "date"} · +{bonus} XP award
            </p>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm leading-6 text-white/60">{empty}</p>
      )}
    </article>
  );
}
