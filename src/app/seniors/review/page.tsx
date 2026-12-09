import type { Metadata } from "next";
import { Suspense } from "react";
import { decideSeniorAccount } from "@/app/seniors/review/actions";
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
    <Suspense fallback={<p className="mx-auto max-w-3xl px-5 py-20 text-base text-muted sm:px-8">Loading the sign-up…</p>}>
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
    <section className="mx-auto w-full max-w-3xl px-5 py-20 sm:px-8">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
        <SeniorLogo className="h-24 w-24 sm:h-28 sm:w-28" />
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Futsal 360</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">Approve a Seniors account</h1>
        </div>
      </div>
      {done === "approved" ? (
        <p className="mt-5 text-lg leading-8 text-muted">This account is approved. They can sign in.</p>
      ) : null}
      {done === "declined" ? (
        <p className="mt-5 text-lg leading-8 text-muted">This sign-up was declined.</p>
      ) : null}
      {done === "offline" ? (
        <p className="mt-5 text-lg leading-8 text-muted">The decision could not be saved. Try again in a moment.</p>
      ) : null}
      {!signup && done !== "approved" && done !== "declined" ? (
        <p className="mt-5 text-lg leading-8 text-muted">This approval link is not valid.</p>
      ) : null}
      {signup && signup.status === "pending" ? (
        <div className="mt-8 rounded-[2rem] border border-line bg-white p-6 shadow-sm sm:p-8">
          <p className="text-2xl font-semibold tracking-tight text-brand">{signup.player}</p>
          <p className="mt-3 text-base text-muted">{signup.email}</p>
          <p className="text-base text-muted">{signup.phone}</p>
          <form action={decideSeniorAccount} className="mt-6 flex flex-wrap gap-3">
            <input type="hidden" name="token" value={token} />
            <input type="hidden" name="next" value="/seniors/review" />
            <button
              type="submit"
              name="decision"
              value="approved"
              className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-[#1a1a1a] transition hover:bg-accent-deep"
            >
              Approve
            </button>
            <button
              type="submit"
              name="decision"
              value="declined"
              className="inline-flex h-12 items-center justify-center rounded-full border border-line px-6 text-base font-semibold text-brand transition hover:border-brand"
            >
              Decline
            </button>
          </form>
        </div>
      ) : null}
      {signup && signup.status === "approved" && done !== "approved" ? (
        <p className="mt-5 text-lg leading-8 text-muted">{signup.player} is already approved.</p>
      ) : null}
      {signup && signup.status === "declined" && done !== "declined" ? (
        <p className="mt-5 text-lg leading-8 text-muted">{signup.player} was already declined.</p>
      ) : null}
    </section>
  );
}
