import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageBand } from "@/components/page-band";
import { SeniorAuthForm } from "@/components/senior-auth-form";
import { SeniorLogo } from "@/components/senior-logo";
import { readSeniorSession } from "@/lib/seniors";

export const metadata: Metadata = {
  title: "Futsal 360 Seniors",
  description: "Sign up or sign in for Futsal 360 Seniors player statistics.",
};

export default function SeniorLoginPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading login…" />}>
      <SeniorLoginContent />
    </Suspense>
  );
}

async function SeniorLoginContent() {
  const senior = await readSeniorSession();
  if (senior) redirect("/seniors");

  return (
    <PageBand width="max-w-3xl">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
        <SeniorLogo className="h-28 w-28 sm:h-32 sm:w-32" />
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Futsal 360</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">Futsal 360 Seniors</h1>
        </div>
      </div>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-white/70">
        Sign up with your squad name. Futsal 360 approves the account, and then this login opens the senior player statistics.
      </p>
      <SeniorAuthForm />
    </PageBand>
  );
}
