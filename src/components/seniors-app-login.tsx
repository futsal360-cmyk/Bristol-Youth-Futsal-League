"use client";

import { useActionState } from "react";
import { signInSenior, type SeniorLoginState } from "@/app/login/seniors/actions";
import { fieldClass, formPanelClass, labelClass, noticeClass, okNoticeClass } from "@/components/stage-panel";

const idle: SeniorLoginState = { status: "idle", message: "" };

export function SeniorsAppLogin() {
  const [state, action, pending] = useActionState(signInSenior, idle);
  return (
    <form action={action} className={formPanelClass}>
      <h2 className="text-xl font-black tracking-tight text-white">Sign in</h2>
      <p className="mt-2 text-sm leading-6 text-[#9aa6b6]">Use your approved Futsal 360 Seniors account to open your player card, awards, and coaches report.</p>
      {state.message ? <p className={state.status === "pending" ? okNoticeClass : noticeClass}>{state.message}</p> : null}
      <input type="hidden" name="app" value="1" />
      <label className={labelClass}>
        Email
        <input name="email" type="email" autoComplete="username" required className={fieldClass} />
      </label>
      <label className={labelClass}>
        Password
        <input name="password" type="password" autoComplete="current-password" required className={fieldClass} />
      </label>
      <input name="website" type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button type="submit" disabled={pending} className="mt-6 btn">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
