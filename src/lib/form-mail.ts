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
      console.error("League confirmation email was refused", response.status, text.slice(0, 180));
      return { ok: false as const, detail: `status ${response.status}: ${text.replace(/\s+/g, " ").slice(0, 120)}` };
    }
    try {
      const parsed = JSON.parse(text) as { success?: unknown; message?: unknown };
      if (String(parsed.success) !== "true") {
        const detail = typeof parsed.message === "string" ? parsed.message.slice(0, 180) : "formsubmit";
        console.error("League confirmation email was refused", detail);
        return { ok: false as const, detail };
      }
    } catch {
      console.error("League confirmation email was refused", "unreadable", text.slice(0, 180));
      return { ok: false as const, detail: "unreadable reply" };
    }
    return { ok: true as const, detail: "" };
  } catch (error) {
    const detail = error instanceof Error ? error.name : "unknown";
    console.error("League confirmation email could not be sent", detail);
    return { ok: false as const, detail };
  }
}
