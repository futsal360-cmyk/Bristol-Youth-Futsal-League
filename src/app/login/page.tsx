import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ClubLoginForm } from "@/components/club-login-form";
import { readClubSession } from "@/lib/clubs";

export const metadata: Metadata = {
  title: "Login",
  description: "Club login for the Bristol Youth Futsal League.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-5 py-24 text-base text-muted sm:px-8">Loading login…</p>}>
      <LoginContent />
    </Suspense>
  );
}

async function LoginContent() {
  const club = await readClubSession();
  if (club) redirect("/club");

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-20 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Login</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">Sign in</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
        Clubs create their own account, then sign in to see their teams. Parent login is not available yet. Register a player from{" "}
        <Link href="/membership" className="font-semibold text-brand underline">
          Membership
        </Link>
        .
      </p>
      <ClubLoginForm />
    </section>
  );
}
