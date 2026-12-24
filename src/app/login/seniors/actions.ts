"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { loginSenior, logoutSenior, registerSenior } from "@/lib/seniors";

export type SeniorLoginState = {
  status: "idle" | "error" | "pending";
  message: string;
  emailed?: boolean;
  mail?: {
    subject: string;
    replyTo: string;
    fields: Record<string, string>;
    message: string;
  };
};

function honeypot(formData: FormData) {
  const website = formData.get("website");
  return typeof website === "string" && website.trim().length > 0;
}

export async function signInSenior(
  _state: SeniorLoginState,
  formData: FormData,
): Promise<SeniorLoginState> {
  if (honeypot(formData)) {
    return { status: "error", message: "That email or password is not recognised." };
  }
  const email = formData.get("email");
  const password = formData.get("password");
  const result = await loginSenior(
    typeof email === "string" ? email : "",
    typeof password === "string" ? password : "",
  );
  if (result.ok) redirect(formData.get("app") === "1" ? "/seniors/app" : result.home);
  if (result.reason === "pending") {
    return {
      status: "pending",
      message: "This account is waiting for Futsal 360 to approve it. You can sign in after that.",
    };
  }
  if (result.reason === "declined") {
    return {
      status: "error",
      message: "This sign-up was not approved. Contact Futsal 360 if that is a mistake.",
    };
  }
  if (result.reason === "offline") {
    return { status: "error", message: "Seniors login could not be reached. Try again in a moment." };
  }
  return { status: "error", message: "That email or password is not recognised." };
}

export async function signUpSenior(
  _state: SeniorLoginState,
  formData: FormData,
): Promise<SeniorLoginState> {
  if (honeypot(formData)) {
    return { status: "error", message: "The account could not be created." };
  }
  const password = formData.get("password");
  const confirm = formData.get("confirm");
  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    return { status: "error", message: "Use a password of at least 8 characters." };
  }
  if (password !== confirm) {
    return { status: "error", message: "The two passwords do not match." };
  }
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  if (!host) {
    return { status: "error", message: "The account could not be created. Try again in a moment." };
  }
  const player = formData.get("player");
  const email = formData.get("email");
  const phone = formData.get("phone");
  const result = await registerSenior({
    player: typeof player === "string" ? player : "",
    email: typeof email === "string" ? email : "",
    phone: typeof phone === "string" ? phone : "",
    password,
    origin: `${proto}://${host}`,
  });
  if (result.ok) {
    return {
      status: "pending",
      emailed: result.emailed,
      mail: result.emailed ? undefined : result.mail,
      message: result.emailed
        ? "Your account is waiting for approval. Futsal 360 has been emailed, and you can sign in after it is approved."
        : "Your account is waiting for approval. Sending the email to Futsal 360…",
    };
  }
  if (result.reason === "pending" || result.reason === "player-pending") {
    return { status: "error", message: "That player or email already has a sign-up waiting for approval." };
  }
  if (result.reason === "duplicate" || result.reason === "player") {
    return { status: "error", message: "That player or email already has a Futsal 360 Seniors account. Sign in instead." };
  }
  if (result.reason === "invalid") {
    return { status: "error", message: "Choose your name from the list, then check the email, phone, and password." };
  }
  return { status: "error", message: "The account could not be created. Try again in a moment." };
}

export async function signOutSenior() {
  await logoutSenior();
  redirect("/login/seniors");
}

export async function signOutSeniorApp() {
  await logoutSenior();
  redirect("/seniors/app");
}
