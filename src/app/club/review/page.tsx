import type { Metadata } from "next";
import { Suspense } from "react";
import { decideClubAccount } from "@/app/club/review/actions";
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
  searchParams: Promise<{ token?: string | string[]; club?: string | string[] }>;
}) {
  const params = await searchParams;
  const token = first(params.token) ?? "";
  const done = first(params.club);
  const signup = token ? await clubSignupByToken(token) : null;

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-20 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Club</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">Confirm a club account</h1>
      {done === "approved" ? (
        <p className="mt-5 text-lg leading-8 text-muted">This account is confirmed. They can sign in.</p>
      ) : null}
      {done === "declined" ? <p className="mt-5 text-lg leading-8 text-muted">This sign-up was declined.</p> : null}
      {done === "offline" ? (
        <p className="mt-5 text-lg leading-8 text-muted">The decision could not be saved. Try again in a moment.</p>
      ) : null}
      {done === "missing" ? <p className="mt-5 text-lg leading-8 text-muted">This confirmation link is not valid.</p> : null}
      {!signup && done !== "approved" && done !== "declined" && done !== "missing" ? (
        <p className="mt-5 text-lg leading-8 text-muted">This confirmation link is not valid.</p>
      ) : null}
      {signup && signup.status === "pending" ? (
        <div className="mt-8 rounded-[2rem] border border-line bg-white p-6 shadow-sm sm:p-8">
          <p className="text-2xl font-semibold tracking-tight text-brand">{signup.name}</p>
          <p className="mt-3 text-base text-muted">{signup.email}</p>
          <p className="mt-2 text-base text-muted">Clubs: {signup.clubs.join(", ")}</p>
          <p className="text-base text-muted">Kit colours: {signup.kitColours}</p>
          <form action={decideClubAccount} className="mt-6 flex flex-wrap gap-3">
            <input type="hidden" name="token" value={token} />
            <input type="hidden" name="next" value="/club/review" />
            <button
              type="submit"
              name="decision"
              value="approved"
              className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-[#1a1a1a] transition hover:bg-accent-deep"
            >
              Confirm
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
        <p className="mt-5 text-lg leading-8 text-muted">{signup.name} is already confirmed.</p>
      ) : null}
      {signup && signup.status === "declined" && done !== "declined" ? (
        <p className="mt-5 text-lg leading-8 text-muted">{signup.name} was already declined.</p>
      ) : null}
    </section>
  );
}
