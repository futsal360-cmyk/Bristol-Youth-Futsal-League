"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { startMembershipPayment } from "@/lib/payments";
import { prepareRegistration, type SignupState } from "@/lib/registrations";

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

  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  if (!host) {
    return {
      status: "error",
      message: "The payment page could not be opened. The player has not been registered.",
      errors: {},
    };
  }

  const started = await startMembershipPayment(prepared.registration, `${proto}://${host}`);
  if (!started.ok) return started.state;
  redirect(started.url);
}

function textFilled(value: FormDataEntryValue | null) {
  return typeof value === "string" && value.trim().length > 0;
}
