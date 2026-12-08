import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Player login",
  description: "Player login for parents who already have a Bristol Youth Futsal League membership.",
};

export default function PlayerLoginPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-20 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Parent</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">Player login</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
        This is for a parent who has already paid the {site.membershipPrice} membership. Player login is not open yet, so this page does not take a password and does not sign anyone in.
      </p>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
        A new player is registered from{" "}
        <Link href="/membership" className="font-semibold text-brand underline">
          New Membership
        </Link>
        . That costs {site.membershipPrice}, paid by card. A coach registers a club for free from{" "}
        <Link href="/login/coach" className="font-semibold text-brand underline">
          Coach login
        </Link>
        .
      </p>
    </section>
  );
}
