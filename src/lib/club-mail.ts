import { site } from "@/data/site";

export async function sendClubApprovalEmail(input: {
  name: string;
  clubs: string[];
  email: string;
  kitColours: string;
  reviewUrl: string;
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

  try {
    const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(site.contact.email)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: `Confirm club account: ${input.name}`,
        _template: "box",
        _captcha: "false",
        _replyto: input.email,
        account: input.name,
        clubs: input.clubs.join(", "),
        email: input.email,
        message,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error("Club confirmation email was refused", response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Club confirmation email could not be sent", error instanceof Error ? error.name : "unknown");
    return false;
  }
}
