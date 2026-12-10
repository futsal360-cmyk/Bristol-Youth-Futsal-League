import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ClubLoginForm } from "@/components/club-login-form";
import { PageBand } from "@/components/page-band";
import { readClubSession } from "@/lib/clubs";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Coach login",
  description: "Coach login for a Bristol Youth Futsal League club account.",
};

export default function CoachLoginPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading login…" />}>
      <CoachLoginContent />
    </Suspense>
  );
}

async function CoachLoginContent() {
  const club = await readClubSession();
  if (club) redirect("/club");

  return (
    <PageBand width="max-w-3xl">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Coach</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">Coach login</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-white/70">
        Registering a club is free. A parent registering a player pays {site.membershipPrice} from{" "}
        <Link href="/membership" className="font-semibold text-[#f0b45a] underline">
          New Membership
        </Link>
        .
      </p>
      <ClubLoginForm />
    </PageBand>
  );
}
