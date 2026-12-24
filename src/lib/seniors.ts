import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { isSeniorStaff } from "@/data/senior-staff";
import { isSeniorPlayer, seniorSlug, type SeniorPlayerName } from "@/data/seniors";
import { checkStoredPassword, hashClubPassword, readClubSession } from "@/lib/clubs";
import { sendSeniorApprovalEmail } from "@/lib/senior-mail";

const cookieName = "byfl_senior";
const sessionDays = 14;
const bucket = "senior-accounts";
const staffBucket = "senior-staff";

export type SeniorSession = {
  player: SeniorPlayerName | null;
  email: string;
  staff: boolean;
};

export function seniorHome(senior: SeniorSession) {
  if (senior.staff || !senior.player) return "/seniors";
  return `/seniors/${seniorSlug(senior.player)}`;
}

export type PendingSenior = {
  player: SeniorPlayerName;
  email: string;
  phone: string;
  token: string;
  createdAt: string;
};

type SeniorStatus = "pending" | "approved" | "declined";

type StoredStaff = {
  email: string;
  passwordHash: string;
};

type StoredSenior = {
  id: string;
  player: SeniorPlayerName;
  email: string;
  phone: string;
  passwordHash: string;
  createdAt: string;
  status: SeniorStatus;
  token: string;
};

function cleanEnv(value: string | undefined) {
  return (value ?? "").trim().replace(/^['"]+|['"]+$/g, "").replace(/\s+/g, "");
}

function database() {
  const url = cleanEnv(process.env.SUPABASE_URL)
    .replace(/\/+$/, "")
    .replace(/\/rest\/v1$/, "");
  const key = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !key) return null;
  try {
    if (!new URL(url).hostname.endsWith(".supabase.co")) return null;
  } catch {
    return null;
  }
  return { url, key };
}

function serviceHeaders(key: string, extra?: Record<string, string>) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
    "User-Agent": "bristol-youth-futsal-league",
    ...extra,
  };
}

function normalEmail(email: string) {
  return email.trim().toLowerCase();
}

function accountFile(email: string) {
  return `${createHash("sha256").update(normalEmail(email)).digest("hex")}.json`;
}

function sign(payload: string) {
  const secret = database()?.key;
  if (!secret) return null;
  return createHmac("sha256", secret).update(`senior.${payload}`).digest("base64url");
}

function validAccount(value: unknown): value is StoredSenior {
  if (!value || typeof value !== "object") return false;
  const account = value as Partial<StoredSenior>;
  return Boolean(
    account.id &&
      account.player &&
      isSeniorPlayer(account.player) &&
      account.email &&
      account.phone &&
      account.passwordHash?.startsWith("scrypt$") &&
      account.createdAt &&
      (account.status === "pending" || account.status === "approved" || account.status === "declined") &&
      account.token &&
      account.token.length >= 32,
  );
}

function tokensMatch(left: string, right: string) {
  const actual = Buffer.from(left);
  const expected = Buffer.from(right);
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

async function ensureBucket(id = bucket) {
  const supabase = database();
  if (!supabase) return false;
  const response = await fetch(`${supabase.url}/storage/v1/bucket`, {
    method: "POST",
    headers: serviceHeaders(supabase.key, { "Content-Type": "application/json" }),
    body: JSON.stringify({ id, name: id, public: false }),
    cache: "no-store",
  });
  if (response.ok || response.status === 409) return true;
  const text = await response.text();
  return text.includes("already exists") || text.includes("BucketAlreadyExists");
}

function validStaff(value: unknown): value is StoredStaff {
  if (!value || typeof value !== "object") return false;
  const staff = value as Partial<StoredStaff>;
  return Boolean(staff.email && isSeniorStaff(staff.email) && staff.passwordHash?.startsWith("scrypt$"));
}

async function readStored(email: string): Promise<StoredSenior | null> {
  const supabase = database();
  if (!supabase) return null;
  const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${accountFile(email)}`, {
    headers: serviceHeaders(supabase.key),
    cache: "no-store",
  });
  if (!response.ok) return null;
  try {
    const parsed = (await response.json()) as unknown;
    if (!validAccount(parsed) || normalEmail(parsed.email) !== normalEmail(email)) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function writeStored(account: StoredSenior) {
  const supabase = database();
  if (!supabase) return false;
  if (!(await ensureBucket())) return false;
  const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${accountFile(account.email)}`, {
    method: "POST",
    headers: serviceHeaders(supabase.key, {
      "Content-Type": "application/json",
      "x-upsert": "true",
    }),
    body: JSON.stringify(account),
    cache: "no-store",
  });
  return response.ok;
}

