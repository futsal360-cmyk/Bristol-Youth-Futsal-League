import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { currentTeamName, squadTeams } from "@/data/demo";
import { leagueClubs, resolvedClubNames, teamsForClubs } from "@/data/league-clubs";
import { sendClubApprovalEmail, sendClubDecisionEmail } from "@/lib/club-mail";
import {
  checkStoredPassword,
  clubEmailExists,
  confirmClubAccount,
  createClubAccount,
  hashClubPassword,
  removeClubLogo,
  safeLogoUrl,
  saveClubLogo,
} from "@/lib/clubs";

const bucket = "club-signups";

export type PendingClubSignup = {
  name: string;
  clubs: string[];
  email: string;
  kitColours: string;
  token: string;
  createdAt: string;
  status: ClubSignupStatus;
};

type ClubSignupStatus = "pending" | "approved" | "declined";

type StoredClubSignup = PendingClubSignup & {
  id: string;
  teams: string[];
  passwordHash: string;
  logoUrl: string | null;
  logoPath: string | null;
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

function accountName(clubs: string[]) {
  const joined = clubs.join(", ");
  if (joined.length <= 80) return joined;
  const extra = clubs.length - 1;
  return `${clubs[0]} and ${extra} more`.slice(0, 80);
}

function validSignup(value: unknown): value is StoredClubSignup {
  if (!value || typeof value !== "object") return false;
  const signup = value as Partial<StoredClubSignup>;
  return Boolean(
    signup.id &&
      signup.name &&
      Array.isArray(signup.clubs) &&
      signup.clubs.length > 0 &&
      Array.isArray(signup.teams) &&
      signup.teams.length > 0 &&
      signup.email &&
      signup.kitColours &&
      signup.passwordHash?.startsWith("scrypt$") &&
      signup.createdAt &&
      (signup.status === "pending" || signup.status === "approved" || signup.status === "declined") &&
      signup.token &&
      signup.token.length >= 32,
  );
}

function tokensMatch(left: string, right: string) {
  const actual = Buffer.from(left);
  const expected = Buffer.from(right);
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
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

async function readStored(email: string): Promise<StoredClubSignup | null> {
  const supabase = database();
  if (!supabase) return null;
  const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${accountFile(email)}`, {
    headers: serviceHeaders(supabase.key),
    cache: "no-store",
  });
  if (!response.ok) return null;
  try {
    const parsed = (await response.json()) as unknown;
    if (!validSignup(parsed) || normalEmail(parsed.email) !== normalEmail(email)) return null;
    return normalizeStoredSignup(parsed);
  } catch {
    return null;
  }
}

async function parentTeams(email: string) {
  const supabase = database();
  if (!supabase) return [];
  try {
    const response = await fetch(
      `${supabase.url}/rest/v1/registrations?parent_email=eq.${encodeURIComponent(normalEmail(email))}&select=team`,
      { headers: serviceHeaders(supabase.key), cache: "no-store" },
    );
    if (!response.ok) return [];
    const rows = (await response.json()) as Array<{ team?: string }>;
    return rows.flatMap((row) => (row.team ? [currentTeamName(row.team)] : []));
  } catch {
    return [];
  }
}

async function normalizeStoredSignup(signup: StoredClubSignup) {
  if (signup.status !== "pending") return signup;
  if (!signup.clubs.includes("Cheltenham") && signup.name !== "Cheltenham") return signup;
  const evidence = await parentTeams(signup.email);
  const storedTeams = signup.teams.map((team) => currentTeamName(team));
  const storedSides = storedTeams.filter((team) => team === "Cheltenham Spa U11s Girls" || team === "Cheltenham Girls U12s");
  const linked = evidence.length > 0 ? evidence : storedSides.length === 1 ? storedSides : [];
  const clubs = resolvedClubNames(
    signup.clubs.includes("Cheltenham") ? signup.clubs : [...signup.clubs, "Cheltenham"],
    linked,
  );
  const teams = teamsForClubs(clubs);
  const name = accountName(clubs);
  if (clubs.join("\0") === signup.clubs.join("\0") && teams.join("\0") === signup.teams.join("\0") && name === signup.name) {
    return signup;
  }
  const next = { ...signup, clubs, teams, name };
  await writeStored(next);
  return next;
}

async function writeStored(signup: StoredClubSignup) {
  const supabase = database();
  if (!supabase || !(await ensureBucket())) return false;
  const response = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${accountFile(signup.email)}`, {
    method: "POST",
    headers: serviceHeaders(supabase.key, {
      "Content-Type": "application/json",
      "x-upsert": "true",
    }),
    body: JSON.stringify(signup),
    cache: "no-store",
  });
  return response.ok;
}

async function listStored(): Promise<StoredClubSignup[] | null> {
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
  const signups = await Promise.all(
    files.map(async (name) => {
      const file = await fetch(`${supabase.url}/storage/v1/object/${bucket}/${name}`, {
        headers: serviceHeaders(supabase.key),
        cache: "no-store",
      });
      if (!file.ok) return null;
      try {
        const parsed = (await file.json()) as unknown;
        return validSignup(parsed) ? normalizeStoredSignup(parsed) : null;
      } catch {
        return null;
      }
    }),
  );
  return signups.filter((signup): signup is StoredClubSignup => signup !== null);
}

export async function requestClubSignup(input: {
  clubs: string[];
  email: string;
  password: string;
  kitColours: string;
  logo: { bytes: Uint8Array; type: string } | null;
  origin: string;
}) {
  const known = new Set<string>(leagueClubs.map((club) => club.name));
  const clubs = [...new Set(input.clubs.map((club) => club.trim()).filter((club) => known.has(club)))];
  const email = normalEmail(input.email);
  const kitColours = input.kitColours.trim().replace(/\s+/g, " ");
  const teams = teamsForClubs(clubs);
  if (clubs.length === 0 || teams.length === 0) return { ok: false as const, reason: "invalid" as const };
  if (kitColours.length < 2 || kitColours.length > 60) return { ok: false as const, reason: "invalid" as const };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    return { ok: false as const, reason: "invalid" as const };
  }
  if (input.password.length < 8 || input.password.length > 72) {
    return { ok: false as const, reason: "invalid" as const };
  }

  if (await clubEmailExists(email)) return { ok: false as const, reason: "duplicate" as const };
  const existing = await readStored(email);
  if (existing && existing.status === "pending") return { ok: false as const, reason: "pending" as const };
  if (existing && existing.status === "approved") return { ok: false as const, reason: "duplicate" as const };

  let logoUrl: string | null = null;
  let logoPath: string | null = null;
  if (input.logo) {
    const saved = await saveClubLogo(input.logo);
    if (!saved.ok) return { ok: false as const, reason: saved.reason };
    logoUrl = saved.logoUrl;
    logoPath = saved.logoPath;
  }

  const signup: StoredClubSignup = {
    id: crypto.randomUUID(),
    name: accountName(clubs),
    clubs,
    teams,
    email,
    kitColours,
    logoUrl,
    logoPath,
    passwordHash: await hashClubPassword(input.password),
    createdAt: new Date().toISOString(),
    status: "pending",
    token: randomBytes(32).toString("base64url"),
  };
  if (!(await writeStored(signup))) {
    await removeClubLogo(logoPath);
    return { ok: false as const, reason: "offline" as const };
  }

  const reviewUrl = `${input.origin}/club/review?token=${encodeURIComponent(signup.token)}`;
  const emailed = await sendClubApprovalEmail({
    id: signup.id,
    name: signup.name,
    clubs: signup.clubs,
    email: signup.email,
    kitColours: signup.kitColours,
    reviewUrl,
    origin: input.origin,
  });
  return {
    ok: true as const,
    emailed: emailed.ok,
  };
}

