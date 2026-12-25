import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageBand } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { SeniorAuthForm } from "@/components/senior-auth-form";
import { SeniorLogo } from "@/components/senior-logo";
import { SeniorsInstallHint } from "@/components/seniors-app";
import { readSeniorSession, seniorHome } from "@/lib/seniors";

export const metadata: Metadata = {
  title: "Futsal 360 Seniors",
  description: "Sign up or sign in for Futsal 360 Seniors player statistics.",
};

export default function SeniorLoginPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading login…" brand="seniors" full />}>
      <SeniorLoginContent />
    </Suspense>
  );
}

async function SeniorLoginContent() {
  const senior = await readSeniorSession();
  if (senior) redirect(seniorHome(senior));

  return (
    <PageBand width="max-w-3xl" className="seniors-stage youth-pack-stage">
      <StagePanel>
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
          <SeniorLogo className="h-20 w-20 sm:h-24 sm:w-24" />
          <PageHeading kicker="Futsal 360" title="Seniors">
            Sign up with your squad name. Futsal 360 approves the account, and then this login opens the senior player statistics.
          </PageHeading>
        </div>
        <SeniorsInstallHint />
        <SeniorAuthForm />
      </StagePanel>
    </PageBand>
  );
}
