import { sendLeagueFormEmail } from "@/lib/form-mail";

export async function sendSeniorApprovalEmail(input: {
  player: string;
  email: string;
  phone: string;
  reviewUrl: string;
  origin: string;
}) {
  const message = [
    "A Futsal 360 Seniors account is waiting for approval.",
    "",
    `Player: ${input.player}`,
    `Email: ${input.email}`,
    `Phone: ${input.phone}`,
    "",
    "Open this page to approve or decline it:",
    input.reviewUrl,
  ].join("\n");

  return sendLeagueFormEmail({
    origin: input.origin,
    subject: `Approve Futsal 360 Seniors: ${input.player}`,
    replyTo: input.email,
    fields: {
      player: input.player,
      email: input.email,
      phone: input.phone,
    },
    message,
  });
}
