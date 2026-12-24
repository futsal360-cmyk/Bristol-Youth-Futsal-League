"use client";

import { useActionState, useEffect, useState } from "react";
import { signInSenior, signUpSenior, type SeniorLoginState } from "@/app/login/seniors/actions";
import { fieldClass, formPanelClass, labelClass, noticeClass, okNoticeClass } from "@/components/stage-panel";
import { seniorPlayers } from "@/data/seniors";
import { sendLeagueFormEmailFromBrowser } from "@/lib/form-mail-browser";

const idle: SeniorLoginState = { status: "idle", message: "" };

function Notice({ message, pending }: { message: string; pending: boolean }) {
  if (!message) return null;
  return <p className={pending ? okNoticeClass : noticeClass}>{message}</p>;
}

export function SeniorAuthForm() {
  const [signInState, signInAction, signingIn] = useActionState(signInSenior, idle);
  const [signUpState, signUpAction, signingUp] = useActionState(signUpSenior, idle);
  const [mailMessage, setMailMessage] = useState("");

  useEffect(() => {
    if (!signUpState.mail || signUpState.emailed) {
      setMailMessage("");
      return;
    }
    let cancelled = false;
    void sendLeagueFormEmailFromBrowser(signUpState.mail).then((sent) => {
      if (cancelled) return;
      setMailMessage(
        sent
          ? "Your account is waiting for approval. Futsal 360 has been emailed, and you can sign in after it is approved."
          : "Your account is waiting for approval. The email to Futsal 360 could not be sent, so contact the league and they can approve it from the club login.",
      );
    });
    return () => {
      cancelled = true;
    };
  }, [signUpState.mail, signUpState.emailed]);

  return (
    <div className="mt-8 grid gap-4">
      <form action={signInAction} className={formPanelClass}>
        <h2 className="text-xl font-black tracking-tight text-white">Sign in</h2>
        <p className="mt-2 text-sm leading-6 text-[#9aa6b6]">
          Use the email and password from your Futsal 360 Seniors account. Sign-in opens after Futsal 360 approves it.
        </p>
        <Notice message={signInState.message} pending={signInState.status === "pending"} />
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

      <form action={signUpAction} className={formPanelClass}>
        <h2 className="text-xl font-black tracking-tight text-white">Sign up</h2>
        <p className="mt-2 text-sm leading-6 text-[#9aa6b6]">
          Choose your name from the squad list. Futsal 360 approves the account before you can sign in.
        </p>
        <Notice message={mailMessage || signUpState.message} pending={signUpState.status === "pending"} />
        <label className={labelClass}>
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
        <label className={labelClass}>
          Email
          <input name="email" type="email" autoComplete="email" required maxLength={120} className={fieldClass} />
        </label>
        <label className={labelClass}>
          Phone
          <input name="phone" type="tel" autoComplete="tel" required maxLength={20} className={fieldClass} />
        </label>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            Password
            <input name="password" type="password" autoComplete="new-password" required minLength={8} className={fieldClass} />
          </label>
          <label className={labelClass}>
            Confirm password
            <input name="confirm" type="password" autoComplete="new-password" required minLength={8} className={fieldClass} />
          </label>
        </div>
        <input name="website" type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <button
          type="submit"
          disabled={signingUp}
          className="mt-6 btn disabled:opacity-60"
        >
          {signingUp ? "Sending…" : "Create account"}
        </button>
      </form>
    </div>
  );
}
