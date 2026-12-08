"use server";

import { redirect } from "next/navigation";
import { claimParentAccount, loginParent, logoutParent } from "@/lib/parents";

export type ParentLoginState = {
  status: "idle" | "error";
  message: string;
};

function honeypot(formData: FormData) {
  const website = formData.get("website");
  return typeof website === "string" && website.trim().length > 0;
}

export async function signInParent(
  _state: ParentLoginState,
  formData: FormData,
): Promise<ParentLoginState> {
  if (honeypot(formData)) {
    return { status: "error", message: "That email or password is not recognised." };
  }
  const email = formData.get("email");
  const password = formData.get("password");
  const result = await loginParent(
    typeof email === "string" ? email : "",
    typeof password === "string" ? password : "",
  );
  if (result.ok) redirect("/account");
  if (result.reason === "new") {
    return {
      status: "error",
      message: "That email has a paid registration, but no password yet. Set one below with the same phone number you used when you paid.",
    };
  }
  if (result.reason === "offline") {
    return { status: "error", message: "Player login could not be reached. Try again in a moment." };
  }
  return { status: "error", message: "That email or password is not recognised." };
}

export async function setParentPassword(
  _state: ParentLoginState,
  formData: FormData,
): Promise<ParentLoginState> {
  if (honeypot(formData)) {
    return { status: "error", message: "The password could not be saved." };
  }
  const password = formData.get("password");
  const confirm = formData.get("confirm");
  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    return { status: "error", message: "Use a password of at least 8 characters." };
  }
  if (password !== confirm) {
    return { status: "error", message: "The two passwords do not match." };
  }
  const email = formData.get("email");
  const phone = formData.get("phone");
  const result = await claimParentAccount({
    email: typeof email === "string" ? email : "",
    phone: typeof phone === "string" ? phone : "",
    password,
  });
  if (result.ok) redirect("/account");
  if (result.reason === "exists") {
    return { status: "error", message: "That email already has a password. Sign in above." };
  }
  if (result.reason === "mismatch") {
    return {
      status: "error",
      message: "That email and phone do not match a paid registration.",
    };
  }
  if (result.reason === "offline") {
    return { status: "error", message: "The password could not be saved. Try again in a moment." };
  }
  return { status: "error", message: "Check the email, phone, and password, then try again." };
}

export async function signOutParent() {
  await logoutParent();
  redirect("/login/player");
}
