import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { SeniorLogo } from "@/components/senior-logo";
import { SeniorsAppLogin } from "@/components/seniors-app-login";
import { SeniorsAppMode } from "@/components/seniors-app";
import { seniorSlug } from "@/data/seniors";
import { readSeniorSession } from "@/lib/seniors";

export const metadata: Metadata = {
  title: "Futsal 360 App",
  description: "Player card, awards, and coaches report for Futsal 360 senior players.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#141226",
};

export default function SeniorsAppPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Opening the app…" brand="app" full />}>
      <SeniorsAppHome />
    </Suspense>
  );
}

async function SeniorsAppHome() {
  const senior = await readSeniorSession();
  if (senior?.player) redirect(`/seniors/${seniorSlug(senior.player)}?app=1`);
  if (senior?.staff) redirect("/seniors");

  return (
    <div className="seniors-stage seniors-app-shell seniors-app-mode youth-pack-stage">
      <SeniorsAppMode />
      <div className="mx-auto w-full max-w-md pt-6">
        <div className="seniors-app-welcome">
          <SeniorLogo className="h-16 w-16" />
          <p className="mt-5 text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360</p>
          <h1 className="mt-2 text-4xl font-black uppercase tracking-tight text-white">Player app</h1>
          <p className="mt-3 text-sm leading-6 text-[#c5d0dc]">Sign in to open your welcome, manager card, coaches report, and awards.</p>
        </div>
        <div className="mt-4">
          <SeniorsAppLogin />
        </div>
      </div>
    </div>
  );
}
