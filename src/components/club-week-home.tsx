import Link from "next/link";
import { payMatchFee } from "@/app/club/fees/actions";
import { DivisionName } from "@/components/division-name";
import { ResultTicket } from "@/components/match-ticket";
import { TeamName } from "@/components/team-name";
import type { Fixture } from "@/data/demo";
import { site } from "@/data/site";
import { fixtureRecordKey } from "@/data/fixture-sheet";
import type { ClubPlayer } from "@/lib/clubs";
import type { ClubXpLeader } from "@/lib/club-xp";
import { billsThisWeek, clubMenuGroups, clubWeekLabel, fixturesThisWeek, playersForClubTeams, unpaidBills } from "@/lib/club-week";
import type { MatchBill } from "@/lib/match-fees";
import { clubEditWindowOpen, type PendingMatch } from "@/lib/match-entry";
import { matchPreviewHref } from "@/lib/match-preview";

export function ClubWeekHome({
  teams,
  fixtures,
  bills,
  players,
  xpLeaders,
  pending,
  teamHref,
  canRecord,
  adminEntry = false,
  paymentsReady,
  waived,
  notice,
}: {
  teams: string[];
  fixtures: Fixture[];
  bills: MatchBill[];
  players: ClubPlayer[] | null;
  xpLeaders: ClubXpLeader[] | null;
  pending: PendingMatch[];
  teamHref: (team: string) => string;
  canRecord: boolean;
  adminEntry?: boolean;
  paymentsReady: boolean;
  waived: boolean;
  notice?: string;
}) {
  const weekFixtures = fixturesThisWeek(fixtures);
  const dueThisWeek = unpaidBills(billsThisWeek(bills));
  const laterUnpaid = unpaidBills(bills).filter((bill) => !dueThisWeek.includes(bill));
  const shownBills = dueThisWeek.length > 0 ? dueThisWeek : laterUnpaid.slice(0, 4);
  const entryHref = (key: string) =>
    adminEntry ? `/record?game=${encodeURIComponent(key)}` : `/club/match?game=${encodeURIComponent(key)}`;
  const fixtureLabel = (date: string) => (adminEntry ? "Edit game" : clubEditWindowOpen(date) ? "Enter result" : "View game");
  const manyTeams = teams.length > 8;
  const registered = players?.length ?? 0;

  return (
    <div className="club-week mt-5 sm:mt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="club-section-title text-xl font-semibold tracking-tight text-white sm:text-2xl">This week</h2>
          <p className="mt-1 text-sm leading-5 text-white/65 sm:leading-6">{clubWeekLabel()}</p>
        </div>
      </div>
      {notice ? <p className="mt-3 rounded-2xl border border-white/10 bg-white px-4 py-3 text-sm font-semibold text-[#1a1204] sm:mt-4">{notice}</p> : null}

      <ul className="mt-4 grid grid-cols-3 gap-2 sm:mt-5 sm:gap-3">
        <SummaryStat
          tone="gold"
          label="Fixtures"
          value={String(weekFixtures.length)}
          detail="Still to play"
        />
        <SummaryStat
          tone="pay"
          label="Payments"
          value={waived ? "None" : dueThisWeek.length === 0 ? "Clear" : String(dueThisWeek.length)}
          detail={waived ? "Match fees waived" : dueThisWeek.length === 0 ? "Nothing due this week" : `${site.matchFee} each`}
        />
        <SummaryStat
          tone="players"
          label="Players"
          value={players === null ? "—" : String(registered)}
          detail={players === null ? "Squad unavailable" : "Registered"}
        />
      </ul>

      <div className="mt-4 grid items-start gap-3 sm:mt-5 sm:gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
        <section className="club-panel club-panel-gold">
          <div className="club-panel-head">
            <h3 className="text-sm font-semibold text-white">Fixtures this week</h3>
            <p className="rounded-full bg-[#f0c14a] px-2.5 py-0.5 text-xs font-bold text-[#1a1204]">{weekFixtures.length}</p>
          </div>
          {weekFixtures.length === 0 ? (
            <p className="px-4 py-4 text-sm leading-6 text-white/65 sm:px-5 sm:py-6">No fixtures for your teams this week.</p>
          ) : (
            <ul>
              {weekFixtures.map((fixture) => (
                <li
                  key={`${fixture.date}-${fixture.kickOff}-${fixture.home}-${fixture.away}`}
                  className="flex flex-col gap-2 border-t border-white/10 px-4 py-3 first:border-t-0 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-5 sm:py-4"
                >
                  <div className="min-w-0">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#f0c14a]">
                      <DivisionName division={fixture.ageGroup} />
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-white">
                      <TeamName name={fixture.home} crestClassName="h-5 w-5" />
                      <Link
                        href={matchPreviewHref(fixture)}
                        aria-label={`Match preview, ${fixture.home} versus ${fixture.away}`}
                        className="rounded-full bg-white/10 px-2 py-0.5 text-[0.68rem] font-black uppercase tracking-[0.14em] text-[#f0c14a] hover:bg-[#f0c14a] hover:text-[#1a1204]"
                      >
                        vs
                      </Link>
                      <TeamName name={fixture.away} crestClassName="h-5 w-5" />
                    </p>
                    <p className="mt-1 text-xs leading-5 text-white/55">
                      {fixture.date} · {fixture.kickOff}
                      {fixture.venue ? ` · ${fixture.venue}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    {canRecord ? (
                      <Link href={entryHref(fixtureRecordKey(fixture))} className="text-sm font-semibold text-[#f0c14a] underline-offset-4 hover:underline">
                        {fixtureLabel(fixture.date)}
                      </Link>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="grid gap-4">
          <section className="club-panel club-panel-pay">
            <div className="club-panel-head">
              <h3 className="text-sm font-semibold text-white">Payments to be made</h3>
            </div>
            <div className="px-4 py-3 sm:px-5 sm:py-4">
              {waived ? (
                <p className="text-sm leading-6 text-white/65">Futsal 360 teams do not pay the match fee.</p>
              ) : shownBills.length === 0 ? (
                <p className="text-sm leading-6 text-white/65">No match fees are due.</p>
              ) : (
                <ul className="grid gap-3">
                  {shownBills.map((bill) => (
                    <li key={`${bill.team}-${bill.date}`} className="rounded-2xl border border-[#ff8a3d]/30 bg-[#ff8a3d]/10 px-3 py-2.5 sm:px-4 sm:py-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-white">{bill.team}</p>
                          <p className="mt-1 text-xs text-white/55">{bill.date}</p>
                        </div>
                        <p className="text-sm font-semibold text-[#ffb27a]">{site.matchFee}</p>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-white/65">
                        {bill.games.map((game) => `${game.kickOff} against ${game.opponent}`).join(" · ")}
                      </p>
                      {paymentsReady ? (
                        <form action={payMatchFee} className="mt-3">
                          <input type="hidden" name="team" value={bill.team} />
                          <input type="hidden" name="date" value={bill.date} />
                          <button type="submit" className="btn h-10 px-4">
                            Pay {site.matchFee}
                          </button>
                        </form>
                      ) : (
                        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#ffb27a]">Due</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {!waived && dueThisWeek.length === 0 && laterUnpaid.length > 0 ? (
                <p className="mt-3 text-sm leading-6 text-white/60">These fees are for later match dates.</p>
              ) : null}
              {!paymentsReady && !waived && unpaidBills(bills).length > 0 ? (
                <p className="mt-3 text-sm leading-6 text-white/60">Card payment is not available on this copy of the site yet.</p>
              ) : null}
            </div>
          </section>

          <section className="club-panel club-panel-players">
            <div className="club-panel-head">
              <h3 className="text-sm font-semibold text-white">Players registered</h3>
            </div>
            {players === null ? (
              <p className="px-4 py-3 text-sm leading-6 text-white/65 sm:px-5 sm:py-4">The squad could not be loaded. Try again in a moment.</p>
            ) : manyTeams ? (
              <p className="px-4 py-3 text-sm leading-6 text-white/65 sm:px-5 sm:py-4">
                {players.length} {players.length === 1 ? "player is" : "players are"} registered across the league.
              </p>
            ) : (
              <ul>
                {clubMenuGroups(teams).map((group) => {
                  const count = playersForClubTeams(players, group.members)?.length ?? 0;
                  return (
                    <li key={group.team} className="border-t border-white/10 first:border-t-0">
                      <Link href={teamHref(group.team)} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm hover:bg-white/5 sm:px-5 sm:py-3">
                        <span className="font-medium text-white">{group.label}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${count === 0 ? "bg-[#f0c14a]/20 text-[#ffe08a]" : "bg-[#38bdf8]/20 text-[#9ee7ff]"}`}>
                          {count === 0 ? "None yet" : count}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>

      <section className="club-panel club-panel-xp mt-3 sm:mt-4">
        <div className="club-panel-head">
          <div>
            <h3 className="text-sm font-semibold text-white">Club XP leaders</h3>
            <p className="mt-1 text-xs text-white/55">
              {xpLeaders && xpLeaders.length > 0 && xpLeaders.every((player) => player.xp === 0)
                ? "XP updates when matches are recorded."
                : "Players at this club with the most XP."}
            </p>
          </div>
        </div>
        {xpLeaders === null ? (
          <p className="px-4 py-3 text-sm leading-6 text-white/65 sm:px-5 sm:py-4">The XP table could not be loaded. Try again in a moment.</p>
        ) : xpLeaders.length === 0 ? (
          <p className="px-4 py-3 text-sm leading-6 text-white/65 sm:px-5 sm:py-4">No players are registered for this club yet.</p>
        ) : (
          <ol>
            {xpLeaders.map((player, index) => (
              <li key={player.id} className="border-t border-white/10 first:border-t-0">
                <Link
                  href={`/players?player=${encodeURIComponent(player.id)}`}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-white/5 sm:px-5 sm:py-3"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className={`club-rank ${index < 3 ? `club-rank-${index + 1}` : ""}`}>{index + 1}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-white">{player.name}</span>
                      <span className="block truncate text-xs text-white/50">
                        {player.team} · {player.level}
                      </span>
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-[var(--club,#f0b45a)] px-2.5 py-1 text-xs font-bold tabular-nums text-[var(--club-ink,#1a1204)]">
                    {player.xp} XP
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      {pending.length > 0 ? (
        <div className="mt-5 sm:mt-8">
          <h3 className="text-sm font-semibold text-white">{adminEntry ? "Waiting for confirmation" : "Waiting for the league"}</h3>
          <ul className="mt-3 grid gap-3 lg:grid-cols-2">
            {pending.map((result) => (
              <ResultTicket
                key={result.key}
                division={result.division}
                status="Waiting"
                home={result.home}
                away={result.away}
                score={
                  <>
                    {result.homeScore}
                    <span className="px-1">–</span>
                    {result.awayScore}
                  </>
                }
                meta={result.displayDate}
                recordHref={canRecord ? entryHref(result.key) : undefined}
                recordLabel={adminEntry ? "Confirm result" : clubEditWindowOpen(result.displayDate) ? "Edit result" : "View result"}
              />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function SummaryStat({
  tone,
  label,
  value,
  detail,
}: {
  tone: "gold" | "pay" | "players";
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <li className={`club-stat club-stat-${tone}`}>
      <p className="relative text-[0.62rem] font-semibold uppercase tracking-[0.12em] opacity-80 sm:text-xs sm:tracking-[0.14em]">{label}</p>
      <p className="relative mt-1 text-2xl font-semibold tracking-tight sm:mt-2 sm:text-4xl">{value}</p>
      <p className="relative mt-0.5 text-[0.68rem] leading-4 opacity-80 sm:mt-1 sm:text-sm sm:leading-5">{detail}</p>
    </li>
  );
}
