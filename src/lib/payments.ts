import { createHmac, timingSafeEqual } from "node:crypto";
import { site } from "@/data/site";
import { recordMatchFee, teamPaysMatchFee } from "@/lib/match-fees";
import { sendMatchFeeReceipt, sendMembershipReceipt } from "@/lib/payment-mail";
import {
  insertRegistration,
  prepareRegistration,
  type PreparedRegistration,
} from "@/lib/registrations";

const metadataFields = [
  "parent_name",
  "parent_email",
  "parent_phone",
  "child_full_name",
  "child_first_name",
  "team",
  "division",
  "position",
  "shirt_number",
] as const;

function cleanEnv(value: string | undefined) {
  return (value ?? "").trim().replace(/^['"]+|['"]+$/g, "").replace(/\s+/g, "");
}

function stripeConfig() {
  const secretKey = cleanEnv(process.env.STRIPE_SECRET_KEY);
  const webhookSecret = cleanEnv(process.env.STRIPE_WEBHOOK_SECRET);
  if (!secretKey.startsWith("sk_")) return null;
  return { secretKey, webhookSecret };
}

export function paymentConfigured() {
  return stripeConfig() !== null;
}

export async function startMembershipPayment(registration: PreparedRegistration, origin: string) {
  const stripe = stripeConfig();
  if (!stripe) {
    return {
      ok: false as const,
      state: {
        status: "error" as const,
        message: "Card payment is not available yet, so this player has not been registered.",
        errors: {},
      },
    };
  }

  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("allowed_payment_method_types[0]", "card");
  body.set("customer_email", registration.parent_email);
  body.set("success_url", `${origin}/membership/confirmed?session_id={CHECKOUT_SESSION_ID}`);
  body.set("cancel_url", `${origin}/membership?payment=cancelled`);
  body.set("line_items[0][quantity]", "1");
  body.set("line_items[0][price_data][currency]", "gbp");
  body.set("line_items[0][price_data][unit_amount]", String(site.membershipPricePence));
  body.set(
    "line_items[0][price_data][product_data][name]",
    `${site.name} player membership`,
  );
  for (const [key, value] of Object.entries(registration)) {
    body.set(`metadata[${key}]`, String(value));
  }

  let response: Response;
  try {
    response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripe.secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": crypto.randomUUID(),
      },
      body,
      cache: "no-store",
    });
  } catch (error) {
    console.error("Stripe checkout could not be opened", error instanceof Error ? error.name : "unknown");
    return {
      ok: false as const,
      state: {
        status: "error" as const,
        message: "The payment page could not be reached. The player has not been registered.",
        errors: {},
      },
    };
  }

  const payload = (await response.json()) as { url?: string; error?: { message?: string; code?: string; type?: string } };
  const stripeReason = [payload.error?.code, payload.error?.type, payload.error?.message]
    .filter(Boolean)
    .join(" ")
    .replace(/[sr]k_(?:live|test)_[A-Za-z0-9]+/g, "[key]")
    .replace(/\s+/g, " ")
    .slice(0, 180);
  if (!response.ok || !payload.url?.startsWith("https://checkout.stripe.com/")) {
    console.error("Stripe checkout was refused", response.status, stripeReason);
    return {
      ok: false as const,
      state: {
        status: "error" as const,
        message: stripeReason
          ? `The payment page could not be opened (${response.status}: ${stripeReason}). The player has not been registered.`
          : "The payment page could not be opened. The player has not been registered.",
        errors: {},
      },
    };
  }

  return { ok: true as const, url: payload.url };
}

export async function startMatchFeePayment(input: { team: string; date: string; email: string; origin: string }) {
  if (!teamPaysMatchFee(input.team)) return { ok: false as const, reason: "invalid" as const };
  const stripe = stripeConfig();
  if (!stripe) return { ok: false as const, reason: "unavailable" as const };
  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("allowed_payment_method_types[0]", "card");
  body.set("customer_email", input.email);
  body.set("success_url", `${input.origin}/club?session_id={CHECKOUT_SESSION_ID}`);
  body.set("cancel_url", `${input.origin}/club?fee=cancelled`);
  body.set("line_items[0][quantity]", "1");
  body.set("line_items[0][price_data][currency]", "gbp");
  body.set("line_items[0][price_data][unit_amount]", String(site.matchFeePence));
  body.set(
    "line_items[0][price_data][product_data][name]",
    `${input.team} match fee, ${input.date}`,
  );
  body.set("line_items[0][price_data][product_data][description]", "One payment covers every game this team plays on this date.");
  body.set("metadata[purpose]", "match_fee");
  body.set("metadata[team]", input.team);
  body.set("metadata[date]", input.date);
  let response: Response;
  try {
    response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripe.secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": crypto.randomUUID(),
      },
      body,
      cache: "no-store",
    });
  } catch {
    return { ok: false as const, reason: "offline" as const };
  }
  const payload = (await response.json()) as { url?: string };
  if (!response.ok || !payload.url?.startsWith("https://checkout.stripe.com/")) {
    return { ok: false as const, reason: "offline" as const };
  }
  return { ok: true as const, url: payload.url };
}

