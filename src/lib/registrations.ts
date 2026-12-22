import { currentTeamName, teamDivision, type AgeGroup } from "@/data/demo";
import { teamKit } from "@/data/team-kits";
import {
  leagueShirtColor,
  asPosition,
  type FutsalPosition,
  type PlayerProfile,
} from "@/data/players";

const positions = ["Goalkeeper", "Outfielder"] as const;

export type SignupField =
  | "parentName"
  | "email"
  | "phone"
  | "childName"
  | "team"
  | "number"
  | "position"
  | "consent"
  | "password";

export type SignupState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: Partial<Record<SignupField, string>>;
  firstName?: string;
};

export const idleSignupState: SignupState = {
  status: "idle",
  message: "",
  errors: {},
};

type RegistrationRow = {
  id: string;
  child_first_name: string;
  team: string;
  division: string;
  position: string;
  shirt_number: number;
};

export type PreparedRegistration = {
  parent_name: string;
  parent_email: string;
  parent_phone: string;
  child_full_name: string;
  child_first_name: string;
  team: string;
  division: AgeGroup;
  position: string;
  shirt_number: number;
};

function cleanEnv(value: string | undefined) {
  return (value ?? "").trim().replace(/^['"]+|['"]+$/g, "").replace(/\s+/g, "");
}

function config() {
  const url = cleanEnv(process.env.SUPABASE_URL)
    .replace(/\/+$/, "")
    .replace(/\/rest\/v1$/, "");
  const key = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !key) return null;
  return { url, key };
}

function databaseHostOk(url: string) {
  try {
    return new URL(url).hostname.endsWith(".supabase.co");
  } catch {
    return false;
  }
}

function failureReason(error: unknown) {
  if (!(error instanceof Error)) return "unknown";
  const cause = error.cause;
  let code = "";
  let causeMessage = "";
  if (cause && typeof cause === "object") {
    if ("code" in cause && typeof cause.code === "string") code = cause.code;
    if (cause instanceof Error) causeMessage = cause.message;
  }
  return [error.name, error.message, code, causeMessage]
    .filter(Boolean)
    .join(" ")
    .replace(/sb_(?:secret|publishable)_[A-Za-z0-9._-]+/g, "[key]")
    .replace(/https?:\/\/\S+/g, "[url]")
    .replace(/\s+/g, " ")
    .slice(0, 180);
}

function supabaseHeaders(key: string, extra?: Record<string, string>) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
    // Secret keys are rejected when the request looks like it came from a browser.
    "User-Agent": "bristol-youth-futsal-league",
    ...extra,
  };
}

export function signupConfigured() {
  return config() !== null;
}

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

function isPosition(value: string): value is FutsalPosition {
  return positions.some((position) => position === value);
}

export type PlayerDetails = {
  child_full_name: string;
  child_first_name: string;
  team: string;
  division: AgeGroup;
  position: FutsalPosition;
  shirt_number: number;
};

type WritablePlayer = Omit<PlayerDetails, "position"> & { position: string };

export function readPlayerFields(
  formData: FormData,
): { ok: true; player: PlayerDetails } | { ok: false; message: string; errors: SignupState["errors"] } {
  const errors: SignupState["errors"] = {};
  const childName = text(formData, "childName");
  const team = text(formData, "team");
  const position = text(formData, "position");
  const number = Number(text(formData, "number"));
  const childParts = childName.split(" ");
  const division = teamDivision(team);

  if (childParts.length < 2 || childName.length > 80 || childParts.some((part) => part.length > 40)) {
    errors.childName = "Enter the child’s first and last name. Only the first name is shown publicly.";
  }
  if (!division) errors.team = "Choose the team this child will play for.";
  if (!isPosition(position)) errors.position = "Choose a position.";
  if (!Number.isInteger(number) || number < 1 || number > 99) {
    errors.number = "Choose a shirt number from 1 to 99.";
  }

  if (Object.keys(errors).length > 0 || !division || !isPosition(position)) {
    return { ok: false, message: "Check the highlighted fields and try again.", errors };
  }

  return {
    ok: true,
    player: {
      child_full_name: childName,
      child_first_name: childParts[0],
      team,
      division,
      position,
      shirt_number: number,
    },
  };
}

