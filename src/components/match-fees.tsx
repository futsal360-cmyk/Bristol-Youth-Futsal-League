import { payMatchFee } from "@/app/club/fees/actions";
import { site } from "@/data/site";
import type { MatchBill } from "@/lib/match-fees";

export function MatchFees({
  bills,
  notice,
  paymentsReady,
}: {
  bills: MatchBill[];
  notice?: string;
  paymentsReady: boolean;
}) {
  return (
    <div className="mt-10">
      <h2 className="text-2xl font-semibold tracking-tight text-white">Match fees</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
        {site.matchFee} for each team on a match date, paid before the games. One payment covers every game that team plays on that date.
      </p>
      {notice ? <p className="mt-4 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-[#1a1204]">{notice}</p> : null}
      {!paymentsReady ? (
        <p className="mt-4 text-base text-white/70">Card payment is not available on this copy of the site yet.</p>
      ) : null}
      {bills.length === 0 ? (
        <p className="mt-4 text-base text-white/70">No upcoming match dates for these teams.</p>
      ) : (
        <ul className="mt-4 grid gap-3">
          {bills.map((bill) => (
            <li key={`${bill.team}-${bill.date}`} className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-white">
                    {bill.team}
                    <span className="ml-2 text-sm font-medium text-white/60">{bill.date}</span>
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-white/70">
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
                    <button type="submit" className="btn h-11 px-5">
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
  );
}
