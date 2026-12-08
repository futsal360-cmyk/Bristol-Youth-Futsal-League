import { site } from "@/data/site";

export async function sendSeniorApprovalEmail(input: {
  player: string;
  email: string;
  phone: string;
  reviewUrl: string;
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

  try {
    const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(site.contact.email)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: `Approve Futsal 360 Seniors: ${input.player}`,
        _template: "box",
        _captcha: "false",
        _replyto: input.email,
        player: input.player,
        email: input.email,
        phone: input.phone,
        message,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error("Seniors approval email was refused", response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Seniors approval email could not be sent", error instanceof Error ? error.name : "unknown");
    return false;
  }
}