function parentContactFromForm(formData: FormData) {
  const errors: SignupState["errors"] = {};
  const parentName = text(formData, "parentName");
  const email = text(formData, "email").toLowerCase();
  const phone = text(formData, "phone").replace(/[^\d+]/g, "");

  if (parentName.length < 2 || parentName.length > 80) {
    errors.parentName = "Enter the parent or guardian’s name.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    errors.email = "Enter a valid email address.";
  }
  if (!/^\+?\d{10,15}$/.test(phone)) {
    errors.phone = "Enter a phone number, including the dialling code if it is not a UK number.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false as const, message: "Check the highlighted fields and try again.", errors };
  }
  return { ok: true as const, parentName, email, phone };
}

export function prepareRegistration(
  formData: FormData,
): { ok: true; registration: PreparedRegistration } | { ok: false; state: SignupState } {
  const contact = parentContactFromForm(formData);
  const player = readPlayerFields(formData);
  const errors: SignupState["errors"] = {
    ...(contact.ok ? {} : contact.errors),
    ...(player.ok ? {} : player.errors),
  };
  if (formData.get("consent") !== "yes") {
    errors.consent = "Confirm that the public page may show the child’s first name.";
  }

  if (!contact.ok || !player.ok || Object.keys(errors).length > 0) {
    return {
      ok: false,
      state: {
        status: "error",
        message: "Check the highlighted fields and try again.",
        errors,
      },
    };
  }

  return {
    ok: true,
    registration: {
      parent_name: contact.parentName,
      parent_email: contact.email,
      parent_phone: contact.phone,
      ...player.player,
    },
  };
}

const playerIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function duplicateMessage(body: string): SignupState {
  if (body.includes("registrations_team_number")) {
    return {
      status: "error",
      message: "That shirt number is already used on this team. Choose another number.",
      errors: { number: "Already used on this team." },
    };
  }
  if (body.includes("registrations_team_child")) {
    return {
      status: "error",
      message: "This player is already registered for that team.",
      errors: { childName: "Already registered for this team." },
    };
  }
  return {
    status: "error",
    message: "The registration could not be saved. Try again in a moment.",
    errors: {},
  };
}

