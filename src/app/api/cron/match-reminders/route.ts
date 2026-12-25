import { timingSafeEqual } from "node:crypto";
import { sendMondayClubReminders } from "@/lib/match-reminders";

function authorised(request: Request) {
  const secret = (process.env.CRON_SECRET ?? "").trim();
  const header = request.headers.get("authorization") ?? "";
  if (!secret || !header.startsWith("Bearer ")) return false;
  const actual = Buffer.from(header.slice("Bearer ".length));
  const expected = Buffer.from(secret);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function GET(request: Request) {
  if (!authorised(request)) {
    return Response.json({ ok: false }, { status: 401 });
  }
  const result = await sendMondayClubReminders();
  if (!result.ok) {
    return Response.json(result, { status: 500 });
  }
  return Response.json(result);
}
