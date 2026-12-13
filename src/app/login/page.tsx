import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { readClubSession } from "@/lib/clubs";
import { readParentSession } from "@/lib/parents";
import { PageBand } from "@/components/page-band";
import { readSeniorSession } from "@/lib/seniors";

export const metadata: Metadata = {
  title: "Login",
  description:
    "Choose coach login, player login, or Futsal 360 Seniors. These sign-in pages are for club staff, parents, and the senior squad.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading login…" />}>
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
    <PageBand width="max-w-5xl">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Login</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">How do you want to sign in?</h1>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <Link
          href="/login/coach"
          className="card p-6 shadow-sm transition hover:border-brand"
        >
          <h2 className="text-2xl font-semibold tracking-tight text-brand">Club login</h2>
        </Link>
        <Link
          href="/login/player"
          className="card p-6 shadow-sm transition hover:border-brand"
        >
          <h2 className="text-2xl font-semibold tracking-tight text-brand">Player login</h2>
        </Link>
        <Link
          href="/login/seniors"
          className="card p-6 shadow-sm transition hover:border-brand"
        >
          <h2 className="text-2xl font-semibold tracking-tight text-brand">Futsal 360 Seniors</h2>
        </Link>
      </div>
    </PageBand>
  );
}