async function listStored(): Promise<StoredSenior[] | null> {
  const supabase = database();
  if (!supabase) return null;
  let response: Response;
  try {
    response = await fetch(`${supabase.url}/storage/v1/object/list/${bucket}`, {
      method: "POST",
      headers: serviceHeaders(supabase.key, { "Content-Type": "application/json" }),
      body: JSON.stringify({ prefix: "", limit: 100 }),
      cache: "no-store",
    });
  } catch {
    return null;
  }
  if (response.status === 404) return [];
  if (!response.ok) {
    const text = await response.text();
    if (/not found|does not exist|Bucket/i.test(text)) return [];
    return null;
  }
  const rows = (await response.json()) as Array<{ name?: string }>;
  if (!Array.isArray(rows)) return null;
  const files = rows.map((row) => row.name).filter((name): name is string => Boolean(name?.endsWith(".json")));
  const accounts = await Promise.all(
    files.map(async (name) => {
      const file = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${name}`, {
        headers: serviceHeaders(supabase.key),
        cache: "no-store",
      });
      if (!file.ok) return null;
      try {
        const parsed = (await file.json()) as unknown;
        return validAccount(parsed) ? parsed : null;
      } catch {
        return null;
      }
    }),
  );
  return accounts.filter((account): account is StoredSenior => account !== null);
}

async function readStaff(email: string): Promise<StoredStaff | null> {
  const supabase = database();
  if (!supabase || !isSeniorStaff(email)) return null;
  const response = await fetch(`${supabase.url}/storage/v1/object/${staffBucket}/${accountFile(email)}`, {
    headers: serviceHeaders(supabase.key),
    cache: "no-store",
  });
  if (!response.ok) return null;
  try {
    const parsed = (await response.json()) as unknown;
    if (!validStaff(parsed) || normalEmail(parsed.email) !== normalEmail(email)) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function saveSession(email: string, kind: "senior" | "senior-staff" = "senior") {
  const exp = Date.now() + sessionDays * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ kind, email: normalEmail(email), exp })).toString("base64url");
  const signature = sign(payload);
  if (!signature) return false;
  const jar = await cookies();
  jar.set(cookieName, `${payload}.${signature}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sessionDays * 24 * 60 * 60,
  });
  return true;
}

export async function readSeniorSession(): Promise<SeniorSession | null> {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  if (!expected) return null;
  const actual = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) return null;
  let parsed: { kind?: string; email?: string; exp?: number };
  try {
    parsed = JSON.parse(Buffer.from(payload, "base64url").toString()) as { kind?: string; email?: string; exp?: number };
  } catch {
    return null;
  }
  if (!parsed.email || !parsed.exp || parsed.exp < Date.now()) return null;
  if (parsed.kind === "senior-staff") {
    if (!isSeniorStaff(parsed.email)) return null;
    return { player: null, email: parsed.email, staff: true };
  }
  if (parsed.kind !== "senior") return null;
  const account = await readStored(parsed.email);
  if (!account || account.status !== "approved") return null;
  return { player: account.player, email: account.email, staff: false };
}

export async function readSeniorAccess(): Promise<SeniorSession | null> {
  const senior = await readSeniorSession();
  if (senior) return senior;
  const club = await readClubSession();
  if (!club || !isSeniorStaff(club.email)) return null;
  return { player: null, email: club.email, staff: true };
}

export async function logoutSenior() {
  const jar = await cookies();
  jar.delete(cookieName);
}

