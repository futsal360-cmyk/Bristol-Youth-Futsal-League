import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { promisify } from "node:util";
import { ageGroups, leagueTables, registeredTeamName, registrationLookupNames, squadTeams, teamDivision } from "@/data/demo";
import { site } from "@/data/site";

export const adminEmail = "admin@futsoul.info";

export function isSiteAdmin(club: { email: string } | null | undefined) {
  return club?.email.trim().toLowerCase() === adminEmail;
}

export function isLeagueAdmin(club: { email: string } | null | undefined) {
  const email = club?.email.trim().toLowerCase();
  return email === adminEmail || email === site.contact.email;
}

const scrypt = promisify(scryptCallback);
const cookieName = "byfl_club";
const sessionDays = 14;

export type ClubAccount = {
  id: string;
  name: string;
  email: string;
  teams: string[];
  approved: boolean;
  kitColours: string;
  logoUrl: string | null;
};

export type ClubPlayer = {
  id: string;
  fullName: string;
  team: string;
  division: string;
  position: string;
  number: number;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
};

type ClubRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
};

type TeamRow = { team: string };

type PlayerRow = {
  id: string;
  child_full_name: string;
  team: string;
  division: string;
  position: string;
  shirt_number: number;
  parent_name: string;
  parent_email: string;
  parent_phone: string;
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

function headers(key: string) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
    "User-Agent": "bristol-youth-futsal-league",
  };
}

async function rest(path: string, init?: { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown }) {
  const supabase = database();
  if (!supabase) return { ok: false as const, status: 0, rows: [] as unknown[] };
  const response = await fetch(`${supabase.url}/rest/v1/${path}`, {
    method: init?.method ?? "GET",
    headers: {
      ...headers(supabase.key),
      ...(init?.body === undefined ? {} : { "Content-Type": "application/json", Prefer: "return=representation" }),
    },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });
  if (!response.ok) {
    const errorText = await response.text();
    return { ok: false as const, status: response.status, rows: [] as unknown[], errorText };
  }
  const text = await response.text();
  if (!text) return { ok: true as const, status: response.status, rows: [] as unknown[] };
  const rows = JSON.parse(text) as unknown;
  return { ok: true as const, status: response.status, rows: Array.isArray(rows) ? rows : [] };
}

export function clubLoginConfigured() {
  return database() !== null;
}

export async function hashClubPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = (await scrypt(password, salt, 32)) as Buffer;
  return `scrypt$${salt}$${key.toString("hex")}`;
}

export async function checkStoredPassword(password: string, stored: string) {
  const [method, salt, hash] = stored.split("$");
  if (method !== "scrypt" || !salt || !hash) return false;
  const actual = (await scrypt(password, salt, 32)) as Buffer;
  const expected = Buffer.from(hash, "hex");
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

function sign(payload: string) {
  const secret = database()?.key;
  if (!secret) return null;
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function sessionToken(clubId: string) {
  const exp = Date.now() + sessionDays * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ id: clubId, exp })).toString("base64url");
  const signature = sign(payload);
  if (!signature) return null;
  return `${payload}.${signature}`;
}

export async function readClubSession(): Promise<ClubAccount | null> {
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
  let parsed: { id?: string; exp?: number };
  try {
    parsed = JSON.parse(Buffer.from(payload, "base64url").toString()) as { id?: string; exp?: number };
  } catch {
    return null;
  }
  if (!parsed.id || !parsed.exp || parsed.exp < Date.now()) return null;
  return clubById(parsed.id);
}

