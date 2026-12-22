import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { checkStoredPassword, hashClubPassword, readClubSession } from "@/lib/clubs";
import { updateOwnedParentContact } from "@/lib/registrations";

const cookieName = "byfl_parent";
const sessionDays = 14;
const bucket = "parent-accounts";

export type ParentAccount = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

export type ParentPlayer = {
  id: string;
  fullName: string;
  firstName: string;
  team: string;
  division: string;
  position: string;
  number: number;
};

type StoredParent = ParentAccount & {
  passwordHash: string;
  createdAt: string;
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

function canonicalPhone(phone: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("44")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

export function phonesMatch(left: string, right: string) {
  const a = canonicalPhone(left);
  const b = canonicalPhone(right);
  return a.length >= 9 && a === b;
}

function accountFile(email: string) {
  return `${createHash("sha256").update(normalEmail(email)).digest("hex")}.json`;
}

function sign(payload: string) {
  const secret = database()?.key;
  if (!secret) return null;
  return createHmac("sha256", secret).update(`parent.${payload}`).digest("base64url");
}

function validAccount(value: unknown): value is StoredParent {
  if (!value || typeof value !== "object") return false;
  const account = value as Partial<StoredParent>;
  return Boolean(
    account.id &&
      account.name &&
      account.email &&
      account.phone &&
      account.passwordHash?.startsWith("scrypt$") &&
      account.createdAt,
  );
}

async function ensureBucket() {
  const supabase = database();
  if (!supabase) return false;
  const response = await fetch(`${supabase.url}/storage/v1/bucket`, {
    method: "POST",
    headers: serviceHeaders(supabase.key, { "Content-Type": "application/json" }),
    body: JSON.stringify({ id: bucket, name: bucket, public: false }),
    cache: "no-store",
  });
  if (response.ok || response.status === 409) return true;
  const text = await response.text();
  return text.includes("already exists") || text.includes("BucketAlreadyExists");
}

async function readStored(email: string): Promise<StoredParent | null> {
  const supabase = database();
  if (!supabase) return null;
  const response = await fetch(
    `${supabase.url}/storage/v1/object/${bucket}/${accountFile(email)}`,
    { headers: serviceHeaders(supabase.key), cache: "no-store" },
  );
  if (!response.ok) return null;
  try {
    const parsed = (await response.json()) as unknown;
    if (!validAccount(parsed)) return null;
    if (normalEmail(parsed.email) !== normalEmail(email)) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function writeStored(account: StoredParent) {
  const supabase = database();
  if (!supabase) return false;
  const ready = await ensureBucket();
  if (!ready) return false;
  const response = await fetch(
    `${supabase.url}/storage/v1/object/${bucket}/${accountFile(account.email)}`,
    {
      method: "POST",
      headers: serviceHeaders(supabase.key, {
        "Content-Type": "application/json",
        "x-upsert": "true",
      }),
      body: JSON.stringify(account),
      cache: "no-store",
    },
  );
  return response.ok;
}

function publicAccount(account: StoredParent): ParentAccount {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    phone: account.phone,
  };
}

async function saveSession(email: string) {
  const exp = Date.now() + sessionDays * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ kind: "parent", email: normalEmail(email), exp })).toString("base64url");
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

export async function readParentSession(): Promise<ParentAccount | null> {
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
  if (parsed.kind !== "parent" || !parsed.email || !parsed.exp || parsed.exp < Date.now()) return null;
  const account = await readStored(parsed.email);
  return account ? publicAccount(account) : null;
}

export const viewerAccess = cache(async function viewerAccess() {
  const [parent, club] = await Promise.all([readParentSession(), readClubSession()]);
  const links: { href: string; label: string; shortLabel: string }[] = [];
  if (club) links.push({ href: "/club", label: "My club", shortLabel: "My club" });
  if (parent) links.push({ href: "/account", label: "My player profile", shortLabel: "My profile" });
  return { showPlayers: links.length > 0, links };
});

export const memberSignedIn = cache(async function memberSignedIn() {
  return (await viewerAccess()).showPlayers;
});

export async function openParentSession(email: string) {
  const account = await readStored(email);
  if (!account) return false;
  return saveSession(account.email);
}

export async function logoutParent() {
  const jar = await cookies();
  jar.delete(cookieName);
}

function parentContact(input: { name: string; phone: string }) {
  const name = input.name.trim().replace(/\s+/g, " ");
  const phone = input.phone.trim().replace(/[^\d+]/g, "");
  if (name.length < 2 || name.length > 80) return { ok: false as const, reason: "name" as const };
  if (!/^\+?\d{10,15}$/.test(phone)) return { ok: false as const, reason: "phone" as const };
  return { ok: true as const, name, phone };
}

export async function updateParentProfile(email: string, input: { name: string; phone: string }) {
  const contact = parentContact(input);
  if (!contact.ok) return contact;
  const existing = await readStored(email);
  if (!existing) return { ok: false as const, reason: "missing" as const };
  const saved = await writeStored({ ...existing, name: contact.name, phone: contact.phone });
  if (!saved) return { ok: false as const, reason: "offline" as const };
  const players = await updateOwnedParentContact(normalEmail(email), contact.name, contact.phone);
  if (!players) return { ok: false as const, reason: "players" as const };
  return { ok: true as const };
}

export async function syncParentContact(email: string, input: { name: string; phone: string }) {
  const contact = parentContact(input);
  if (!contact.ok) return contact;
  const players = await updateOwnedParentContact(normalEmail(email), contact.name, contact.phone);
  if (!players) return { ok: false as const, reason: "players" as const };
  const existing = await readStored(email);
  if (!existing) return { ok: true as const };
  const saved = await writeStored({ ...existing, name: contact.name, phone: contact.phone });
  if (!saved) return { ok: false as const, reason: "account" as const };
  return { ok: true as const };
}

export async function ensureParentAccount(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}) {
  const email = normalEmail(input.email);
  const name = input.name.trim().replace(/\s+/g, " ");
  const phone = input.phone.trim();
  if (!email || !name || !phone) return { ok: false as const, reason: "invalid" as const };
  if (input.password.length < 8 || input.password.length > 72) {
    return { ok: false as const, reason: "invalid" as const };
  }
  const existing = await readStored(email);
  if (existing) {
    const matches = await checkStoredPassword(input.password, existing.passwordHash);
    if (!matches) return { ok: false as const, reason: "password" as const };
    return { ok: true as const, account: publicAccount(existing) };
  }
  const created: StoredParent = {
    id: crypto.randomUUID(),
    name,
    email,
    phone,
    passwordHash: await hashClubPassword(input.password),
    createdAt: new Date().toISOString(),
  };
  const saved = await writeStored(created);
  if (!saved) return { ok: false as const, reason: "offline" as const };
  return { ok: true as const, account: publicAccount(created) };
}

