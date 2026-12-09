"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signUpClub, type ClubLoginState } from "@/app/login/actions";
import { leagueClubs } from "@/data/league-clubs";
import { site } from "@/data/site";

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
        Registering is free. Tick every club this login should cover. The account stays closed until {site.contact.email} confirms it, and then it can see those clubs’ players, fixtures, league tables, and Veo links.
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
        <legend className="text-sm font-semibold text-brand">Clubs</legend>
        <p className="mt-1 text-sm text-muted">Tick more than one if this login runs several clubs. Each club includes the sides listed under it.</p>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {leagueClubs.map((club) => (
            <li key={club.name}>
              <label className="flex items-start gap-3 rounded-2xl border border-line px-4 py-3 text-sm text-foreground">
                <input name="clubs" type="checkbox" value={club.name} className="mt-1" />
                <span>
                  <span className="block font-semibold text-brand">{club.name}</span>
                  <span className="mt-1 block text-muted">{club.teams.join(", ")}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <input name="website" type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button
        type="submit"
        disabled={pending}
        className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-brand px-6 text-base font-semibold text-white transition hover:bg-brand-deep disabled:opacity-60"
      >
        {pending ? "Sending for confirmation…" : "Submit for confirmation"}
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