export function safeLogoUrl(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !url.hostname.endsWith(".supabase.co")) return null;
    if (!url.pathname.includes("/club-logos/")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

async function clubById(id: string): Promise<ClubAccount | null> {
  const selects = ["id,name,email,approved,kit_colours,logo_url", "id,name,email,approved", "id,name,email"];
  let clubs: { ok: true; rows: unknown[] } | null = null;
  for (const select of selects) {
    const result = await rest(`clubs?id=eq.${encodeURIComponent(id)}&select=${select}&limit=1`);
    if (result.ok) {
      clubs = result;
      break;
    }
  }
  if (!clubs) return null;
  const club = clubs.rows[0] as {
    id: string;
    name: string;
    email: string;
    approved?: boolean;
    kit_colours?: string | null;
    logo_url?: string | null;
  } | undefined;
  if (!club?.id) return null;
  const teams = await rest(
    `club_teams?club_id=eq.${encodeURIComponent(club.id)}&select=team&order=team.asc`,
  );
  return {
    id: club.id,
    name: club.name,
    email: club.email,
    teams: isSiteAdmin(club)
      ? ageGroups.flatMap((group) => leagueTables[group].map((row) => row.team))
      : teams.ok
        ? squadTeams((teams.rows as TeamRow[]).map((row) => row.team))
        : [],
    approved: isSiteAdmin(club) || club.approved === true,
    kitColours: club.kit_colours?.trim() ?? "",
    logoUrl: safeLogoUrl(club.logo_url),
  };
}

export async function listClubAccounts(): Promise<ClubAccount[] | null> {
  const selects = ["id,name,email,approved,kit_colours,logo_url", "id,name,email,approved", "id,name,email"];
  let clubs: { ok: true; rows: unknown[] } | null = null;
  for (const select of selects) {
    const result = await rest(`clubs?select=${select}&order=name.asc`);
    if (result.ok) {
      clubs = result;
      break;
    }
  }
  if (!clubs) return null;
  const teamRows = await rest("club_teams?select=club_id,team&order=team.asc");
  const teamsByClub = new Map<string, string[]>();
  if (teamRows.ok) {
    for (const row of teamRows.rows as { club_id?: string; team?: string }[]) {
      if (!row.club_id || !row.team) continue;
      const list = teamsByClub.get(row.club_id) ?? [];
      list.push(row.team);
      teamsByClub.set(row.club_id, list);
    }
  }
  return (clubs.rows as {
    id?: string;
    name?: string;
    email?: string;
    approved?: boolean;
    kit_colours?: string | null;
    logo_url?: string | null;
  }[])
    .filter((club): club is typeof club & { id: string; name: string; email: string } =>
      Boolean(club.id && club.name && club.email && !isSiteAdmin({ email: club.email })),
    )
    .map((club) => ({
      id: club.id!,
      name: club.name!,
      email: club.email!,
      teams: squadTeams(teamsByClub.get(club.id!) ?? []),
      approved: club.approved === true,
      kitColours: club.kit_colours?.trim() ?? "",
      logoUrl: safeLogoUrl(club.logo_url),
    }));
}

export async function listApprovedClubsForReminders(): Promise<ClubAccount[] | null> {
  const clubs = await listClubAccounts();
  if (!clubs) return null;
  const approved = clubs.filter((club) => club.approved && club.email.includes("@"));
  const admin = await rest(`clubs?email=eq.${encodeURIComponent(site.contact.email)}&select=id,name,email,approved&limit=1`);
  if (!admin.ok || admin.rows.length === 0) return approved;
  const row = admin.rows[0] as { id?: string; name?: string; email?: string; approved?: boolean };
  if (!row.id || !row.email || row.approved !== true) return approved;
  if (approved.some((club) => club.id === row.id)) return approved;
  const teamRows = await rest(`club_teams?club_id=eq.${encodeURIComponent(row.id)}&select=team&order=team.asc`);
  const teams = teamRows.ok ? (teamRows.rows as { team?: string }[]).map((item) => item.team).filter((team): team is string => Boolean(team)) : [];
  return [
    ...approved,
    {
      id: row.id,
      name: row.name?.trim() || "Futsal 360",
      email: row.email,
      teams: squadTeams(teams),
      approved: true,
      kitColours: "",
      logoUrl: null,
    },
  ];
}

export async function confirmClubAccount(email: string) {
  const normalised = email.trim().toLowerCase();
  if (!normalised) return { ok: false as const, reason: "invalid" as const };
  const updated = await rest(`clubs?email=eq.${encodeURIComponent(normalised)}`, {
    method: "PATCH",
    body: { approved: true },
  });
  if (updated.ok) return { ok: true as const };
  if (updated.status === 401 || updated.status === 403) return { ok: false as const, reason: "forbidden" as const };
  return { ok: false as const, reason: "offline" as const };
}

export async function clubEmailExists(email: string) {
  const normalised = email.trim().toLowerCase();
  if (!normalised) return false;
  const found = await rest(`clubs?email=eq.${encodeURIComponent(normalised)}&select=id&limit=1`);
  return found.ok && found.rows.length > 0;
}

export async function loginClub(email: string, password: string) {
  const normalised = email.trim().toLowerCase();
  if (!normalised || !password) return { ok: false as const, reason: "invalid" as const };
  if (normalised === "admin") return loginClub(adminEmail, password);
  const found = await rest(
    `clubs?email=eq.${encodeURIComponent(normalised)}&select=id,name,email,password_hash&limit=1`,
  );
  if (!found.ok) {
    if (found.status === 0) return { ok: false as const, reason: "offline" as const };
    if (found.status === 404) return { ok: false as const, reason: "missing" as const };
    return { ok: false as const, reason: "offline" as const };
  }
  const club = found.rows[0] as ClubRow | undefined;
  const matches = club
    ? await checkStoredPassword(password, club.password_hash)
    : await checkStoredPassword(password, `scrypt$${ "0".repeat(32) }$${ "0".repeat(64) }`);
  if (!club || !matches) return { ok: false as const, reason: "invalid" as const };
  const saved = await saveClubSession(club.id);
  if (!saved) return { ok: false as const, reason: "offline" as const };
  return { ok: true as const };
}

async function saveClubSession(clubId: string) {
  const token = sessionToken(clubId);
  if (!token) return false;
  const jar = await cookies();
  jar.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sessionDays * 24 * 60 * 60,
  });
  return true;
}

