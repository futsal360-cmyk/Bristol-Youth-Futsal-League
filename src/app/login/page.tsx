import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { readClubSession } from "@/lib/clubs";
import { readParentSession } from "@/lib/parents";

export const metadata: Metadata = {
  title: "Login",
  description: "Choose coach login or player login for the Bristol Youth Futsal League.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-5 py-24 text-base text-muted sm:px-8">Loading login…</p>}>
      <LoginContent />
    </Suspense>
  );
}

async function LoginContent() {
  const [club, parent] = await Promise.all([readClubSession(), readParentSession()]);
  if (parent && !club) redirect("/account");
  if (club && !parent) redirect("/club");

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-20 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Login</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">How do you want to sign in?</h1>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link
          href="/login/coach"
          className="rounded-[2rem] border border-line bg-white p-6 shadow-sm transition hover:border-brand"
        >
          <h2 className="text-2xl font-semibold tracking-tight text-brand">Coach login</h2>
        </Link>
        <Link
          href="/login/player"
          className="rounded-[2rem] border border-line bg-white p-6 shadow-sm transition hover:border-brand"
        >
          <h2 className="text-2xl font-semibold tracking-tight text-brand">Player login</h2>
        </Link>
      </div>
    </section>
  );
}
