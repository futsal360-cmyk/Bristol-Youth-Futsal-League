"use client";

import { useActionState } from "react";
import { signInSenior, signUpSenior, type SeniorLoginState } from "@/app/login/seniors/actions";
import { seniorPlayers } from "@/data/seniors";

const idle: SeniorLoginState = { status: "idle", message: "" };

const fieldClass =
  "mt-2 h-12 w-full rounded-xl border border-line bg-white px-4 text-base text-foreground outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

function Notice({ message, pending }: { message: string; pending: boolean }) {
  if (!message) return null;
  return (
    <p
      className={`mt-6 rounded-2xl px-4 py-3 text-sm leading-6 ${
        pending ? "border border-emerald-200 bg-emerald-50 text-emerald-950" : "border border-amber-200 bg-amber-50 text-amber-950"
      }`}
    >
      {message}
    </p>
  );
}

export function SeniorAuthForm() {
  const [signInState, signInAction, signingIn] = useActionState(signInSenior, idle);
  const [signUpState, signUpAction, signingUp] = useActionState(signUpSenior, idle);

  return (
    <div className="mt-8 grid gap-6">
      <form action={signInAction} className="rounded-[2rem] border border-line bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Sign in</h2>
        <p className="mt-3 text-base leading-7 text-muted">
          Use the email and password from your Futsal 360 Seniors account. Sign-in opens after Futsal 360 approves it.
        </p>
        <Notice message={signInState.message} pending={signInState.status === "pending"} />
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

      <form action={signUpAction} className="rounded-[2rem] border border-line bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Sign up</h2>
        <p className="mt-3 text-base leading-7 text-muted">
          Choose your name from the squad list. Futsal 360 approves the account before you can sign in.
        </p>
        <Notice message={signUpState.message} pending={signUpState.status === "pending"} />
        <label className="mt-6 block text-sm font-semibold text-brand">
          Player
          <select name="player" required defaultValue="" className={fieldClass}>
            <option value="" disabled>
              Choose your name
            </option>
            {seniorPlayers.map((player) => (
              <option key={player} value={player}>
                {player}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-4 block text-sm font-semibold text-brand">
          Email
          <input name="email" type="email" autoComplete="email" required maxLength={120} className={fieldClass} />
        </label>
        <label className="mt-4 block text-sm font-semibold text-brand">
          Phone
          <input name="phone" type="tel" autoComplete="tel" required maxLength={20} className={fieldClass} />
        </label>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-brand">
            Password
            <input name="password" type="password" autoComplete="new-password" required minLength={8} className={fieldClass} />
          </label>
          <label className="block text-sm font-semibold text-brand">
            Confirm password
            <input name="confirm" type="password" autoComplete="new-password" required minLength={8} className={fieldClass} />
          </label>
        </div>
        <input name="website" type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <button
          type="submit"
          disabled={signingUp}
          className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-[#1a1a1a] transition hover:bg-accent-deep disabled:opacity-60"
        >
          {signingUp ? "Sending…" : "Create account"}
        </button>
      </form>
    </div>
  );
}
