"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signUpClub, type ClubLoginState } from "@/app/login/actions";
import { ageGroups, leagueTables } from "@/data/demo";

const idleState: ClubLoginState = {
  status: "idle",
  message: "",
};

const fieldClass =
  "mt-2 h-12 w-full rounded-xl border border-line bg-white px-4 text-base text-foreground outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export function ClubSignupForm() {
  const [state, formAction, pending] = useActionState(signUpClub, idleState);

  return (
    <form action={formAction} className="mt-8 rounded-[2rem] border border-line bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-2xl font-semibold tracking-tight text-brand">Create a club account</h2>
      <p className="mt-3 text-base leading-7 text-muted">
        Registering a club is free. Choose the teams you run. The account can then see those teams’ player names, fixtures, league tables, and Veo links. Parent phone numbers and emails stay hidden until the league confirms the club.
      </p>
      {state.message ? (
        <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
          {state.message}
        </p>
      ) : null}
      <label className="mt-6 block text-sm font-semibold text-brand">
        Club name
        <input name="name" type="text" autoComplete="organization" required maxLength={80} className={fieldClass} />
      </label>
      <label className="mt-4 block text-sm font-semibold text-brand">
        Email
        <input name="email" type="email" autoComplete="email" required className={fieldClass} />
      </label>
      <label className="mt-4 block text-sm font-semibold text-brand">
        Kit colours
        <input
          name="kit"
          type="text"
          required
          minLength={2}
          maxLength={60}
          placeholder="Green and gold"
          className={fieldClass}
        />
      </label>
      <label className="mt-4 block text-sm font-semibold text-brand">
        Club logo
        <span className="mt-1 block text-sm font-medium text-muted">Optional. PNG, JPG, or WebP, up to 2 MB.</span>
        <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" className="mt-2 block w-full text-sm text-foreground" />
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
      <fieldset className="mt-8">
        <legend className="text-sm font-semibold text-brand">Teams</legend>
        <p className="mt-1 text-sm text-muted">Tick every side this account should open. A club can cover more than one team.</p>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          {ageGroups.map((group) => (
            <div key={group}>
              <p className="text-sm font-semibold text-accent-deep">{group}</p>
              <ul className="mt-2 space-y-2">
                {leagueTables[group].map((row) => (
                  <li key={row.team}>
                    <label className="flex items-start gap-3 text-sm text-foreground">
                      <input name="teams" type="checkbox" value={row.team} className="mt-1" />
                      <span>{row.team}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </fieldset>
      <input name="website" type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button
        type="submit"
        disabled={pending}
        className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-brand px-6 text-base font-semibold text-white transition hover:bg-brand-deep disabled:opacity-60"
      >
        {pending ? "Creating account…" : "Create account"}
      </button>
      <p className="mt-4 text-sm text-muted">
        Already registered?{" "}
        <Link href="/login/coach" className="font-semibold text-brand underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
