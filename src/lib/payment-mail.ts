import { site } from "@/data/site";
import { sendLeagueNotice } from "@/lib/resend-mail";

export async function sendMembershipReceipt(input: {
  sessionId: string;
  parentEmail: string;
  firstName: string;
  team: string;
}) {
  const parent = await sendLeagueNotice({
    to: input.parentEmail,
    replyTo: site.contact.email,
    subject: `${input.firstName} is registered`,
    title: "Membership payment received",
    lines: [
      `${input.firstName} is registered for ${input.team}.`,
      `The ${site.membershipPrice} payment was received. The public players page shows the first name only.`,
      "You can sign in to the parent account with this email address.",
    ],
    action: { href: "https://bristolfutsalleague.uk/account", label: "Parent account" },
    idempotencyKey: `membership-parent-${input.sessionId}`,
  });

  await sendLeagueNotice({
    to: site.contact.email,
    replyTo: input.parentEmail,
    subject: `New registration: ${input.firstName}, ${input.team}`,
    title: "A player registration was paid",
    lines: [`Player: ${input.firstName}`, `Team: ${input.team}`, `Parent email: ${input.parentEmail}`],
    idempotencyKey: `membership-staff-${input.sessionId}`,
  });

  return parent;
}

export async function sendMatchFeeReceipt(input: {
  sessionId: string;
  email: string;
  team: string;
  date: string;
}) {
  const club = await sendLeagueNotice({
    to: input.email,
    replyTo: site.contact.email,
    subject: `Match fee paid: ${input.team}, ${input.date}`,
    title: "Match fee received",
    lines: [
      `${input.team} is paid for ${input.date}.`,
      `The ${site.matchFee} payment covers every game that team plays on that date.`,
    ],
    action: { href: "https://bristolfutsalleague.uk/club", label: "Club pages" },
    idempotencyKey: `match-fee-club-${input.sessionId}`,
  });

  await sendLeagueNotice({
    to: site.contact.email,
    replyTo: input.email,
    subject: `Match fee paid: ${input.team}, ${input.date}`,
    title: "A match fee was paid",
    lines: [`Team: ${input.team}`, `Date: ${input.date}`, `Club email: ${input.email}`],
    idempotencyKey: `match-fee-staff-${input.sessionId}`,
  });

  return club;
}
