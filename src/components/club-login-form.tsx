"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signInClub, type ClubLoginState } from "@/app/login/actions";

const idleClubLoginState: ClubLoginState = {
  status: "idle",
  message: "",
};

const fieldClass =
  "mt-2 h-12 w-full rounded-xl border border-line bg-white px-4 text-base text-foreground outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export function ClubLoginForm() {
  const [state, formAction, pending] = useActionState(signInClub, idleClubLoginState);

  return (
    <form action={formAction} className="mt-8 max-w-xl rounded-[2rem] border border-line bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-2xl font-semibold tracking-tight text-brand">Coach login</h2>
      <p className="mt-3 text-base leading-7 text-muted">
        Sign in with the email and password from your club account. You can then see your teams’ players, fixtures, league tables, and Veo links.
      </p>
      {state.message ? (
        <p
          className={`mt-6 rounded-2xl px-4 py-3 text-sm leading-6 ${
            state.status === "pending"
              ? "border border-emerald-200 bg-emerald-50 text-emerald-950"
              : "border border-amber-200 bg-amber-50 text-amber-950"
          }`}
        >
          {state.message}
        </p>
      ) : null}
      <label className="mt-6 block text-sm font-semibold text-brand">
        Email
        <input name="email" type="email" autoComplete="username" required className={fieldClass} />
      </label>
      <label className="mt-4 block text-sm font-semibold text-brand">
        Password
        <input name="password" type="password" autoComplete="current-password" required className={fieldClass} />
      </label>
      <input name="website" type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button
        type="submit"
        disabled={pending}
        className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-brand px-6 text-base font-semibold text-white transition hover:bg-brand-deep disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="mt-4 text-sm text-muted">
        No club account yet?{" "}
        <Link href="/login/signup" className="font-semibold text-brand underline">
          Register a club, free
        </Link>
      </p>
    </form>
  );
}
