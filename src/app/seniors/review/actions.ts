"use server";

import { redirect } from "next/navigation";
import { decideSenior } from "@/lib/seniors";

export async function decideSeniorAccount(formData: FormData) {
  const token = formData.get("token");
  const decision = formData.get("decision") === "declined" ? "declined" : "approved";
  const result = await decideSenior(typeof token === "string" ? token : "", decision);
  const next = formData.get("next");
  const path = next === "/club" ? "/club" : "/seniors/review";
  const query = new URLSearchParams();
  if (typeof token === "string" && token && path === "/seniors/review") query.set("token", token);
  query.set("seniors", result);
  redirect(`${path}?${query.toString()}`);
}
