import { site } from "@/data/site";
import { mailOrigin, sendLeagueNotice } from "@/lib/resend-mail";

export async function sendClubApprovalEmail(input: {
  id: string;
  name: string;
  clubs: string[];
  email: string;
  kitColours: string;
  reviewUrl: string;
  origin: string;
}) {
  const origin = mailOrigin(input.origin);
  const staff = await sendLeagueNotice({
    to: site.contact.email,
    replyTo: input.email,
    subject: `Confirm club account: ${input.name}`,
    title: "A club account is waiting for confirmation",
    lines: [
      `Account: ${input.name}`,
      `Clubs: ${input.clubs.join(", ")}`,
      `Email: ${input.email}`,
      `Kit colours: ${input.kitColours}`,
    ],
    action: { href: input.reviewUrl, label: "Review this club account" },
    idempotencyKey: `club-staff-${input.id}`,
  });

  await sendLeagueNotice({
    to: input.email,
    replyTo: site.contact.email,
    subject: "Club account received",
    title: "Your club account is waiting for confirmation",
    lines: [
      `The league has ${input.name} and will confirm the account before you can sign in.`,
      `If you need to add anything, reply to this email or write to ${site.contact.email}.`,
    ],
    action: { href: `${origin}/login/coach`, label: "Club sign-in" },
    idempotencyKey: `club-received-${input.id}`,
  });

  return staff;
}

export async function sendClubDecisionEmail(input: {
  id: string;
  name: string;
  email: string;
  status: "approved" | "declined";
  origin: string;
}) {
  const origin = mailOrigin(input.origin);
  if (input.status === "approved") {
    return sendLeagueNotice({
      to: input.email,
      replyTo: site.contact.email,
      subject: "Club account confirmed",
      title: "Your club account is confirmed",
      lines: [`${input.name} can now sign in and open the club pages for its teams.`],
      action: { href: `${origin}/login/coach`, label: "Sign in" },
      idempotencyKey: `club-decision-${input.id}-approved`,
    });
  }
  return sendLeagueNotice({
    to: input.email,
    replyTo: site.contact.email,
    subject: "Club account not confirmed",
    title: "Your club account was not confirmed",
    lines: [
      `${input.name} was not confirmed.`,
      `Email ${site.contact.email} or call ${site.contact.phone} if you need to talk this through.`,
    ],
    idempotencyKey: `club-decision-${input.id}-declined`,
  });
}