const logoTypes: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

async function storage(path: string, init: { method: "POST" | "DELETE"; body?: BodyInit; contentType?: string }) {
  const supabase = database();
  if (!supabase) return { ok: false as const, status: 0, url: null as string | null };
  const response = await fetch(`${supabase.url}/storage/v1/${path}`, {
    method: init.method,
    headers: {
      ...headers(supabase.key),
      ...(init.contentType ? { "Content-Type": init.contentType } : {}),
      ...(init.method === "POST" ? { "x-upsert": "true" } : {}),
    },
    body: init.body,
  });
  return { ok: response.ok, status: response.status, url: supabase.url as string | null };
}

async function ensureLogoBucket() {
  const supabase = database();
  if (!supabase) return false;
  const response = await fetch(`${supabase.url}/storage/v1/bucket`, {
    method: "POST",
    headers: { ...headers(supabase.key), "Content-Type": "application/json" },
    body: JSON.stringify({ id: "club-logos", name: "club-logos", public: true }),
  });
  if (response.ok || response.status === 409) return true;
  const text = await response.text();
  return text.includes("already exists") || text.includes("BucketAlreadyExists");
}

export async function saveClubLogo(logo: { bytes: Uint8Array; type: string }) {
  if (!logoTypes[logo.type] || logo.bytes.byteLength > 2 * 1024 * 1024) {
    return { ok: false as const, reason: "logo" as const };
  }
  const ready = await ensureLogoBucket();
  if (!ready) return { ok: false as const, reason: "logo" as const };
  const logoPath = `${crypto.randomUUID()}.${logoTypes[logo.type]}`;
  const uploaded = await storage(`object/club-logos/${logoPath}`, {
    method: "POST",
    contentType: logo.type,
    body: Buffer.from(logo.bytes),
  });
  if (!uploaded.ok || !uploaded.url) return { ok: false as const, reason: "logo" as const };
  return {
    ok: true as const,
    logoUrl: `${uploaded.url}/storage/v1/object/public/club-logos/${logoPath}`,
    logoPath,
  };
}

export async function removeClubLogo(logoPath: string | null) {
  if (!logoPath) return;
  await storage("object/club-logos", {
    method: "DELETE",
    contentType: "application/json",
    body: JSON.stringify({ prefixes: [logoPath] }),
  });
}

