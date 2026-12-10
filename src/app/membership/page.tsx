import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MembershipPromo } from "@/components/membership-promo";
import { PageBand } from "@/components/page-band";
import { SignupForm } from "@/components/signup-form";
import { paymentConfigured } from "@/lib/payments";
import { signupConfigured } from "@/lib/registrations";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Membership",
  description:
    `Register a player for the Bristol Youth Futsal League. The ${site.membershipPrice} membership is paid by card during sign-up. The public page shows the child’s first name only.`,
};

export default function MembershipPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading membership…" />}>
      <MembershipContent searchParams={searchParams} />
    </Suspense>
  );
}

async function MembershipContent({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string | string[] }>;
}) {
  const params = await searchParams;
  const payment = Array.isArray(params.payment) ? params.payment[0] : params.payment;

  return (
    <PageBand>
      <MembershipPromo showButton={false} lead />
      <div className="pt-10">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Membership</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
        New Membership
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-white/70">
        This is for parents. Register a player below, choose a password, then pay {site.membershipPrice} by card. The player is added only after the payment succeeds, and that password signs you back into your account. Registering a club is free from{" "}
        <Link href="/login/signup" className="font-semibold text-[#f0b45a] underline">
          Club login
        </Link>
        . The surname and parent contact details stay private, and the players page publishes the first name only. Card details are taken by Stripe and are not stored on this site. The{" "}
        <Link href="/privacy" className="font-semibold text-[#f0b45a] underline">
          privacy notice
        </Link>{" "}
        explains what is stored.
      </p>
      {payment === "cancelled" ? (
        <p className="mt-6 max-w-2xl rounded-2xl bg-red-50 px-4 py-3 text-sm leading-6 text-red-800">
          The payment was cancelled, so the player has not been registered. If you chose a password, you can sign in from Player login and pay again.
        </p>
      ) : null}
      <div className="mt-10">
        <SignupForm connected={signupConfigured()} payments={paymentConfigured()} />
      </div>
      <p className="mt-8 text-sm leading-6 text-white/70">
        Each child needs a separate {site.membershipPrice} payment. If a payment succeeds but the player does not appear, email{" "}
        <a href={`mailto:${site.contact.email}`} className="font-semibold text-[#f0b45a] underline-offset-4 hover:underline">
          {site.contact.email}
        </a>{" "}
        or call{" "}
        <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="font-semibold text-[#f0b45a] underline-offset-4 hover:underline">
          {site.contact.phone}
        </a>
        . Do not pay again.
      </p>
      </div>
    </PageBand>
  );
}
