"use client";

import { useActionState } from "react";
import { setParentPassword, signInParent, type ParentLoginState } from "@/app/login/player/actions";
import { fieldClass, formPanelClass, labelClass, noticeClass } from "@/components/stage-panel";
import { site } from "@/data/site";

const idle: ParentLoginState = { status: "idle", message: "" };

export function PlayerLoginForm() {
  const [signInState, signInAction, signingIn] = useActionState(signInParent, idle);
  const [claimState, claimAction, claiming] = useActionState(setParentPassword, idle);

  return (
    <div className="mt-8 grid gap-4">
      <form action={signInAction} className={formPanelClass}>
        <h2 className="text-xl font-black tracking-tight text-white">Sign in</h2>
        <p className="mt-2 text-sm leading-6 text-[#9aa6b6]">
          Use the email and password from your player registration. Your account shows each child you have paid for.
        </p>
        {signInState.message ? <p className={noticeClass}>{signInState.message}</p> : null}
        <label className={labelClass}>
          Email
          <input name="email" type="email" autoComplete="username" required className={fieldClass} />
        </label>
        <label className={labelClass}>
          Password
          <input name="password" type="password" autoComplete="current-password" required className={fieldClass} />
        </label>
        <input name="website" type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <button
          type="submit"
          disabled={signingIn}
          className="mt-6 btn"
        >
          {signingIn ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <form action={claimAction} className={formPanelClass}>
        <h2 className="text-xl font-black tracking-tight text-white">Already paid, but no password yet?</h2>
        <p className="mt-2 text-sm leading-6 text-[#9aa6b6]">
          Enter the same email and phone you used for the {site.membershipPrice} payment, then choose a password. That opens the account for the players already registered to you.
        </p>
        {claimState.message ? <p className={noticeClass}>{claimState.message}</p> : null}
        <label className={labelClass}>
          Email
          <input name="email" type="email" autoComplete="username" required className={fieldClass} />
        </label>
        <label className={labelClass}>
          Phone
          <input name="phone" type="tel" autoComplete="tel" required className={fieldClass} />
        </label>
        <label className={labelClass}>
          Password
          <input name="password" type="password" autoComplete="new-password" required minLength={8} className={fieldClass} />
        </label>
        <label className={labelClass}>
          Confirm password
          <input name="confirm" type="password" autoComplete="new-password" required minLength={8} className={fieldClass} />
        </label>
        <input name="website" type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <button
          type="submit"
          disabled={claiming}
          className="mt-6 btn disabled:opacity-60"
        >
          {claiming ? "Saving…" : "Create my login"}
        </button>
      </form>
    </div>
  );
}
