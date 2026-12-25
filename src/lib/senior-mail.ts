import { site } from "@/data/site";
import { mailOrigin, sendLeagueNotice } from "@/lib/resend-mail";

export async function sendSeniorApprovalEmail(input: {
  id: string;
  player: string;
  email: string;
  phone: string;
  reviewUrl: string;
  origin: string;
}) {
  const origin = mailOrigin(input.origin);
  const staff = await sendLeagueNotice({
    to: site.contact.email,
    replyTo: input.email,
    subject: `Approve Futsal 360 Seniors: ${input.player}`,
    title: "A Futsal 360 Seniors account is waiting for approval",
    lines: [`Player: ${input.player}`, `Email: ${input.email}`, `Phone: ${input.phone}`],
    action: { href: input.reviewUrl, label: "Review this seniors account" },
    idempotencyKey: `senior-staff-${input.id}`,
  });

  await sendLeagueNotice({
    to: input.email,
    replyTo: site.contact.email,
    subject: "Seniors account received",
    title: "Your seniors account is waiting for approval",
    lines: [
      `${input.player}, Futsal 360 has your sign-up and will approve it before you can sign in.`,
      `If you need to add anything, reply to this email or write to ${site.contact.email}.`,
    ],
    action: { href: `${origin}/login/seniors`, label: "Seniors sign-in" },
    idempotencyKey: `senior-received-${input.id}`,
  });

  return staff;
}

export async function sendSeniorDecisionEmail(input: {
  id: string;
  player: string;
  email: string;
  status: "approved" | "declined";
  origin: string;
}) {
  const origin = mailOrigin(input.origin);
  if (input.status === "approved") {
    return sendLeagueNotice({
      to: input.email,
      replyTo: site.contact.email,
      subject: "Seniors account approved",
      title: "Your seniors account is approved",
      lines: [`${input.player}, you can now sign in to Futsal 360 Seniors.`],
      action: { href: `${origin}/login/seniors`, label: "Sign in" },
      idempotencyKey: `senior-decision-${input.id}-approved`,
    });
  }
  return sendLeagueNotice({
    to: input.email,
    replyTo: site.contact.email,
    subject: "Seniors account not approved",
    title: "Your seniors account was not approved",
    lines: [
      `${input.player}, the account was not approved.`,
      `Email ${site.contact.email} or call ${site.contact.phone} if you need to talk this through.`,
    ],
    idempotencyKey: `senior-decision-${input.id}-declined`,
  });
}
