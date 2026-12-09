"use server";

import { redirect } from "next/navigation";
import { decideClubSignup } from "@/lib/club-signups";

export async function decideClubAccount(formData: FormData) {
  const token = formData.get("token");
  const decision = formData.get("decision") === "declined" ? "declined" : "approved";
  const result = await decideClubSignup(typeof token === "string" ? token : "", decision);
  const next = formData.get("next");
  const path = next === "/club" ? "/club" : "/club/review";
  const query = new URLSearchParams();
  if (typeof token === "string" && token && path === "/club/review") query.set("token", token);
  query.set("club", result);
  redirect(`${path}?${query.toString()}`);
}
