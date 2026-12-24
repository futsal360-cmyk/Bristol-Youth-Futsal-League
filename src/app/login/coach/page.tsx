import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ClubLoginForm } from "@/components/club-login-form";
import { PageBand } from "@/components/page-band";
import { PageHeading, StagePanel, textLinkClass } from "@/components/stage-panel";
import { readClubSession } from "@/lib/clubs";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Club login",
  description: "Club login for a Bristol Youth Futsal League club account.",
};

export default function CoachLoginPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading login…" full />}>
      <CoachLoginContent />
    </Suspense>
  );
}

async function CoachLoginContent() {
  const club = await readClubSession();
  if (club) redirect("/club");

  return (
    <PageBand width="max-w-3xl" className="seniors-stage">
      <StagePanel>
        <PageHeading kicker="Clubs" title="Club login">
          Registering a club is free. A parent registering a player pays {site.membershipPrice} from{" "}
          <Link href="/membership" className={textLinkClass}>
            New Membership
          </Link>
          .
        </PageHeading>
        <ClubLoginForm />
      </StagePanel>
    </PageBand>
  );
}
