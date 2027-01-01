import Link from "next/link";
import { payMatchFee } from "@/app/club/fees/actions";
import { site } from "@/data/site";
import type { ClubFeeLedger, MatchBill, MatchFee } from "@/lib/match-fees";

export function MatchFees({
  bills,
  notice,
  paymentsReady,
  waived,
}: {
  bills: MatchBill[];
  notice?: string;
  paymentsReady: boolean;
  waived?: boolean;
}) {
  return (
    <div className="club-panel club-panel-pay mt-5 sm:mt-8">
      <div className="club-panel-head club-panel-head-stack">
        <h2 className="text-lg font-semibold tracking-tight text-white">Match fees</h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-white/60">
          {waived
            ? "Futsal 360 teams, including Winterbourne 360, do not pay the match fee."
            : `${site.matchFee} for each team on a match date, paid before the games. One payment covers every game that team plays on that date.`}
        </p>
      </div>
      <div className="px-4 py-3 sm:px-5 sm:py-4">
        {notice ? <p className="mb-4 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-[#1a1204]">{notice}</p> : null}
        {!paymentsReady && !waived ? (
          <p className="mb-4 text-sm text-white/65">Card payment is not available on this copy of the site yet.</p>
        ) : null}
        {waived ? null : bills.length === 0 ? (
          <p className="text-sm text-white/65">No upcoming match dates for these teams.</p>
        ) : (
          <ul className="grid gap-3">
            {bills.map((bill) => (
              <li key={`${bill.team}-${bill.date}`} className="rounded-2xl border border-[#ff8a3d]/30 bg-[#ff8a3d]/10 px-4 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white">
                      {bill.team}
                      <span className="ml-2 text-sm font-medium text-white/55">{bill.date}</span>
                    </p>
                    <ul className="mt-2 space-y-1 text-sm text-white/65">
                      {bill.games.map((game) => (
                        <li key={`${game.kickOff}-${game.opponent}`}>
                          {game.kickOff} against {game.opponent}
                          {game.venue ? ` · ${game.venue}` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {bill.paid ? (
                    <p className="text-sm font-semibold text-[#b7f7c8]">Paid</p>
                  ) : paymentsReady ? (
                    <form action={payMatchFee}>
                      <input type="hidden" name="team" value={bill.team} />
                      <input type="hidden" name="date" value={bill.date} />
                      <button type="submit" className="btn h-10 px-4">
                        Pay {site.matchFee}
                      </button>
                    </form>
                  ) : (
                    <p className="text-sm font-semibold text-white/70">{site.matchFee} due</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function pounds(pence: number) {
  return `£${pence / 100}`;
}

function paidWhen(value: string) {
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/London",
  }).format(new Date(time));
}

export function MatchFeeLedger({
  clubs,
  unassigned,
}: {
  clubs: ClubFeeLedger[];
  unassigned: ClubFeeLedger | null;
}) {
  const rows = unassigned ? [...clubs, unassigned] : clubs;
  const owed = rows.reduce((sum, row) => sum + row.owedPence, 0);
  const received = rows.reduce((sum, row) => sum + row.paidPence, 0);
  return (
    <div className="mt-8">
      <p className="max-w-2xl text-sm leading-6 text-white/70">
        {pounds(owed)} still due across the upcoming dates. {pounds(received)} has been paid. Each line is {site.matchFee} for one team on one date.
      </p>
      {rows.length === 0 ? <p className="mt-4 text-base text-white/70">No clubs have a match fee yet.</p> : null}
      <ul className="mt-4 grid gap-4">
        {rows.map((club) => (
          <li key={club.name} className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="text-xl font-semibold text-white">
                {club.href ? (
                  <Link href={club.href} className="underline-offset-4 hover:underline">
                    {club.name}
                  </Link>
                ) : (
                  club.name
                )}
                {club.waiting ? <span className="ml-2 text-sm font-medium text-white/55">waiting</span> : null}
              </h3>
              <p className="text-sm font-semibold text-white">
                <span className="text-[#f0b45a]">{pounds(club.owedPence)} outstanding</span>
                <span className="mx-2 text-white/30">·</span>
                <span className="text-[#b7f7c8]">{pounds(club.paidPence)} paid</span>
              </p>
            </div>
            <FeeLines title="Outstanding" bills={club.outstanding} paid={[]} />
            <FeeLines title="Paid" bills={[]} paid={club.paid} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function FeeLines({ title, bills, paid }: { title: string; bills: MatchBill[]; paid: MatchFee[] }) {
  if (bills.length === 0 && paid.length === 0) return null;
  return (
    <div className="mt-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">{title}</p>
      <ul className="mt-2 space-y-2 text-sm text-white/80">
        {bills.map((bill) => (
          <li key={`${bill.team}-${bill.date}`}>
            {bill.team} · {bill.date} · {bill.games.length} {bill.games.length === 1 ? "game" : "games"} · {site.matchFee}
          </li>
        ))}
        {paid.map((fee) => (
          <li key={`${fee.team}-${fee.date}`}>
            {fee.team} · {fee.date} · {site.matchFee}
            {paidWhen(fee.paidAt) ? ` · ${paidWhen(fee.paidAt)}` : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}
