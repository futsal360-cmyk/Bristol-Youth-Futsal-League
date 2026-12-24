import { site } from "@/data/site";

export type LeagueMail = {
  subject: string;
  replyTo: string;
  fields: Record<string, string>;
  message: string;
};

export async function sendLeagueFormEmailFromBrowser(mail: LeagueMail) {
  try {
    const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(site.contact.email)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: mail.subject,
        _template: "box",
        _captcha: "false",
        _replyto: mail.replyTo,
        ...mail.fields,
        message: mail.message,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return false;
    const parsed = (await response.json()) as { success?: unknown };
    return String(parsed.success) === "true";
  } catch {
    return false;
  }
}
