"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clubSignupAccess, requestClubSignup } from "@/lib/club-signups";
import { loginClub, logoutClub } from "@/lib/clubs";
import { site } from "@/data/site";

export type ClubLoginState = {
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

export async function signInClub(
  _state: ClubLoginState,
  formData: FormData,
): Promise<ClubLoginState> {
  const website = formData.get("website");
  if (typeof website === "string" && website.trim()) {
    return { status: "error", message: "That email or password is not recognised." };
  }
  const email = formData.get("email");
  const password = formData.get("password");
  const result = await loginClub(
    typeof email === "string" ? email : "",
    typeof password === "string" ? password : "",
  );
  if (result.ok) redirect("/club");
  if (result.reason === "invalid") {
    const waiting = await clubSignupAccess(typeof email === "string" ? email : "", typeof password === "string" ? password : "");
    if (waiting === "pending") {
      return {
        status: "pending",
        message: `This account is waiting for confirmation from ${site.contact.email}. You can sign in after it is confirmed.`,
      };
    }
    if (waiting === "declined") {
      return { status: "error", message: "This club sign-up was declined. Contact the league if that is a mistake." };
    }
  }
  if (result.reason === "missing") {
    return {
      status: "error",
      message: "Club accounts are not switched on yet. The league still needs to finish the database setup.",
    };
  }
  if (result.reason === "offline") {
    return { status: "error", message: "Club login could not be reached. Try again in a moment." };
  }
  return { status: "error", message: "That email or password is not recognised." };
}

export async function signUpClub(
  _state: ClubLoginState,
  formData: FormData,
): Promise<ClubLoginState> {
  const website = formData.get("website");
  if (typeof website === "string" && website.trim()) {
    return { status: "error", message: "The club account could not be created." };
  }
  const password = formData.get("password");
  const confirm = formData.get("confirm");
  if (typeof password !== "string" || password.length < 8) {
    return { status: "error", message: "Use a password of at least 8 characters." };
  }
  if (password !== confirm) {
    return { status: "error", message: "The two passwords do not match." };
  }
  const clubs = formData.getAll("clubs").filter((value): value is string => typeof value === "string");
  if (clubs.length === 0) {
    return { status: "error", message: "Choose at least one club." };
  }
  const kitColours = formData.get("kit");
  if (typeof kitColours !== "string" || kitColours.trim().length < 2) {
    return { status: "error", message: "Enter the kit colours." };
  }
  const logo = formData.get("logo");
  let logoFile: { bytes: Uint8Array; type: string } | null = null;
  if (logo instanceof File && logo.size > 0) {
    if (logo.size > 2 * 1024 * 1024 || !["image/png", "image/jpeg", "image/webp"].includes(logo.type)) {
      return { status: "error", message: "Use a PNG, JPG, or WebP logo under 2 MB, or leave the logo blank." };
    }
    logoFile = { bytes: new Uint8Array(await logo.arrayBuffer()), type: logo.type };
  }
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "https";
  if (!host) {
    return { status: "error", message: "The club account could not be created. Try again in a moment." };
  }
  const email = formData.get("email");
  const result = await requestClubSignup({
    clubs,
    email: typeof email === "string" ? email : "",
    password,
    kitColours,
    logo: logoFile,
    origin: `${proto}://${host}`,
  });
  if (result.ok) {
    return {
      status: "pending",
      emailed: result.emailed,
      mail: result.emailed ? undefined : result.mail,
      message: result.emailed
        ? `Those clubs are saved. A confirmation email has gone to ${site.contact.email}. You can sign in after the account is confirmed.`
        : `Those clubs are saved. Sending the confirmation email to ${site.contact.email}…`,
    };
  }
  if (result.reason === "pending") {
    return { status: "pending", message: "That email already has a club sign-up waiting for confirmation." };
  }
  if (result.reason === "duplicate") {
    return { status: "error", message: "That email already has a club account. Sign in instead." };
  }
  if (result.reason === "logo") {
    return { status: "error", message: "The logo could not be saved. Use a PNG, JPG, or WebP under 2 MB, or leave it blank." };
  }
  if (result.reason === "invalid") {
    return { status: "error", message: "Check the email, password, kit colours, and clubs, then try again." };
  }
  return { status: "error", message: "The club account could not be created. Try again in a moment." };
}

export async function signOutClub(_formData?: FormData) {
  await logoutClub();
  redirect("/login");
}
