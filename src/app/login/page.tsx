import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { readClubSession } from "@/lib/clubs";
import { readParentSession } from "@/lib/parents";
import { readSeniorSession } from "@/lib/seniors";

export const metadata: Metadata = {
  title: "Login",
  description: "Choose coach login, player login, or Futsal 360 Seniors.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-5 py-24 text-base text-muted sm:px-8">Loading login…</p>}>
      <LoginContent />
    </Suspense>
  );
}

async function LoginContent() {
  const [club, parent, senior] = await Promise.all([
    readClubSession(),
    readParentSession(),
    readSeniorSession(),
  ]);
  const signedIn = [club, parent, senior].filter(Boolean).length;
  if (signedIn === 1) {
    if (senior) redirect("/seniors");
    if (parent) redirect("/account");
    if (club) redirect("/club");
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-5 py-20 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Login</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">How do you want to sign in?</h1>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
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
        <Link
          href="/login/seniors"
          className="rounded-[2rem] border border-line bg-white p-6 shadow-sm transition hover:border-brand"
        >
          <h2 className="text-2xl font-semibold tracking-tight text-brand">Futsal 360 Seniors</h2>
        </Link>
      </div>
    </section>
  );
}
