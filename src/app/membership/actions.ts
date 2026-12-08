"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { completeMembershipPayment, startMembershipPayment } from "@/lib/payments";
import { ensureParentAccount, openParentSession } from "@/lib/parents";
import { prepareRegistration, type SignupState } from "@/lib/registrations";

export async function registerPlayer(_previous: SignupState, formData: FormData): Promise<SignupState> {
  if (textFilled(formData.get("website"))) {
    return {
      status: "success",
      message: "The player is registered. The players page shows the first name only.",
      errors: {},
    };
  }

  const password = formData.get("password");
  const confirm = formData.get("confirm");
  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    return {
      status: "error",
      message: "Choose a password of at least 8 characters. You will use it to sign back in.",
      errors: { password: "Use at least 8 characters." },
    };
  }
  if (password !== confirm) {
    return {
      status: "error",
      message: "The two passwords do not match.",
      errors: { password: "The two passwords do not match." },
    };
  }

  const prepared = prepareRegistration(formData);
  if (!prepared.ok) return prepared.state;

  const account = await ensureParentAccount({
    name: prepared.registration.parent_name,
    email: prepared.registration.parent_email,
    phone: prepared.registration.parent_phone,
    password,
  });
  if (!account.ok && account.reason === "password") {
    return {
      status: "error",
      message: "That email already has a parent account. Enter the same password, or sign in from Player login.",
      errors: { password: "That password does not match this email." },
    };
  }
  if (!account.ok) {
    return {
      status: "error",
      message: "The parent account could not be saved, so the payment was not started.",
      errors: {},
    };
  }

  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  if (!host) {
    return {
      status: "error",
      message: "The payment page could not be opened. The player has not been registered.",
      errors: {},
    };
  }

  const started = await startMembershipPayment(prepared.registration, `${proto}://${host}`);
  if (!started.ok) return started.state;
  redirect(started.url);
}

export async function enterParentAccount(sessionId: string) {
  if (!sessionId.startsWith("cs_")) return "missing" as const;
  const result = await completeMembershipPayment(sessionId);
  if (!("email" in result) || !result.email) return "missing" as const;
  const opened = await openParentSession(result.email);
  if (!opened) return "missing" as const;
  redirect("/account");
}

function textFilled(value: FormDataEntryValue | null) {
  return typeof value === "string" && value.trim().length > 0;
}
