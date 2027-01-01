import Link from "next/link";
import { payMatchFee } from "@/app/club/fees/actions";
import { FixtureTicket, ResultTicket } from "@/components/match-ticket";
import { fixtureWhen, type Fixture } from "@/data/demo";
import { site } from "@/data/site";
import { fixtureRecordKey } from "@/data/fixture-sheet";
import type { ClubPlayer } from "@/lib/clubs";
import { billsThisWeek, clubWeekLabel, fixturesThisWeek, playersForClubTeam, unpaidBills } from "@/lib/club-week";
import type { MatchBill } from "@/lib/match-fees";
import { clubEditWindowOpen, type PendingMatch } from "@/lib/match-entry";

export function ClubWeekHome({
  teams,
  fixtures,
  bills,
  players,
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

  return (
    <div className="mt-10">
      <h2 className="text-2xl font-semibold tracking-tight text-white">This week</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
        Fixtures, match fees, and registered players for {clubWeekLabel()}.
      </p>
      {notice ? <p className="mt-4 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-[#1a1204]">{notice}</p> : null}

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <section className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--club,#f0b45a)]">Fixtures this week</h3>
          {weekFixtures.length === 0 ? (
            <p className="mt-3 text-sm leading-6 text-white/70">No fixtures for your teams this week.</p>
          ) : (
            <ul className="mt-3 grid gap-3">
              {weekFixtures.map((fixture) => (
                <FixtureTicket
                  key={`${fixture.date}-${fixture.kickOff}-${fixture.home}-${fixture.away}`}
                  ageGroup={fixture.ageGroup}
                  home={fixture.home}
                  away={fixture.away}
                  when={fixtureWhen(fixture)}
                  cancelled={fixture.cancelled}
                  recordHref={canRecord && !fixture.cancelled ? entryHref(fixtureRecordKey(fixture)) : undefined}
                  recordLabel={fixtureLabel(fixture.date)}
                />
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--club,#f0b45a)]">Payments to be made</h3>
          {waived ? (
            <p className="mt-3 text-sm leading-6 text-white/70">Futsal 360 teams do not pay the match fee.</p>
          ) : shownBills.length === 0 ? (
            <p className="mt-3 text-sm leading-6 text-white/70">No match fees are due.</p>
          ) : (
            <ul className="mt-3 grid gap-3">
              {shownBills.map((bill) => (
                <li key={`${bill.team}-${bill.date}`} className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                  <p className="font-semibold text-white">
                    {bill.team}
                    <span className="ml-2 text-sm font-medium text-white/60">{bill.date}</span>
                  </p>
                  <p className="mt-1 text-sm text-white/70">
                    {bill.games.map((game) => `${game.kickOff} against ${game.opponent}`).join(" · ")}
                  </p>
                  {paymentsReady ? (
                    <form action={payMatchFee} className="mt-3">
                      <input type="hidden" name="team" value={bill.team} />
                      <input type="hidden" name="date" value={bill.date} />
                      <button type="submit" className="btn h-11 px-5">
                        Pay {site.matchFee}
                      </button>
                    </form>
                  ) : (
                    <p className="mt-2 text-sm font-semibold text-white/70">{site.matchFee} due</p>
                  )}
                </li>
              ))}
            </ul>
          )}
          {!waived && dueThisWeek.length === 0 && laterUnpaid.length > 0 ? (
            <p className="mt-3 text-sm leading-6 text-white/70">These fees are for later match dates.</p>
          ) : null}
          {!paymentsReady && !waived && unpaidBills(bills).length > 0 ? (
            <p className="mt-3 text-sm leading-6 text-white/70">Card payment is not available on this copy of the site yet.</p>
          ) : null}
        </section>

        <section className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--club,#f0b45a)]">Players registered</h3>
          {players === null ? (
            <p className="mt-3 text-sm leading-6 text-white/70">The squad could not be loaded. Try again in a moment.</p>
          ) : manyTeams ? (
            <p className="mt-3 text-sm leading-6 text-white/70">
              {players.length} {players.length === 1 ? "player is" : "players are"} registered across the league.
            </p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {teams.map((team) => {
                const count = playersForClubTeam(players, team)?.length ?? 0;
                return (
                  <li key={team}>
                    <Link
                      href={teamHref(team)}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10"
                    >
                      <span>{team}</span>
                      <span className={count === 0 ? "text-[#f0b45a]" : "text-white/70"}>
                        {count === 0 ? "None yet" : `${count} registered`}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {pending.length > 0 ? (
        <div className="mt-8">
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--club,#f0b45a)]">
            {adminEntry ? "Waiting for confirmation" : "Waiting for the league"}
          </h3>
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
