import { completeMatchFeePayment, completeMembershipPayment, verifyStripeWebhook } from "@/lib/payments";

export async function POST(request: Request) {
  const payload = await request.text();
  if (!verifyStripeWebhook(payload, request.headers.get("stripe-signature"))) {
    return Response.json({ received: false }, { status: 400 });
  }

  let event: { type?: string; data?: { object?: { id?: string; metadata?: { purpose?: string } } } };
  try {
    event = JSON.parse(payload) as { type?: string; data?: { object?: { id?: string; metadata?: { purpose?: string } } } };
  } catch {
    return Response.json({ received: false }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return Response.json({ received: true });
  }

  const sessionId = event.data?.object?.id ?? "";
  const result =
    event.data?.object?.metadata?.purpose === "match_fee"
      ? await completeMatchFeePayment(sessionId)
      : await completeMembershipPayment(sessionId);
  if (result.status === "error") {
    return Response.json({ received: false }, { status: 500 });
  }
  if (result.status === "invalid" || result.status === "unpaid") {
    console.error("Paid checkout could not be recorded", result.status);
  }
  return Response.json({ received: true });
}