type CheckoutSession = {
  id?: string;
  mode?: string;
  payment_status?: string;
  amount_total?: number;
  currency?: string;
  customer_email?: string | null;
  customer_details?: { email?: string | null } | null;
  metadata?: Record<string, string> | null;
};

function checkoutEmail(session: CheckoutSession) {
  return session.customer_email?.trim() || session.customer_details?.email?.trim() || "";
}

export async function completeMembershipPayment(sessionId: string) {
  const stripe = stripeConfig();
  if (!stripe || !sessionId.startsWith("cs_")) return { status: "invalid" as const };

  let response: Response;
  try {
    response = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
      headers: { Authorization: `Bearer ${stripe.secretKey}` },
      cache: "no-store",
    });
  } catch {
    return { status: "error" as const };
  }

  if (!response.ok) return { status: "invalid" as const };
  const session = (await response.json()) as CheckoutSession;
  if (
    session.mode !== "payment" ||
    session.payment_status !== "paid" ||
    session.amount_total !== site.membershipPricePence ||
    session.currency !== "gbp"
  ) {
    return { status: "unpaid" as const };
  }

  const metadata = session.metadata ?? {};
  if (!metadataFields.every((field) => metadata[field])) return { status: "invalid" as const };

  const formData = new FormData();
  formData.set("parentName", metadata.parent_name);
  formData.set("email", metadata.parent_email);
  formData.set("phone", metadata.parent_phone);
  formData.set("childName", metadata.child_full_name);
  formData.set("team", metadata.team);
  formData.set("position", metadata.position);
  formData.set("number", metadata.shirt_number);
  formData.set("consent", "yes");

  const prepared = prepareRegistration(formData);
  if (!prepared.ok) return { status: "invalid" as const };
  if (
    prepared.registration.child_first_name !== metadata.child_first_name ||
    prepared.registration.division !== metadata.division
  ) {
    return { status: "invalid" as const };
  }

  const saved = await insertRegistration(prepared.registration);
  const email = prepared.registration.parent_email;
  if (saved.status === "success" || saved.errors.childName) {
    await sendMembershipReceipt({
      sessionId,
      parentEmail: email,
      firstName: prepared.registration.child_first_name,
      team: prepared.registration.team,
    });
  }
  if (saved.status === "success") {
    return { status: "registered" as const, firstName: prepared.registration.child_first_name, email };
  }
  if (saved.errors.childName) {
    return { status: "already" as const, firstName: prepared.registration.child_first_name, email };
  }
  if (saved.errors.number) {
    return { status: "number" as const, firstName: prepared.registration.child_first_name, email };
  }
  return { status: "error" as const };
}

export async function completeMatchFeePayment(sessionId: string) {
  const stripe = stripeConfig();
  if (!stripe || !sessionId.startsWith("cs_")) return { status: "invalid" as const };
  let response: Response;
  try {
    response = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
      headers: { Authorization: `Bearer ${stripe.secretKey}` },
      cache: "no-store",
    });
  } catch {
    return { status: "error" as const };
  }
  if (!response.ok) return { status: "invalid" as const };
  const session = (await response.json()) as CheckoutSession;
  if (session.metadata?.purpose !== "match_fee") return { status: "invalid" as const };
  if (
    session.mode !== "payment" ||
    session.payment_status !== "paid" ||
    session.amount_total !== site.matchFeePence ||
    session.currency !== "gbp"
  ) {
    return { status: "unpaid" as const };
  }
  const team = session.metadata.team?.trim() ?? "";
  const date = session.metadata.date?.trim() ?? "";
  if (!team || !date || !session.id) return { status: "invalid" as const };
  const saved = await recordMatchFee({
    team,
    date,
    sessionId: session.id,
    paidAt: new Date().toISOString(),
  });
  if (!saved) return { status: "error" as const };
  const email = checkoutEmail(session);
  if (email) {
    await sendMatchFeeReceipt({ sessionId: session.id, email, team, date });
  } else {
    console.error("Match fee receipt skipped", "checkout email missing");
  }
  return { status: "paid" as const, team, date };
}

export function verifyStripeWebhook(payload: string, signatureHeader: string | null) {
  const stripe = stripeConfig();
  if (!stripe?.webhookSecret || !signatureHeader) return false;

  const parts = signatureHeader.split(",").map((part) => {
    const index = part.indexOf("=");
    return [part.slice(0, index), part.slice(index + 1)] as const;
  });
  const timestamp = parts.find(([key]) => key === "t")?.[1];
  const signatures = parts.filter(([key]) => key === "v1").map(([, value]) => value);
  if (!timestamp || signatures.length === 0) return false;

  const ageSeconds = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(ageSeconds) || ageSeconds > 300) return false;

  const expected = createHmac("sha256", stripe.webhookSecret).update(`${timestamp}.${payload}`).digest("hex");
  const expectedBuffer = Buffer.from(expected);
  return signatures.some((signature) => {
    const actual = Buffer.from(signature);
    return actual.length === expectedBuffer.length && timingSafeEqual(actual, expectedBuffer);
  });
}
