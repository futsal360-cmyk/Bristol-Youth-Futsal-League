import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageBand } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { ClubSignupForm } from "@/components/club-signup-form";
import { readClubSession } from "@/lib/clubs";

export const metadata: Metadata = {
  title: "Create a club account",
  description: "Create a club login for the Bristol Youth Futsal League and choose the clubs it can open.",
};

export default function ClubSignupPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading club sign-up…" full />}>
      <SignupContent />
    </Suspense>
  );
}

async function SignupContent() {
  const club = await readClubSession();
  if (club) redirect("/club");

  return (
    <PageBand width="max-w-5xl" className="seniors-stage">
      <StagePanel>
        <PageHeading kicker="Club" title="Sign up">
          Choose one or more clubs. The account opens those sides after Futsal 360 confirms it.
        </PageHeading>
        <ClubSignupForm />
      </StagePanel>
    </PageBand>
  );
}
