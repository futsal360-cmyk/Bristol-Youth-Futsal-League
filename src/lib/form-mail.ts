import { site } from "@/data/site";

const fallbackOrigin = "https://bristolfutsalleague.uk";

function mailOrigin(origin: string) {
  try {
    const url = new URL(origin);
    if (url.protocol !== "http:" && url.protocol !== "https:") return fallbackOrigin;
    return url.origin;
  } catch {
    return fallbackOrigin;
  }
}

export async function sendLeagueFormEmail(input: {
  origin: string;
  subject: string;
  replyTo: string;
  fields: Record<string, string>;
  message: string;
}) {
  const origin = mailOrigin(input.origin);
  try {
    const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(site.contact.email)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: origin,
        Referer: `${origin}/`,
      },
      body: JSON.stringify({
        _subject: input.subject,
        _template: "box",
        _captcha: "false",
        _replyto: input.replyTo,
        ...input.fields,
        message: input.message,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const text = await response.text();
    if (!response.ok) {
      console.error("League confirmation email was refused", response.status);
      return false;
    }
    try {
      const parsed = JSON.parse(text) as { success?: unknown };
      if (String(parsed.success) !== "true") {
        console.error("League confirmation email was refused", "formsubmit");
        return false;
      }
    } catch {
      console.error("League confirmation email was refused", "unreadable");
      return false;
    }
    return true;
  } catch (error) {
    console.error("League confirmation email could not be sent", error instanceof Error ? error.name : "unknown");
    return false;
  }
}
