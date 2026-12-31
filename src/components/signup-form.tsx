"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { registerPlayer } from "@/app/membership/actions";
import { fieldClass, formPanelClass, noticeClass, okNoticeClass, textLinkClass } from "@/components/stage-panel";
import { ageGroups, divisionLabel, leagueTables } from "@/data/demo";
import { site } from "@/data/site";

const initialSignupState = {
  status: "idle" as const,
  message: "",
  errors: {},
};

const positions = ["Goalkeeper", "Outfielder"] as const;

export function SignupForm({ connected, payments }: { connected: boolean; payments: boolean }) {
  const [state, formAction, pending] = useActionState(registerPlayer, initialSignupState);
  const [parentName, setParentName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [childName, setChildName] = useState("");
  const [team, setTeam] = useState("");
  const [position, setPosition] = useState("");
  const [number, setNumber] = useState("");
  const [consent, setConsent] = useState(false);

  return (
    <form
      action={formAction}
      onReset={(event) => event.preventDefault()}
      className={formPanelClass}
    >
      <h2 className="text-xl font-black tracking-tight text-white">Register a player</h2>

      {payments ? null : (
        <p className={noticeClass}>
          Card payment is not connected on this copy of the site yet. A player is not registered until the {site.membershipPrice} payment succeeds.
        </p>
      )}

      {connected ? null : (
        <p className={noticeClass}>
          The form is ready, but this copy of the site is not connected to the database yet. A registration cannot be saved until that connection is added.
        </p>
      )}

      {state.message ? (
        <p
          aria-live="polite"
          className={state.status === "success" ? okNoticeClass : "mt-5 rounded-2xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm leading-6 text-red-100"}
        >
          {state.message}{" "}
          {state.status === "success" ? (
            <Link href="/players" className="font-semibold underline-offset-4 hover:underline">
              View players
            </Link>
          ) : null}
        </p>
      ) : null}

      <fieldset className="mt-8">
        <legend className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-deep">Parent or guardian</legend>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <label className="block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">
            Name
            <input
              name="parentName"
              autoComplete="name"
              required
              maxLength={80}
              value={parentName}
              onChange={(event) => setParentName(event.target.value)}
              className={fieldClass}
            />
            <FieldError message={state.errors.parentName} />
          </label>
          <label className="block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">
            Email
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={120}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={fieldClass}
            />
            <FieldError message={state.errors.email} />
          </label>
          <label className="block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a] sm:col-span-2">
            Phone
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              maxLength={20}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className={fieldClass}
            />
            <FieldError message={state.errors.phone} />
          </label>
          <label className="block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">
            Password
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              className={fieldClass}
            />
            <FieldError message={state.errors.password} />
          </label>
          <label className="block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">
            Confirm password
            <input
              name="confirm"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              className={fieldClass}
            />
          </label>
        </div>
        <p className="mt-4 text-sm leading-6 text-[#9aa6b6]">
          This password is how you sign back in after payment. Player login then shows every child registered with this email.
        </p>
      </fieldset>

      <fieldset className="mt-10">
        <legend className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-deep">Player</legend>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <label className="block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a] sm:col-span-2">
            Child’s full name
            <input
              name="childName"
              autoComplete="off"
              required
              maxLength={80}
              value={childName}
              onChange={(event) => setChildName(event.target.value)}
              className={fieldClass}
            />
            <FieldError message={state.errors.childName} />
          </label>
          <label className="block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">
            Team
            <select name="team" required value={team} onChange={(event) => setTeam(event.target.value)} className={fieldClass}>
              <option value="" disabled>
                Choose a team
              </option>
              {ageGroups.map((group) => (
                <optgroup key={group} label={divisionLabel(group)}>
                  {leagueTables[group].map((row) => (
                    <option key={`${group}-${row.team}`} value={row.team}>
                      {row.team}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <FieldError message={state.errors.team} />
          </label>
          <label className="block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">
            Position
            <select
              name="position"
              required
              value={position}
              onChange={(event) => setPosition(event.target.value)}
              className={fieldClass}
            >
              <option value="" disabled>
                Choose a position
              </option>
              {positions.map((position) => (
                <option key={position} value={position}>
                  {position}
                </option>
              ))}
            </select>
            <FieldError message={state.errors.position} />
          </label>
          <label className="block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">
            Shirt number
            <input
              name="number"
              type="number"
              inputMode="numeric"
              min={1}
              max={99}
              required
              value={number}
              onChange={(event) => setNumber(event.target.value)}
              className={fieldClass}
            />
            <FieldError message={state.errors.number} />
          </label>
        </div>
      </fieldset>

      <label className="mt-8 flex items-start gap-3 text-sm leading-6 text-white">
        <input
          name="consent"
          type="checkbox"
          value="yes"
          required
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          className="mt-1 h-4 w-4 accent-brand"
        />
        <span>
          I understand the public players page will show my child’s first name, team, and shirt number. The surname and my contact details will not be published.
          <FieldError message={state.errors.consent} />
        </span>
      </label>
      <p className="mt-3 text-sm leading-6 text-[#9aa6b6]">
        <Link href="/privacy" className={textLinkClass}>
          Privacy notice
        </Link>
      </p>

      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute h-0 w-0 overflow-hidden opacity-0"
      />

      <button
        type="submit"
        disabled={pending}
        className="mt-8 btn disabled:cursor-not-allowed"
      >
        {pending ? "Opening payment…" : `Pay ${site.membershipPrice} and register`}
      </button>
      {state.status === "success" ? (
        <p className="mt-4 text-sm leading-6 text-[#9aa6b6]">
          To register another child, change the player details and submit the form again.
        </p>
      ) : null}
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="mt-2 block text-sm font-medium text-red-200">{message}</span>;
}
