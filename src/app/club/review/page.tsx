import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { Suspense } from "react";
import { decideClubAccount } from "@/app/club/review/actions";
import { PageBand } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { clubSignupByToken } from "@/lib/club-signups";

export const metadata: Metadata = {
  title: "Confirm a club account",
};

export default function ClubReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[]; club?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading the sign-up…" full />}>
      <Review searchParams={searchParams} />
    </Suspense>
  );
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function Review({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[]; club?: string | string[] }>;
}) {
  const params = await searchParams;
  const token = first(params.token) ?? "";
  const done = first(params.club);
  const signup = token ? await clubSignupByToken(token) : null;

  return (
    <PageBand width="max-w-3xl" className="seniors-stage">
      <StagePanel>
      <PageHeading kicker="Club" title="Confirm a club account" />
      {done === "approved" ? (
        <p className="mt-5 text-sm leading-6 text-[#9aa6b6]">This account is confirmed. They can sign in.</p>
      ) : null}
      {done === "declined" ? <p className="mt-5 text-lg leading-8 text-white/70">This sign-up was declined.</p> : null}
      {done === "offline" ? (
        <p className="mt-5 text-sm leading-6 text-[#9aa6b6]">The decision could not be saved. Try again in a moment.</p>
      ) : null}
      {done === "missing" ? <p className="mt-5 text-lg leading-8 text-white/70">This confirmation link is not valid.</p> : null}
      {!signup && done !== "approved" && done !== "declined" && done !== "missing" ? (
        <p className="mt-5 text-sm leading-6 text-[#9aa6b6]">This confirmation link is not valid.</p>
      ) : null}
      {signup && signup.status === "pending" ? (
        <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-[#101820] p-5">
          <p className="text-2xl font-black tracking-tight text-white">{signup.name}</p>
          <p className="mt-3 text-sm text-[#9aa6b6]">{signup.email}</p>
          <p className="mt-2 text-sm text-[#9aa6b6]">Clubs: {signup.clubs.join(", ")}</p>
          <p className="text-sm text-[#9aa6b6]">Kit colours: {signup.kitColours}</p>
          <form action={decideClubAccount} className="mt-6 flex flex-wrap gap-3">
            <input type="hidden" name="token" value={token} />
            <input type="hidden" name="next" value="/club/review" />
            <button
              type="submit"
              name="decision"
              value="approved"
              className="btn"
            >
              Confirm
            </button>
            <button
              type="submit"
              name="decision"
              value="declined"
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/20 px-6 text-sm font-semibold text-white transition hover:border-white"
            >
              Decline
            </button>
          </form>
        </div>
      ) : null}
      {signup && signup.status === "approved" && done !== "approved" ? (
        <p className="mt-5 text-sm leading-6 text-[#9aa6b6]">{signup.name} is already confirmed.</p>
      ) : null}
      {signup && signup.status === "declined" && done !== "declined" ? (
        <p className="mt-5 text-sm leading-6 text-[#9aa6b6]">{signup.name} was already declined.</p>
      ) : null}
      </StagePanel>
    </PageBand>
  );
}
