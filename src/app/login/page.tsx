import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { readClubSession } from "@/lib/clubs";
import { readParentSession } from "@/lib/parents";
import { PageBand } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { readSeniorSession, seniorHome } from "@/lib/seniors";

export const metadata: Metadata = {
  title: "Login",
  description:
    "Choose coach login, player login, or Futsal 360 Seniors. These sign-in pages are for club staff, parents, and the senior squad.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading login…" full />}>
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
    if (senior) redirect(seniorHome(senior));
    if (parent) redirect("/account");
    if (club) redirect("/club");
  }

  return (
    <PageBand width="max-w-5xl" className="seniors-stage">
      <StagePanel>
        <PageHeading kicker="Login" title="How do you want to sign in?" />
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <Link href="/login/coach" className="rounded-[1.5rem] border border-white/10 bg-[#101820] px-5 py-6 transition hover:border-[#e8b84a]/50 hover:bg-[#1a2740]">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3d48a]">Clubs</p>
            <h2 className="mt-3 text-2xl font-black tracking-tight text-white">Club login</h2>
          </Link>
          <Link href="/login/player" className="rounded-[1.5rem] border border-white/10 bg-[#101820] px-5 py-6 transition hover:border-[#e8b84a]/50 hover:bg-[#1a2740]">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3d48a]">Parents</p>
            <h2 className="mt-3 text-2xl font-black tracking-tight text-white">Player login</h2>
          </Link>
          <Link href="/login/seniors" className="rounded-[1.5rem] border border-white/10 bg-[#101820] px-5 py-6 transition hover:border-[#e8b84a]/50 hover:bg-[#1a2740]">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3d48a]">Squad</p>
            <h2 className="mt-3 text-2xl font-black tracking-tight text-white">Futsal 360 Seniors</h2>
          </Link>
        </div>
      </StagePanel>
    </PageBand>
  );
}
