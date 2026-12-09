import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ContinueToAccount } from "@/components/continue-to-account";
import { completeMembershipPayment } from "@/lib/payments";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Membership payment",
};

export default function MembershipConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-5 py-20 text-base text-muted sm:px-8">Checking the payment…</p>}>
      <PaymentResult searchParams={searchParams} />
    </Suspense>
  );
}

async function PaymentResult({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const params = await searchParams;
  const sessionId = Array.isArray(params.session_id) ? params.session_id[0] : params.session_id;
  const result = sessionId ? await completeMembershipPayment(sessionId) : { status: "invalid" as const };

  const message = confirmationMessage(result.status, "firstName" in result ? result.firstName : undefined);
  const paid = result.status === "registered" || result.status === "already" || result.status === "number";

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-20 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Membership</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">Payment</h1>
      <p className="mt-5 text-lg leading-8 text-muted">{message}</p>
      {paid && sessionId ? <ContinueToAccount sessionId={sessionId} /> : null}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/players"
          className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-[#1a1a1a] transition hover:bg-accent-deep"
        >
          View players
        </Link>
        <Link
          href="/membership"
          className="inline-flex h-12 items-center justify-center rounded-full border border-line px-6 text-base font-semibold text-brand transition hover:border-brand"
        >
          Register another player
        </Link>
      </div>
    </section>
  );
}

function confirmationMessage(status: string, firstName?: string) {
  if (status === "registered" && firstName) {
    return `${firstName} is registered. The ${site.membershipPrice} payment was received, and the players page shows that first name only.`;
  }
  if (status === "already" && firstName) {
    return `${firstName} is already registered for that team. The players page shows that first name only.`;
  }
  if (status === "number" && firstName) {
    return `${firstName}’s payment was received, but that shirt number is already used on the team. Email ${site.contact.email} or call ${site.contact.phone} and the league will sort it out. Do not pay again.`;
  }
  if (status === "unpaid") {
    return "The payment was not completed, so the player has not been registered.";
  }
  if (status === "error") {
    return `The payment was received, but the player could not be saved. Email ${site.contact.email} or call ${site.contact.phone} and the league will add the player. Do not pay again.`;
  }
  return "No completed payment was found, so no player has been registered.";
}
