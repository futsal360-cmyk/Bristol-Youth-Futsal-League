import { sendLeagueFormEmail } from "@/lib/form-mail";

export async function sendClubApprovalEmail(input: {
  name: string;
  clubs: string[];
  email: string;
  kitColours: string;
  reviewUrl: string;
  origin: string;
}) {
  const message = [
    "A club account is waiting for confirmation.",
    "",
    `Account: ${input.name}`,
    `Clubs: ${input.clubs.join(", ")}`,
    `Email: ${input.email}`,
    `Kit colours: ${input.kitColours}`,
    "",
    "Open this page to confirm or decline it:",
    input.reviewUrl,
  ].join("\n");

  const sent = await sendLeagueFormEmail({
    origin: input.origin,
    subject: `Confirm club account: ${input.name}`,
    replyTo: input.email,
    fields: {
      account: input.name,
      clubs: input.clubs.join(", "),
      email: input.email,
    },
    message,
  });
  return sent;
}