export async function registerSenior(input: {
  player: string;
  email: string;
  phone: string;
  password: string;
  origin: string;
}) {
  const email = normalEmail(input.email);
  const phone = input.phone.trim();
  if (!isSeniorPlayer(input.player)) return { ok: false as const, reason: "invalid" as const };
  if (isSeniorStaff(email)) return { ok: false as const, reason: "duplicate" as const };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    return { ok: false as const, reason: "invalid" as const };
  }
  const phoneDigits = phone.replace(/[^\d+]/g, "");
  if (!/^\+?\d{10,15}$/.test(phoneDigits)) return { ok: false as const, reason: "invalid" as const };
  if (input.password.length < 8 || input.password.length > 72) {
    return { ok: false as const, reason: "invalid" as const };
  }

  const existing = await listStored();
  if (!existing) return { ok: false as const, reason: "offline" as const };
  const sameEmail = existing.find((account) => normalEmail(account.email) === email);
  if (sameEmail && sameEmail.status !== "declined") {
    return { ok: false as const, reason: sameEmail.status === "pending" ? "pending" as const : "duplicate" as const };
  }
  const samePlayer = existing.find((account) => account.player === input.player && account.status !== "declined");
  if (samePlayer) {
    return { ok: false as const, reason: samePlayer.status === "pending" ? "player-pending" as const : "player" as const };
  }

  const account: StoredSenior = {
    id: crypto.randomUUID(),
    player: input.player,
    email,
    phone: phoneDigits,
    passwordHash: await hashClubPassword(input.password),
    createdAt: new Date().toISOString(),
    status: "pending",
    token: randomBytes(32).toString("base64url"),
  };
  if (!(await writeStored(account))) return { ok: false as const, reason: "offline" as const };

  const reviewUrl = `${input.origin}/seniors/review?token=${encodeURIComponent(account.token)}`;
  const emailed = await sendSeniorApprovalEmail({
    player: account.player,
    email: account.email,
    phone: account.phone,
    reviewUrl,
    origin: input.origin,
  });
  return {
    ok: true as const,
    emailed: emailed.ok,
    mail: {
      subject: `Approve Futsal 360 Seniors: ${account.player}`,
      replyTo: account.email,
      fields: {
        player: account.player,
        email: account.email,
        phone: account.phone,
      },
      message: [
        "A Futsal 360 Seniors account is waiting for approval.",
        "",
        `Player: ${account.player}`,
        `Email: ${account.email}`,
        `Phone: ${account.phone}`,
        "",
        "Open this page to approve or decline it:",
        reviewUrl,
      ].join("\n"),
    },
  };
}

export async function loginSenior(email: string, password: string) {
  const normalised = normalEmail(email);
  if (!normalised || !password) return { ok: false as const, reason: "invalid" as const };
  if (isSeniorStaff(normalised)) {
    const staff = await readStaff(normalised);
    const staffMatches = staff
      ? await checkStoredPassword(password, staff.passwordHash)
      : await checkStoredPassword(password, `scrypt$${"0".repeat(32)}$${"0".repeat(64)}`);
    if (staff && staffMatches) {
      if (!(await saveSession(staff.email, "senior-staff"))) return { ok: false as const, reason: "offline" as const };
      return { ok: true as const, home: "/seniors" };
    }
  }
  const account = await readStored(normalised);
  const matches = account
    ? await checkStoredPassword(password, account.passwordHash)
    : await checkStoredPassword(password, `scrypt$${"0".repeat(32)}$${"0".repeat(64)}`);
  if (!account || !matches) return { ok: false as const, reason: "invalid" as const };
  if (account.status === "pending") return { ok: false as const, reason: "pending" as const };
  if (account.status === "declined") return { ok: false as const, reason: "declined" as const };
  if (!(await saveSession(account.email))) return { ok: false as const, reason: "offline" as const };
  return { ok: true as const, home: `/seniors/${seniorSlug(account.player)}` };
}

export async function listPendingSeniors(): Promise<PendingSenior[] | null> {
  const accounts = await listStored();
  if (!accounts) return null;
  return accounts
    .filter((account) => account.status === "pending")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((account) => ({
      player: account.player,
      email: account.email,
      phone: account.phone,
      token: account.token,
      createdAt: account.createdAt,
    }));
}

export async function seniorByToken(token: string): Promise<PendingSenior & { status: SeniorStatus } | null> {
  if (!token || token.length < 32) return null;
  const accounts = await listStored();
  if (!accounts) return null;
  const account = accounts.find((item) => tokensMatch(item.token, token));
  if (!account) return null;
  return {
    player: account.player,
    email: account.email,
    phone: account.phone,
    token: account.token,
    createdAt: account.createdAt,
    status: account.status,
  };
}

export async function decideSenior(token: string, status: "approved" | "declined") {
  const accounts = await listStored();
  if (!accounts) return "offline" as const;
  const account = accounts.find((item) => tokensMatch(item.token, token));
  if (!account) return "missing" as const;
  if (account.status === status) return status;
  if (account.status !== "pending") return account.status;
  const saved = await writeStored({ ...account, status });
  if (!saved) return "offline" as const;
  return status;
}
