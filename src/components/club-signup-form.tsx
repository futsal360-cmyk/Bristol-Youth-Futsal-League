"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { signUpClub, type ClubLoginState } from "@/app/login/actions";
import { fieldClass, formPanelClass, labelClass, noticeClass, okNoticeClass, textLinkClass } from "@/components/stage-panel";
import { leagueClubs } from "@/data/league-clubs";
import { site } from "@/data/site";
import { sendLeagueFormEmailFromBrowser } from "@/lib/form-mail-browser";

const idleState: ClubLoginState = {
  status: "idle",
  message: "",
};

export function ClubSignupForm() {
  const [state, formAction, pending] = useActionState(signUpClub, idleState);
  const [mailMessage, setMailMessage] = useState("");

  useEffect(() => {
    if (!state.mail || state.emailed) {
      setMailMessage("");
      return;
    }
    let cancelled = false;
    void sendLeagueFormEmailFromBrowser(state.mail).then((sent) => {
      if (cancelled) return;
      setMailMessage(
        sent
          ? `Those clubs are saved. A confirmation email has gone to ${site.contact.email}. You can sign in after the account is confirmed.`
          : `Those clubs are saved, but the confirmation email could not be sent. Contact ${site.contact.email} and the league can confirm the account.`,
      );
    });
    return () => {
      cancelled = true;
    };
  }, [state.mail, state.emailed]);

  const notice = mailMessage || state.message;

  return (
    <form action={formAction} className={`mt-8 ${formPanelClass}`}>
      <h2 className="text-xl font-black tracking-tight text-white">Create a club account</h2>
      <p className="mt-2 text-sm leading-6 text-[#9aa6b6]">
        Registering is free. Tick every club this login should cover. The account stays closed until {site.contact.email} confirms it, and then it can see those clubs’ players, fixtures, league tables, and Veo links.
      </p>
      {notice ? (
        <p
          className={state.status === "pending" ? okNoticeClass : noticeClass}
        >
          {notice}
        </p>
      ) : null}
      <label className="mt-6 block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">
        Email
        <input name="email" type="email" autoComplete="email" required className={fieldClass} />
      </label>
      <label className="mt-4 block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">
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
      <label className="mt-4 block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">
        Club logo
        <span className="mt-1 block text-sm font-medium text-[#9aa6b6]">Optional. PNG, JPG, or WebP, up to 2 MB.</span>
        <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" className="mt-2 block w-full text-sm text-white" />
      </label>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">
          Password
          <input name="password" type="password" autoComplete="new-password" required minLength={8} className={fieldClass} />
        </label>
        <label className="block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">
          Confirm password
          <input name="confirm" type="password" autoComplete="new-password" required minLength={8} className={fieldClass} />
        </label>
      </div>
      <fieldset className="mt-8">
        <legend className="text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">Clubs</legend>
        <p className="mt-1 text-sm text-[#9aa6b6]">Tick more than one if this login runs several clubs. Each club includes the sides listed under it.</p>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {leagueClubs.map((club) => (
            <li key={club.name}>
              <label className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#101820] px-4 py-3 text-sm text-white">
                <input name="clubs" type="checkbox" value={club.name} className="mt-1" />
                <span>
                  <span className="block font-semibold text-white">{club.name}</span>
                  <span className="mt-1 block text-[#9aa6b6]">{club.teams.join(", ")}</span>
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
        className="mt-8 btn"
      >
        {pending ? "Sending for confirmation…" : "Submit for confirmation"}
      </button>
      <p className="mt-4 text-sm text-[#9aa6b6]">
        <Link href="/privacy" className={textLinkClass}>
          Privacy notice
        </Link>
        . Already registered?{" "}
        <Link href="/login/coach" className={textLinkClass}>
          Sign in
        </Link>
      </p>
    </form>
  );
}
