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
      <h2 className="text-2xl font-semibold tracking-tight text-brand">Futsal 360 Seniors</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
        New seniors accounts wait here until you approve them. The same request is emailed to {site.contact.email}.
      </p>
      {failed ? (
        <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          The waiting sign-ups could not be loaded. Refresh the page to try again.
        </p>
      ) : null}
      {pending && pending.length === 0 ? (
        <p className="mt-4 text-base text-muted">No Futsal 360 Seniors sign-ups are waiting for approval.</p>
      ) : null}
      {pending && pending.length > 0 ? (
        <ul className="mt-4 grid gap-4">
          {pending.map((signup) => (
            <li key={signup.token} className="rounded-3xl border border-line bg-white p-6">
              <p className="text-lg font-semibold text-brand">{signup.player}</p>
              <p className="mt-2 text-sm text-muted">{signup.email}</p>
              <p className="text-sm text-muted">{signup.phone}</p>
              <form action={decideSeniorAccount} className="mt-4 flex flex-wrap gap-3">
                <input type="hidden" name="token" value={signup.token} />
                <input type="hidden" name="next" value="/club" />
                <button
                  type="submit"
                  name="decision"
                  value="approved"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-[#1a1a1a] transition hover:bg-accent-deep"
                >
                  Approve
                </button>
                <button
                  type="submit"
                  name="decision"
                  value="declined"
                  className="inline-flex h-11 items-center justify-center rounded-full border border-line px-5 text-sm font-semibold text-brand transition hover:border-brand"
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