export async function createClubAccount(input: {
  name: string;
  email: string;
  passwordHash: string;
  teams: string[];
  kitColours: string;
  logoUrl: string | null;
  logoPath: string | null;
  approved: boolean;
}) {
  const name = input.name.trim().replace(/\s+/g, " ");
  const email = input.email.trim().toLowerCase();
  const kitColours = input.kitColours.trim().replace(/\s+/g, " ");
  const teams = [...new Set(input.teams.map((team) => team.trim()).filter(Boolean))];
  if (name.length < 2 || name.length > 80) return { ok: false as const, reason: "invalid" as const };
  if (kitColours.length < 2 || kitColours.length > 60) return { ok: false as const, reason: "invalid" as const };
  if (!input.passwordHash.startsWith("scrypt$")) return { ok: false as const, reason: "invalid" as const };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    return { ok: false as const, reason: "invalid" as const };
  }
  const official = new Set(Object.values(leagueTables).flatMap((rows) => rows.map((row) => row.team)));
  if (teams.length === 0 || teams.some((team) => !official.has(team))) {
    return { ok: false as const, reason: "invalid" as const };
  }

  const created = await rest("clubs", {
    method: "POST",
    body: {
      name,
      email,
      password_hash: input.passwordHash,
      kit_colours: kitColours,
      logo_url: input.logoUrl,
      approved: input.approved,
    },
  });
  if (!created.ok) {
    const schema = /kit_colours|logo_url|approved|column/.test(created.errorText ?? "");
    if (created.status === 401 || created.status === 403 || created.status === 404 || schema) {
      return { ok: false as const, reason: "missing" as const };
    }
    if (created.status === 409) return { ok: false as const, reason: "duplicate" as const };
    return { ok: false as const, reason: "offline" as const };
  }
  const club = created.rows[0] as { id?: string } | undefined;
  if (!club?.id) return { ok: false as const, reason: "offline" as const };

  const linked = await rest("club_teams", {
    method: "POST",
    body: teams.map((team) => ({ club_id: club.id, team })),
  });
  if (!linked.ok) {
    await rest(`clubs?id=eq.${encodeURIComponent(club.id)}`, { method: "DELETE" });
    if (linked.status === 404) return { ok: false as const, reason: "missing" as const };
    return { ok: false as const, reason: "offline" as const };
  }
  return { ok: true as const };
}

export async function logoutClub() {
  const jar = await cookies();
  jar.delete(cookieName);
}

function registrationColumns(includeContacts: boolean) {
  return includeContacts
    ? "id,child_full_name,team,division,position,shirt_number,parent_name,parent_email,parent_phone"
    : "id,child_full_name,team,division,position,shirt_number";
}

function clubPlayers(rows: PlayerRow[], includeContacts: boolean): ClubPlayer[] {
  return rows.flatMap((row) => {
    if (!row.id || !row.child_full_name || !row.team) return [];
    const team = registeredTeamName(row.team, row.division);
    return [
      {
        id: row.id,
        fullName: row.child_full_name,
        team,
        division: teamDivision(team) ?? row.division,
        position: row.position,
        number: row.shirt_number,
        parentName: includeContacts ? row.parent_name : "",
        parentEmail: includeContacts ? row.parent_email : "",
        parentPhone: includeContacts ? row.parent_phone : "",
      },
    ];
  });
}

export async function playersForTeams(teams: string[], includeContacts = false): Promise<ClubPlayer[] | null> {
  if (teams.length === 0) return [];
  const list = registrationLookupNames(teams).map((team) => `"${team.replaceAll('"', "")}"`).join(",");
  const result = await rest(
    encodeURI(
      `registrations?select=${registrationColumns(includeContacts)}&team=in.(${list})&order=team.asc,shirt_number.asc`,
    ),
  );
  if (!result.ok) return null;
  const wanted = new Set(teams.map((team) => registeredTeamName(team).toLowerCase()));
  return clubPlayers(result.rows as PlayerRow[], includeContacts).filter((player) => wanted.has(player.team.toLowerCase()));
}

export async function allRegisteredPlayers(includeContacts = false): Promise<ClubPlayer[] | null> {
  const result = await rest(
    encodeURI(
      `registrations?select=${registrationColumns(includeContacts)}&order=team.asc,shirt_number.asc`,
    ),
  );
  if (!result.ok) return null;
  return clubPlayers(result.rows as PlayerRow[], includeContacts);
}
