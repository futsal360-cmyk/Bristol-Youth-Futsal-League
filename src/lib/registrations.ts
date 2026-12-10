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

export function prepareRegistration(
  formData: FormData,
): { ok: true; registration: PreparedRegistration } | { ok: false; state: SignupState } {
  const errors: SignupState["errors"] = {};
  const parentName = text(formData, "parentName");
  const email = text(formData, "email").toLowerCase();
  const phone = text(formData, "phone").replace(/[^\d+]/g, "");
  const childName = text(formData, "childName");
  const team = text(formData, "team");
  const position = text(formData, "position");
  const numberText = text(formData, "number");
  const number = Number(numberText);
  const childParts = childName.split(" ");
  const division = teamDivision(team);

  if (parentName.length < 2 || parentName.length > 80) {
    errors.parentName = "Enter the parent or guardian’s name.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    errors.email = "Enter a valid email address.";
  }
  if (!/^\+?\d{10,15}$/.test(phone)) {
    errors.phone = "Enter a phone number, including the dialling code if it is not a UK number.";
  }
  if (childParts.length < 2 || childName.length > 80 || childParts.some((part) => part.length > 40)) {
    errors.childName = "Enter the child’s first and last name. Only the first name is shown publicly.";
  }
  if (!division) errors.team = "Choose the team this child will play for.";
  if (!isPosition(position)) errors.position = "Choose a position.";
  if (!Number.isInteger(number) || number < 1 || number > 99) {
    errors.number = "Choose a shirt number from 1 to 99.";
  }
  if (formData.get("consent") !== "yes") {
    errors.consent = "Confirm that the public page may show the child’s first name.";
  }

  if (Object.keys(errors).length > 0 || !division || !isPosition(position)) {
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
      parent_name: parentName,
      parent_email: email,
      parent_phone: phone,
      child_full_name: childName,
      child_first_name: childParts[0],
      team,
      division,
      position,
      shirt_number: number,
    },
  };
}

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
