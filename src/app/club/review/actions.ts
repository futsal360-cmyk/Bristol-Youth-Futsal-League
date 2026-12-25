"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { decideClubSignup } from "@/lib/club-signups";

async function requestOrigin() {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "https";
  return host ? `${proto}://${host}` : "https://bristolfutsalleague.uk";
}

export async function decideClubAccount(formData: FormData) {
  const token = formData.get("token");
  const decision = formData.get("decision") === "declined" ? "declined" : "approved";
  const result = await decideClubSignup(typeof token === "string" ? token : "", decision, await requestOrigin());
  const next = formData.get("next");
  const path = next === "/club" ? "/club" : "/club/review";
  const query = new URLSearchParams();
  if (typeof token === "string" && token && path === "/club/review") query.set("token", token);
  query.set("club", result);
  redirect(`${path}?${query.toString()}`);
}
