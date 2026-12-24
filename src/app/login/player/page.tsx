import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageBand } from "@/components/page-band";
import { PageHeading, StagePanel, textLinkClass } from "@/components/stage-panel";
import { PlayerLoginForm } from "@/components/player-login-form";
import { readParentSession } from "@/lib/parents";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Player login",
  description: "Parent login for Bristol Youth Futsal League player memberships.",
};

export default function PlayerLoginPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading login…" full />}>
      <PlayerLoginContent />
    </Suspense>
  );
}

async function PlayerLoginContent() {
  const parent = await readParentSession();
  if (parent) redirect("/account");

  return (
    <PageBand width="max-w-3xl" className="seniors-stage">
      <StagePanel>
        <PageHeading kicker="Parent" title="Player login">
          A new player is registered from{" "}
          <Link href="/membership" className={textLinkClass}>
            New Membership
          </Link>
          . That costs {site.membershipPrice} and includes the password for this login.
        </PageHeading>
        <PlayerLoginForm />
      </StagePanel>
    </PageBand>
  );
}
