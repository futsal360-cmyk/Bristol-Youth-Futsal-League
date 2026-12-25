import { PageSkeleton } from "@/components/page-skeleton";
import type { Metadata } from "next";
import { Suspense } from "react";
import { decideSeniorAccount } from "@/app/seniors/review/actions";
import { PageBand } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { SeniorLogo } from "@/components/senior-logo";
import { seniorByToken } from "@/lib/seniors";

export const metadata: Metadata = {
  title: "Approve a Seniors account",
};

export default function SeniorReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[]; seniors?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading the sign-up…" brand="seniors" full />}>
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
  searchParams: Promise<{ token?: string | string[]; seniors?: string | string[] }>;
}) {
  const params = await searchParams;
  const token = first(params.token) ?? "";
  const done = first(params.seniors);
  const signup = token ? await seniorByToken(token) : null;

  return (
    <PageBand width="max-w-3xl" className="seniors-stage youth-pack-stage">
      <StagePanel>
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
        <SeniorLogo className="h-20 w-20 sm:h-24 sm:w-24" />
        <PageHeading kicker="Futsal 360" title="Approve a Seniors account" />
      </div>
      {done === "approved" ? (
        <p className="mt-5 text-sm leading-6 text-[#9aa6b6]">This account is approved. They can sign in.</p>
      ) : null}
      {done === "declined" ? (
        <p className="mt-5 text-sm leading-6 text-[#9aa6b6]">This sign-up was declined.</p>
      ) : null}
      {done === "offline" ? (
        <p className="mt-5 text-sm leading-6 text-[#9aa6b6]">The decision could not be saved. Try again in a moment.</p>
      ) : null}
      {!signup && done !== "approved" && done !== "declined" ? (
        <p className="mt-5 text-sm leading-6 text-[#9aa6b6]">This approval link is not valid.</p>
      ) : null}
      {signup && signup.status === "pending" ? (
        <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-[#101820] p-5">
          <p className="text-2xl font-black tracking-tight text-white">{signup.player}</p>
          <p className="mt-3 text-sm text-[#9aa6b6]">{signup.email}</p>
          <p className="text-sm text-[#9aa6b6]">{signup.phone}</p>
          <form action={decideSeniorAccount} className="mt-6 flex flex-wrap gap-3">
            <input type="hidden" name="token" value={token} />
            <input type="hidden" name="next" value="/seniors/review" />
            <button
              type="submit"
              name="decision"
              value="approved"
              className="btn"
            >
              Approve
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
        <p className="mt-5 text-sm leading-6 text-[#9aa6b6]">{signup.player} is already approved.</p>
      ) : null}
      {signup && signup.status === "declined" && done !== "declined" ? (
        <p className="mt-5 text-sm leading-6 text-[#9aa6b6]">{signup.player} was already declined.</p>
      ) : null}
      </StagePanel>
    </PageBand>
  );
}
