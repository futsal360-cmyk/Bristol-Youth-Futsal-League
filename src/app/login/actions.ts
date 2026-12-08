"use server";

import { redirect } from "next/navigation";
import { loginClub, logoutClub, registerClub } from "@/lib/clubs";

export type ClubLoginState = {
  status: "idle" | "error";
  message: string;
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
  const teams = formData.getAll("teams").filter((value): value is string => typeof value === "string");
  if (teams.length === 0) {
    return { status: "error", message: "Choose at least one team." };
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
  const name = formData.get("name");
  const email = formData.get("email");
  const result = await registerClub({
    name: typeof name === "string" ? name : "",
    email: typeof email === "string" ? email : "",
    password,
    teams,
    kitColours,
    logo: logoFile,
  });
  if (result.ok) redirect("/club");
  if (result.reason === "duplicate") {
    return { status: "error", message: "That email already has a club account. Sign in instead." };
  }
  if (result.reason === "missing") {
    return {
      status: "error",
      message: "Club sign-up needs one more database update before kit colours and logos can be saved.",
    };
  }
  if (result.reason === "logo") {
    return { status: "error", message: "The logo could not be saved. Use a PNG, JPG, or WebP under 2 MB, or leave it blank." };
  }
  if (result.reason === "invalid") {
    return { status: "error", message: "Check the club name, email, password, kit colours, and teams, then try again." };
  }
  return { status: "error", message: "The club account could not be created. Try again in a moment." };
}

export async function signOutClub(_formData?: FormData) {
  await logoutClub();
  redirect("/login");
}