export async function loginParent(email: string, password: string) {
  const normalised = normalEmail(email);
  if (!normalised || !password) return { ok: false as const, reason: "invalid" as const };
  const account = await readStored(normalised);
  if (!account) {
    const paid = await registrationsForEmail(normalised);
    if (paid === null) return { ok: false as const, reason: "offline" as const };
    if (paid.length > 0) return { ok: false as const, reason: "new" as const };
    return { ok: false as const, reason: "invalid" as const };
  }
  const matches = await checkStoredPassword(password, account.passwordHash);
  if (!matches) return { ok: false as const, reason: "invalid" as const };
  const saved = await saveSession(account.email);
  if (!saved) return { ok: false as const, reason: "offline" as const };
  return { ok: true as const };
}

export async function claimParentAccount(input: {
  email: string;
  phone: string;
  password: string;
}) {
  const email = normalEmail(input.email);
  if (!email || input.password.length < 8 || input.password.length > 72) {
    return { ok: false as const, reason: "invalid" as const };
  }
  const existing = await readStored(email);
  if (existing) return { ok: false as const, reason: "exists" as const };
  const rows = await registrationsForEmail(email);
  if (rows === null) return { ok: false as const, reason: "offline" as const };
  const matched = rows.find((row) => phonesMatch(row.parent_phone, input.phone));
  if (!matched) return { ok: false as const, reason: "mismatch" as const };
  const created = await ensureParentAccount({
    name: matched.parent_name,
    email,
    phone: matched.parent_phone,
    password: input.password,
  });
  if (!created.ok) return { ok: false as const, reason: created.reason === "password" ? "exists" as const : "offline" as const };
  const saved = await saveSession(email);
  if (!saved) return { ok: false as const, reason: "offline" as const };
  return { ok: true as const };
}

type RegistrationContact = {
  parent_name: string;
  parent_phone: string;
};

async function registrationsForEmail(email: string): Promise<RegistrationContact[] | null> {
  const supabase = database();
  if (!supabase) return null;
  try {
    const response = await fetch(
      `${supabase.url}/rest/v1/registrations?parent_email=eq.${encodeURIComponent(email)}&select=parent_name,parent_phone`,
      { headers: serviceHeaders(supabase.key), cache: "no-store" },
    );
    if (!response.ok) return null;
    const rows = (await response.json()) as RegistrationContact[];
    return Array.isArray(rows) ? rows : null;
  } catch {
    return null;
  }
}

export async function playersForParent(email: string): Promise<ParentPlayer[] | null> {
  const supabase = database();
  if (!supabase) return null;
  try {
    const response = await fetch(
      `${supabase.url}/rest/v1/registrations?parent_email=eq.${encodeURIComponent(normalEmail(email))}&select=id,child_full_name,child_first_name,team,division,position,shirt_number&order=created_at.asc`,
      { headers: serviceHeaders(supabase.key), cache: "no-store" },
    );
    if (!response.ok) return null;
    const rows = (await response.json()) as Array<{
      id: string;
      child_full_name: string;
      child_first_name: string;
      team: string;
      division: string;
      position: string;
      shirt_number: number;
    }>;
    if (!Array.isArray(rows)) return null;
    return rows
      .filter((row) => row.id && row.child_full_name && row.team)
      .map((row) => ({
        id: row.id,
        fullName: row.child_full_name,
        firstName: row.child_first_name,
        team: row.team,
        division: row.division,
        position: row.position,
        number: row.shirt_number,
      }));
  } catch {
    return null;
  }
}