export async function insertRegistration(registration: PreparedRegistration): Promise<SignupState> {
  const supabase = config();
  if (!supabase) {
    return {
      status: "error",
      message: "Sign-up is not connected to the database on this copy of the site yet.",
      errors: {},
    };
  }

  if (!databaseHostOk(supabase.url)) {
    console.error("Registration insert failed", "database host was not accepted");
    return {
      status: "error",
      message: "The registration could not be saved. Try again in a moment.",
      errors: {},
    };
  }

  let response: Response;
  try {
    response = await fetch(`${supabase.url}/rest/v1/registrations`, {
      method: "POST",
      headers: supabaseHeaders(supabase.key, {
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      }),
      body: JSON.stringify(registration),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Registration insert failed", failureReason(error));
    return {
      status: "error",
      message: "The registration could not be saved. Try again in a moment.",
      errors: {},
    };
  }

  if (!response.ok && registration.position === "Outfielder") {
    const denied = await response.text();
    if (denied.toLowerCase().includes("position")) {
      return insertRegistration({ ...registration, position: "Ala" }); // older databases still only allow the previous outfield names
    }
    console.error("Registration insert failed", response.status, denied.replace(/\s+/g, " ").slice(0, 180));
    return duplicateMessage(denied);
  }

  if (response.ok) {
    return {
      status: "success",
      message: `${registration.child_first_name} is registered. The players page shows that first name only.`,
      errors: {},
      firstName: registration.child_first_name,
    };
  }

  const body = await response.text();
  if (response.status === 409 || body.includes("23505") || body.includes("duplicate key")) {
    return duplicateMessage(body);
  }
  let detail = "";
  try {
    const parsed = JSON.parse(body) as { code?: string; message?: string };
    detail = [parsed.code, parsed.message].filter(Boolean).join(" ");
  } catch {
    detail = "";
  }
  console.error("Registration insert failed", response.status, detail.replace(/\s+/g, " ").slice(0, 180));
  return {
    status: "error",
    message: "The registration could not be saved. Try again in a moment.",
    errors: {},
  };
}

export async function updateOwnedRegistration(
  email: string,
  id: string,
  player: WritablePlayer,
): Promise<SignupState> {
  if (!playerIdPattern.test(id)) {
    return {
      status: "error",
      message: "That player could not be found on this account.",
      errors: {},
    };
  }

  const supabase = config();
  if (!supabase || !databaseHostOk(supabase.url)) {
    return {
      status: "error",
      message: "The profile could not be saved. Try again in a moment.",
      errors: {},
    };
  }

  const saved = await patchRegistration(supabase, id, player, email);
  if (saved.ok) {
    return {
      status: "success",
      message: `${player.child_first_name}’s profile is updated.`,
      errors: {},
      firstName: player.child_first_name,
    };
  }
  if (saved.denied && player.position === "Outfielder") {
    return updateOwnedRegistration(email, id, { ...player, position: "Ala" });
  }
  return saved.state;
}

export async function updateRegistrationById(id: string, player: WritablePlayer): Promise<
  | { ok: true; email: string; state: SignupState }
  | { ok: false; state: SignupState }
> {
  if (!playerIdPattern.test(id)) {
    return {
      ok: false,
      state: {
        status: "error",
        message: "That player could not be found.",
        errors: {},
      },
    };
  }
  const supabase = config();
  if (!supabase || !databaseHostOk(supabase.url)) {
    return {
      ok: false,
      state: {
        status: "error",
        message: "The profile could not be saved. Try again in a moment.",
        errors: {},
      },
    };
  }
  const saved = await patchRegistration(supabase, id, player);
  if (saved.ok) {
    return {
      ok: true,
      email: saved.email,
      state: {
        status: "success",
        message: `${player.child_first_name}’s profile is updated.`,
        errors: {},
        firstName: player.child_first_name,
      },
    };
  }
  if (saved.denied && player.position === "Outfielder") {
    return updateRegistrationById(id, { ...player, position: "Ala" });
  }
  return { ok: false, state: saved.state };
}

async function patchRegistration(
  supabase: { url: string; key: string },
  id: string,
  player: WritablePlayer,
  email?: string,
): Promise<{ ok: true; email: string } | { ok: false; denied: boolean; state: SignupState }> {
  const filter = email ? `id=eq.${id}&parent_email=eq.${encodeURIComponent(email)}` : `id=eq.${id}`;
  let response: Response;
  try {
    response = await fetch(`${supabase.url}/rest/v1/registrations?${filter}`, {
      method: "PATCH",
      headers: supabaseHeaders(supabase.key, {
        "Content-Type": "application/json",
        Prefer: "return=representation",
      }),
      body: JSON.stringify(player),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Registration update failed", failureReason(error));
    return {
      ok: false,
      denied: false,
      state: {
        status: "error",
        message: "The profile could not be saved. Try again in a moment.",
        errors: {},
      },
    };
  }

  if (response.ok) {
    const rows = (await response.json()) as unknown;
    const savedEmail = Array.isArray(rows)
      ? (rows[0] as { parent_email?: string } | undefined)?.parent_email?.trim().toLowerCase()
      : "";
    if (savedEmail) return { ok: true, email: savedEmail };
    return {
      ok: false,
      denied: false,
      state: {
        status: "error",
        message: email ? "That player could not be found on this account." : "That player could not be found.",
        errors: {},
      },
    };
  }

  const body = await response.text();
  if (response.status === 401 || response.status === 403) {
    return {
      ok: false,
      denied: false,
      state: {
        status: "error",
        message: "Saving profile changes is not allowed by the database yet.",
        errors: {},
      },
    };
  }
  const denied = player.position === "Outfielder" && body.toLowerCase().includes("position");
  if (denied) return { ok: false, denied: true, state: duplicateMessage(body) };
  if (response.status === 409 || body.includes("23505") || body.includes("duplicate key")) {
    return { ok: false, denied: false, state: duplicateMessage(body) };
  }
  console.error("Registration update failed", response.status, body.replace(/\s+/g, " ").slice(0, 180));
  return {
    ok: false,
    denied: false,
    state: {
      status: "error",
      message: "The profile could not be saved. Try again in a moment.",
      errors: {},
    },
  };
}

export async function updateOwnedParentContact(email: string, name: string, phone: string) {
  const supabase = config();
  if (!supabase || !databaseHostOk(supabase.url)) return false;
  try {
    const response = await fetch(
      `${supabase.url}/rest/v1/registrations?parent_email=eq.${encodeURIComponent(email)}`,
      {
        method: "PATCH",
        headers: supabaseHeaders(supabase.key, {
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        }),
        body: JSON.stringify({ parent_name: name, parent_phone: phone }),
        cache: "no-store",
      },
    );
    return response.ok;
  } catch (error) {
    console.error("Parent contact update failed", failureReason(error));
    return false;
  }
}

function publicPlayer(row: RegistrationRow): PlayerProfile | null {
  if (!row.position?.trim()) return null;
  if (!Number.isInteger(row.shirt_number) || row.shirt_number < 1 || row.shirt_number > 99) return null;
  const firstName = row.child_first_name.trim().split(/\s+/)[0];
  const team = currentTeamName(row.team);
  const division = teamDivision(team);
  if (!firstName || !row.id || !row.team || !division) return null;
  return {
    id: row.id,
    name: firstName,
    team,
    division,
    position: asPosition(row.position),
    number: row.shirt_number,
    shirtColor: teamKit(team)?.shirt ?? leagueShirtColor,
    games: 0,
    goals: 0,
    assists: 0,
    wins: 0,
    mvp: 0,
    cleanSheets: 0,
    form: [],
  };
}

export async function registrationIdentity(id: string): Promise<{
  id: string;
  fullName: string;
  firstName: string;
  team: string;
  division: string;
  position: string;
  number: number;
  parentEmail: string;
} | null> {
  const supabase = config();
  if (!supabase || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  try {
    const response = await fetch(
      `${supabase.url}/rest/v1/registrations?id=eq.${encodeURIComponent(id)}&select=id,child_full_name,child_first_name,team,division,position,shirt_number,parent_email&limit=1`,
      { headers: supabaseHeaders(supabase.key), cache: "no-store" },
    );
    if (!response.ok) return null;
    const rows = (await response.json()) as {
      id?: string;
      child_full_name?: string;
      child_first_name?: string;
      team?: string;
      division?: string;
      position?: string;
      shirt_number?: number;
      parent_email?: string;
    }[];
    const row = rows[0];
    if (!row?.id || !row.child_full_name || !row.team || !row.parent_email) return null;
    return {
      id: row.id,
      fullName: row.child_full_name,
      firstName: row.child_first_name?.trim().split(/\s+/)[0] || row.child_full_name,
      team: row.team,
      division: row.division ?? "",
      position: row.position ?? "",
      number: row.shirt_number ?? 0,
      parentEmail: row.parent_email,
    };
  } catch {
    return null;
  }
}

export async function listPublicPlayers(): Promise<
  { source: "sample" } | { source: "registered"; players: PlayerProfile[] } | { source: "error" }
> {
  const supabase = config();
  if (!supabase) return { source: "sample" };

  try {
    const response = await fetch(
      `${supabase.url}/rest/v1/registrations?select=id,child_first_name,team,division,position,shirt_number&order=created_at.asc`,
      {
        headers: supabaseHeaders(supabase.key),
        cache: "no-store",
      },
    );
    if (!response.ok) {
      console.error("Player list failed", response.status);
      return { source: "error" };
    }
    const rows = (await response.json()) as RegistrationRow[];
    if (!Array.isArray(rows)) return { source: "error" };
    return {
      source: "registered",
      players: rows.flatMap((row) => {
        const player = publicPlayer(row);
        return player ? [player] : [];
      }),
    };
  } catch {
    return { source: "error" };
  }
}
