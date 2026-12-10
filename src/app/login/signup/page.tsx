import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageBand } from "@/components/page-band";
import { ClubSignupForm } from "@/components/club-signup-form";
import { readClubSession } from "@/lib/clubs";

export const metadata: Metadata = {
  title: "Create a club account",
  description: "Create a club login for the Bristol Youth Futsal League and choose the clubs it can open.",
};

export default function ClubSignupPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading club sign-up…" />}>
      <SignupContent />
    </Suspense>
  );
}

async function SignupContent() {
  const club = await readClubSession();
  if (club) redirect("/club");

  return (
    <PageBand width="max-w-5xl">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Club</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">Sign up</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-white/70">
        Choose one or more clubs. The account opens those sides after Futsal 360 confirms it.
      </p>
      <ClubSignupForm />
    </PageBand>
  );
}
