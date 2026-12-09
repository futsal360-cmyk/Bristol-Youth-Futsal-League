"use client";

import { useActionState } from "react";
import { setParentPassword, signInParent, type ParentLoginState } from "@/app/login/player/actions";
import { site } from "@/data/site";

const idle: ParentLoginState = { status: "idle", message: "" };

const fieldClass =
  "mt-2 h-12 w-full rounded-xl border border-line bg-white px-4 text-base text-foreground outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export function PlayerLoginForm() {
  const [signInState, signInAction, signingIn] = useActionState(signInParent, idle);
  const [claimState, claimAction, claiming] = useActionState(setParentPassword, idle);

  return (
    <div className="mt-8 grid gap-6">
      <form action={signInAction} className="rounded-[2rem] border border-line bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Sign in</h2>
        <p className="mt-3 text-base leading-7 text-muted">
          Use the email and password from your player registration. Your account shows each child you have paid for.
        </p>
        {signInState.message ? (
          <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
            {signInState.message}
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
          disabled={signingIn}
          className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-brand px-6 text-base font-semibold text-white transition hover:bg-brand-deep disabled:opacity-60"
        >
          {signingIn ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <form action={claimAction} className="rounded-[2rem] border border-line bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Already paid, but no password yet?</h2>
        <p className="mt-3 text-base leading-7 text-muted">
          Enter the same email and phone you used for the {site.membershipPrice} payment, then choose a password. That opens the account for the players already registered to you.
        </p>
        {claimState.message ? (
          <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
            {claimState.message}
          </p>
        ) : null}
        <label className="mt-6 block text-sm font-semibold text-brand">
          Email
          <input name="email" type="email" autoComplete="username" required className={fieldClass} />
        </label>
        <label className="mt-4 block text-sm font-semibold text-brand">
          Phone
          <input name="phone" type="tel" autoComplete="tel" required className={fieldClass} />
        </label>
        <label className="mt-4 block text-sm font-semibold text-brand">
          Password
          <input name="password" type="password" autoComplete="new-password" required minLength={8} className={fieldClass} />
        </label>
        <label className="mt-4 block text-sm font-semibold text-brand">
          Confirm password
          <input name="confirm" type="password" autoComplete="new-password" required minLength={8} className={fieldClass} />
        </label>
        <input name="website" type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <button
          type="submit"
          disabled={claiming}
          className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-[#1a1a1a] transition hover:bg-accent-deep disabled:opacity-60"
        >
          {claiming ? "Saving…" : "Create my login"}
        </button>
      </form>
    </div>
  );
}