export async function clubSignupAccess(email: string, password: string) {
  const signup = await readStored(email);
  if (!signup) return null;
  const matches = await checkStoredPassword(password, signup.passwordHash);
  if (!matches) return null;
  if (signup.status === "pending") return "pending" as const;
  if (signup.status === "declined") return "declined" as const;
  return null;
}

export async function listPendingClubSignups(): Promise<PendingClubSignup[] | null> {
  const signups = await listStored();
  if (!signups) return null;
  return signups
    .filter((signup) => signup.status === "pending")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((signup) => ({
      name: signup.name,
      clubs: signup.clubs,
      email: signup.email,
      kitColours: signup.kitColours,
      token: signup.token,
      createdAt: signup.createdAt,
      status: signup.status,
    }));
}

export async function listPendingClubPages(): Promise<
  { id: string; name: string; teams: string[]; kitColours: string; logoUrl: string | null }[] | null
> {
  const signups = await listStored();
  if (!signups) return null;
  return signups
    .filter((signup) => signup.status === "pending")
    .sort((a, b) => a.name.localeCompare(b.name, "en"))
    .map((signup) => ({
      id: signup.id,
      name: signup.name,
      teams: squadTeams(signup.teams),
      kitColours: signup.kitColours,
      logoUrl: safeLogoUrl(signup.logoUrl),
    }));
}

export async function clubSignupByToken(token: string): Promise<PendingClubSignup | null> {
  if (!token || token.length < 32) return null;
  const signups = await listStored();
  if (!signups) return null;
  const signup = signups.find((item) => tokensMatch(item.token, token));
  if (!signup) return null;
  return {
    name: signup.name,
    clubs: signup.clubs,
    email: signup.email,
    kitColours: signup.kitColours,
    token: signup.token,
    createdAt: signup.createdAt,
    status: signup.status,
  };
}

export async function decideClubSignup(token: string, status: "approved" | "declined", origin = "https://bristolfutsalleague.uk") {
  const signups = await listStored();
  if (!signups) return "offline" as const;
  const signup = signups.find((item) => tokensMatch(item.token, token));
  if (!signup) return "missing" as const;
  if (signup.status === status) return status;
  if (signup.status !== "pending") return signup.status;
  if (status === "declined") {
    await removeClubLogo(signup.logoPath);
    const saved = await writeStored({ ...signup, status, logoUrl: null, logoPath: null });
    if (!saved) return "offline" as const;
    await sendClubDecisionEmail({
      id: signup.id,
      name: signup.name,
      email: signup.email,
      status,
      origin,
    });
    return status;
  }
  const created = await createClubAccount({
    name: signup.name,
    email: signup.email,
    passwordHash: signup.passwordHash,
    teams: signup.teams,
    kitColours: signup.kitColours,
    logoUrl: signup.logoUrl,
    logoPath: signup.logoPath,
    approved: true,
  });
  if (!created.ok && created.reason !== "duplicate") return "offline" as const;
  if (!created.ok) {
    const confirmed = await confirmClubAccount(signup.email);
    if (!confirmed.ok) return "offline" as const;
  }
  const saved = await writeStored({ ...signup, status: "approved" });
  if (!saved) return "offline" as const;
  await sendClubDecisionEmail({
    id: signup.id,
    name: signup.name,
    email: signup.email,
    status: "approved",
    origin,
  });
  return status;
}
