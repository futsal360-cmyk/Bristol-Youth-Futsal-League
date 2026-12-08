import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ClubSignupForm } from "@/components/club-signup-form";
import { readClubSession } from "@/lib/clubs";

export const metadata: Metadata = {
  title: "Create a club account",
  description: "Create a club login for the Bristol Youth Futsal League and choose the teams it can open.",
};

export default function ClubSignupPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-5xl px-5 py-24 text-base text-muted sm:px-8">Loading club sign-up…</p>}>
      <SignupContent />
    </Suspense>
  );
}

async function SignupContent() {
  const club = await readClubSession();
  if (club) redirect("/club");

  return (
    <section className="mx-auto w-full max-w-5xl px-5 py-20 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Club</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">Sign up</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
        A club sets up its own login. Pick the teams you run, and the account opens only those sides.
      </p>
      <ClubSignupForm />
    </section>
  );
}
