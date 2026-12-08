"use server";

import { insertRegistration, prepareRegistration, type SignupState } from "@/lib/registrations";

export async function registerPlayer(_previous: SignupState, formData: FormData): Promise<SignupState> {
  if (textFilled(formData.get("website"))) {
    return {
      status: "success",
      message: "The player is registered. The players page shows the first name only.",
      errors: {},
    };
  }

  const prepared = prepareRegistration(formData);
  if (!prepared.ok) return prepared.state;
  return insertRegistration(prepared.registration);
}

function textFilled(value: FormDataEntryValue | null) {
  return typeof value === "string" && value.trim().length > 0;
}
