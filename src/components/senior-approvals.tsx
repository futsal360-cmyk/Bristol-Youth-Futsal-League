import { decideSeniorAccount } from "@/app/seniors/review/actions";
import { site } from "@/data/site";
import type { PendingSenior } from "@/lib/seniors";

export function SeniorApprovals({
  pending,
  failed,
}: {
  pending: PendingSenior[] | null;
  failed?: boolean;
}) {
  return (
    <div className="mt-12">
      <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3d48a]">Futsal 360 Seniors</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9aa6b6]">
        New seniors accounts wait here until you approve them. The same request is emailed to {site.contact.email}.
      </p>
      {failed ? (
        <p className="mt-4 rounded-2xl border border-[#e8b84a]/30 bg-[#e8b84a]/10 px-4 py-3 text-sm text-[#f3d48a]">
          The waiting sign-ups could not be loaded. Refresh the page to try again.
        </p>
      ) : null}
      {pending && pending.length === 0 ? (
        <p className="mt-4 text-sm text-[#9aa6b6]">No Futsal 360 Seniors sign-ups are waiting for approval.</p>
      ) : null}
      {pending && pending.length > 0 ? (
        <ul className="mt-4 grid gap-4">
          {pending.map((signup) => (
            <li key={signup.token} className="rounded-[1.5rem] border border-white/10 bg-[#101820] p-5">
              <p className="text-lg font-black text-white">{signup.player}</p>
              <p className="mt-2 text-sm text-[#9aa6b6]">{signup.email}</p>
              <p className="text-sm text-[#9aa6b6]">{signup.phone}</p>
              <form action={decideSeniorAccount} className="mt-4 flex flex-wrap gap-3">
                <input type="hidden" name="token" value={signup.token} />
                <input type="hidden" name="next" value="/club" />
                <button
                  type="submit"
                  name="decision"
                  value="approved"
                  className="btn h-11 px-5"
                >
                  Approve
                </button>
                <button
                  type="submit"
                  name="decision"
                  value="declined"
                  className="inline-flex h-11 items-center justify-center rounded-full border border-white/20 px-5 text-sm font-semibold text-white transition hover:border-white"
                >
                  Decline
                </button>
              </form>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
