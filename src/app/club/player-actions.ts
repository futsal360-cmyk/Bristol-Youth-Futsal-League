"use server";

import { revalidatePath } from "next/cache";
import type { ProfileEditState } from "@/app/account/actions";
import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { syncParentContact } from "@/lib/parents";
import { readPlayerFields, updateRegistrationById } from "@/lib/registrations";

function fieldText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

export async function saveAdminPlayer(_previous: ProfileEditState, formData: FormData): Promise<ProfileEditState> {
  const prepared = readPlayerFields(formData);
  const name = fieldText(formData, "parentName");
  const phone = fieldText(formData, "phone").replace(/[^\d+]/g, "");
  const errors: ProfileEditState["errors"] = prepared.ok ? {} : prepared.errors;
  if (name.length < 2 || name.length > 80) errors.parentName = "Enter the parent or guardian’s name.";
  if (!/^\+?\d{10,15}$/.test(phone)) {
    errors.phone = "Enter a phone number, including the dialling code if it is not a UK number.";
  }
  if (!prepared.ok || Object.keys(errors).length > 0) {
    return { status: "error", message: "Check the highlighted fields and try again.", errors };
  }

  const club = await readClubSession();
  if (!isLeagueAdmin(club)) {
    return { status: "error", message: "Sign in as the league admin to edit players.", errors: {} };
  }

  const id = formData.get("playerId");
  if (typeof id !== "string") {
    return { status: "error", message: "That player could not be found.", errors: {} };
  }

  const saved = await updateRegistrationById(id, prepared.player);
  if (!saved.ok) return { status: "error", message: saved.state.message, errors: saved.state.errors };

  const contact = await syncParentContact(saved.email, { name, phone });
  revalidatePath("/", "layout");
  if (!contact.ok && contact.reason === "players") {
    return {
      status: "error",
      message: `${prepared.player.child_first_name} is updated. The parent’s name and phone could not be saved. Try again.`,
      errors: {},
    };
  }
  if (!contact.ok && contact.reason === "account") {
    return {
      status: "error",
      message: `${prepared.player.child_first_name} is updated, and the contact details on the registration are saved. The parent login could not be updated. Try again.`,
      errors: {},
    };
  }
  if (!contact.ok) {
    return { status: "error", message: "Check the highlighted fields and try again.", errors: {} };
  }
  return { status: "success", message: `${prepared.player.child_first_name}’s profile is updated.`, errors: {} };
}
