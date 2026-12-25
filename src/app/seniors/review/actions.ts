"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { decideSenior } from "@/lib/seniors";

async function requestOrigin() {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "https";
  return host ? `${proto}://${host}` : "https://bristolfutsalleague.uk";
}

export async function decideSeniorAccount(formData: FormData) {
  const token = formData.get("token");
  const decision = formData.get("decision") === "declined" ? "declined" : "approved";
  const result = await decideSenior(typeof token === "string" ? token : "", decision, await requestOrigin());
  const next = formData.get("next");
  const path = next === "/club" ? "/club" : "/seniors/review";
  const query = new URLSearchParams();
  if (typeof token === "string" && token && path === "/seniors/review") query.set("token", token);
  query.set("seniors", result);
  redirect(`${path}?${query.toString()}`);
}
