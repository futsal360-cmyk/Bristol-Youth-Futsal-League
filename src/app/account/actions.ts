"use server";

import { revalidatePath } from "next/cache";
import { readParentSession, updateParentProfile } from "@/lib/parents";
import { readPlayerFields, updateOwnedRegistration } from "@/lib/registrations";

export type ProfileEditState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: Partial<Record<"parentName" | "phone" | "childName" | "team" | "position" | "number", string>>;
};

function refreshProfiles() {
  revalidatePath("/", "layout");
}

export async function savePlayerProfile(_previous: ProfileEditState, formData: FormData): Promise<ProfileEditState> {
  const id = formData.get("playerId");
  const prepared = readPlayerFields(formData);
  if (!prepared.ok) return { status: "error", message: prepared.message, errors: prepared.errors };
  const parent = await readParentSession();
  if (!parent) {
    return { status: "error", message: "Sign in again to edit this player.", errors: {} };
  }
  if (typeof id !== "string") {
    return { status: "error", message: "That player could not be found on this account.", errors: {} };
  }
  const saved = await updateOwnedRegistration(parent.email, id, prepared.player);
  if (saved.status !== "success") return { status: "error", message: saved.message, errors: saved.errors };
  refreshProfiles();
  return { status: "success", message: saved.message, errors: {} };
}

function fieldText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

export async function saveParentProfile(_previous: ProfileEditState, formData: FormData): Promise<ProfileEditState> {
  const name = fieldText(formData, "parentName");
  const phone = fieldText(formData, "phone").replace(/[^\d+]/g, "");
  const errors: ProfileEditState["errors"] = {};
  if (name.length < 2 || name.length > 80) errors.parentName = "Enter the parent or guardian’s name.";
  if (!/^\+?\d{10,15}$/.test(phone)) {
    errors.phone = "Enter a phone number, including the dialling code if it is not a UK number.";
  }
  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Check the highlighted fields and try again.", errors };
  }
  const parent = await readParentSession();
  if (!parent) {
    return { status: "error", message: "Sign in again to edit your details.", errors: {} };
  }
  const saved = await updateParentProfile(parent.email, { name, phone });
  if (!saved.ok && saved.reason === "name") {
    return {
      status: "error",
      message: "Check the highlighted fields and try again.",
      errors: { parentName: "Enter the parent or guardian’s name." },
    };
  }
  if (!saved.ok && saved.reason === "phone") {
    return {
      status: "error",
      message: "Check the highlighted fields and try again.",
      errors: { phone: "Enter a phone number, including the dialling code if it is not a UK number." },
    };
  }
  if (!saved.ok && saved.reason === "players") {
    refreshProfiles();
    return {
      status: "error",
      message: "Your name and phone are saved on this login. The player records could not be updated. Try again.",
      errors: {},
    };
  }
  if (!saved.ok) {
    return { status: "error", message: "Your details could not be saved. Try again in a moment.", errors: {} };
  }
  refreshProfiles();
  return { status: "success", message: "Your name and phone are updated.", errors: {} };
}
