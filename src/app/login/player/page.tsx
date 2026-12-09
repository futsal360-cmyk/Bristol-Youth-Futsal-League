import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PlayerLoginForm } from "@/components/player-login-form";
import { readParentSession } from "@/lib/parents";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Player login",
  description: "Parent login for Bristol Youth Futsal League player memberships.",
};

export default function PlayerLoginPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading login…" />}>
      <PlayerLoginContent />
    </Suspense>
  );
}

async function PlayerLoginContent() {
  const parent = await readParentSession();
  if (parent) redirect("/account");

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-20 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Parent</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">Player login</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
        A new player is registered from{" "}
        <Link href="/membership" className="font-semibold text-brand underline">
          New Membership
        </Link>
        . That costs {site.membershipPrice} and includes the password for this login.
      </p>
      <PlayerLoginForm />
    </section>
  );
}
