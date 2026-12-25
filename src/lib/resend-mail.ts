import { site } from "@/data/site";

const fallbackOrigin = "https://bristolfutsalleague.uk";

function cleanEnv(value: string | undefined) {
  return (value ?? "").trim().replace(/^['"]+|['"]+$/g, "");
}

export function mailOrigin(origin: string) {
  try {
    const url = new URL(origin);
    if (url.protocol !== "http:" && url.protocol !== "https:") return fallbackOrigin;
    return url.origin;
  } catch {
    return fallbackOrigin;
  }
}

function resendConfig() {
  const key = cleanEnv(process.env.RESEND_API_KEY);
  const from = cleanEnv(process.env.RESEND_FROM);
  if (!key || !from) return null;
  return { key, from };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function leagueEmailHtml(title: string, lines: string[], action?: { href: string; label: string }) {
  const body = lines
    .filter((line) => line.length > 0)
    .map((line) => `<p style="margin:0 0 12px;line-height:1.6;color:#e8e4f4">${escapeHtml(line)}</p>`)
    .join("");
  const button = action
    ? `<p style="margin:24px 0 0"><a href="${escapeHtml(action.href)}" style="display:inline-block;background:#9147f5;color:#ffffff;text-decoration:none;padding:12px 18px;border-radius:999px;font-weight:700">${escapeHtml(action.label)}</a></p>`
    : "";
  return `<div style="background:#12101c;padding:28px;font-family:Arial,sans-serif">
    <p style="margin:0 0 8px;color:#f2c75c;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;font-weight:700">${escapeHtml(site.name)}</p>
    <h1 style="margin:0 0 16px;color:#ffffff;font-size:22px">${escapeHtml(title)}</h1>
    ${body}
    ${button}
    <p style="margin:24px 0 0;color:#9aa6b6;font-size:13px">Questions: ${escapeHtml(site.contact.email)} · ${escapeHtml(site.contact.phone)}</p>
  </div>`;
}

export async function sendLeagueEmail(input: {
  to: string;
  subject: string;
  replyTo?: string;
  text: string;
  html: string;
  idempotencyKey: string;
}) {
  const config = resendConfig();
  if (!config) {
    const missing = !cleanEnv(process.env.RESEND_API_KEY) ? "RESEND_API_KEY" : "RESEND_FROM";
    console.error("League email is not configured", missing);
    return { ok: false as const };
  }

  const to = input.to.trim();
  if (!to.includes("@")) return { ok: false as const };

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": input.idempotencyKey.slice(0, 256),
      },
      body: JSON.stringify({
        from: config.from,
        to: [to],
        subject: input.subject,
        reply_to: input.replyTo,
        text: input.text,
        html: input.html,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 180).replace(/re_[A-Za-z0-9]+/g, "[key]");
      console.error("League email was refused", response.status, detail);
      return { ok: false as const };
    }
    return { ok: true as const };
  } catch (error) {
    console.error("League email could not be sent", error instanceof Error ? error.name : "unknown");
    return { ok: false as const };
  }
}

export async function sendLeagueNotice(input: {
  to: string;
  subject: string;
  replyTo?: string;
  title: string;
  lines: string[];
  action?: { href: string; label: string };
  idempotencyKey: string;
}) {
  const text = [input.title, "", ...input.lines, input.action ? `${input.action.label}: ${input.action.href}` : ""]
    .filter((line, index, all) => line.length > 0 || all[index - 1]?.length)
    .join("\n")
    .trim();
  return sendLeagueEmail({
    to: input.to,
    subject: input.subject,
    replyTo: input.replyTo,
    text,
    html: leagueEmailHtml(input.title, input.lines, input.action),
    idempotencyKey: input.idempotencyKey,
  });
}
