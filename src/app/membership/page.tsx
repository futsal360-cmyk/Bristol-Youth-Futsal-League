import type { Metadata } from "next";
import Link from "next/link";
import { MembershipPromo } from "@/components/membership-promo";

export const metadata: Metadata = {
  title: "Membership",
  description:
    "Annual parent membership for the Bristol Youth Futsal League is £5 and includes access to all Veo match footage.",
};

export default function MembershipPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">
        Membership
      </p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-brand sm:text-5xl">
        Join the Bristol Youth Futsal League
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
        Parent membership is an annual £5 payment. It includes access to all Veo match footage. This page explains the offer only. Payments are not set up yet, and this button does not take any money.
      </p>
      <div className="-mx-5 sm:-mx-8">
        <MembershipPromo showButton={false} />
      </div>
      <p className="text-sm text-muted">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-brand underline-offset-4 hover:underline">
          Login
        </Link>{" "}
        is a placeholder and does not sign anyone in.
      </p>
    </div>
  );
}
