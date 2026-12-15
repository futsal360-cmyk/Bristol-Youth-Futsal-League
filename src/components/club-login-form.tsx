"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signInClub, type ClubLoginState } from "@/app/login/actions";
import { fieldClass, formPanelClass, labelClass, noticeClass, okNoticeClass, textLinkClass } from "@/components/stage-panel";

const idleClubLoginState: ClubLoginState = {
  status: "idle",
  message: "",
};

export function ClubLoginForm() {
  const [state, formAction, pending] = useActionState(signInClub, idleClubLoginState);

  return (
    <form action={formAction} className={`mt-8 ${formPanelClass}`}>
      <h2 className="text-xl font-black tracking-tight text-white">Club login</h2>
      <p className="mt-2 text-sm leading-6 text-[#9aa6b6]">
        Clubs sign in with their email. The league admin signs in with the login Admin.
      </p>
      {state.message ? <p className={state.status === "pending" ? okNoticeClass : noticeClass}>{state.message}</p> : null}
      <label className={labelClass}>
        Email or login
        <input name="email" type="text" autoComplete="username" required className={fieldClass} />
      </label>
      <label className={labelClass}>
        Password
        <input name="password" type="password" autoComplete="current-password" required className={fieldClass} />
      </label>
      <input name="website" type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button
        type="submit"
        disabled={pending}
        className="mt-6 btn"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="mt-4 text-sm text-[#9aa6b6]">
        No club account yet?{" "}
        <Link href="/login/signup" className={textLinkClass}>
          Register a club, free
        </Link>
      </p>
    </form>
  );
}
