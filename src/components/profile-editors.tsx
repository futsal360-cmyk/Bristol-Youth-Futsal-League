"use client";

import { useActionState, useState } from "react";
import { saveParentProfile, savePlayerProfile, type ProfileEditState } from "@/app/account/actions";
import { fieldClass, okNoticeClass } from "@/components/stage-panel";
import { ageGroups, divisionLabel, leagueTables, registeredTeamName } from "@/data/demo";

const idle: ProfileEditState = { status: "idle", message: "", errors: {} };
const positions = ["Goalkeeper", "Outfielder"] as const;
const editorLabel = "block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]";
const editorButtonClass = "btn h-10 px-4 text-sm sm:h-11 sm:px-5";
const cancelButtonClass =
  "inline-flex h-10 items-center justify-center rounded-full border border-white/20 px-4 text-sm font-semibold text-white transition hover:border-white/50 sm:h-11 sm:px-5";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="mt-2 block text-sm font-medium text-red-200">{message}</span>;
}

function Notice({ state }: { state: ProfileEditState }) {
  if (!state.message) return null;
  return (
    <p
      aria-live="polite"
      className={
        state.status === "success"
          ? okNoticeClass
          : "mt-5 rounded-2xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm leading-6 text-red-100"
      }
    >
      {state.message}
    </p>
  );
}

export function ParentDetailsEditor({ name, phone }: { name: string; phone: string }) {
  const [state, action, pending] = useActionState(saveParentProfile, idle);
  const [parentName, setParentName] = useState(name);
  const [parentPhone, setParentPhone] = useState(phone);
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button type="button" className={editorButtonClass} onClick={() => setOpen(true)}>
        Your details
      </button>
    );
  }

  return (
    <form action={action} onReset={(event) => event.preventDefault()} className="parent-panel w-full min-w-0">
      <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">Your details</h2>
      <p className="mt-1.5 text-sm leading-5 text-white/65 sm:mt-2 sm:leading-6">
        This updates the name on your account and the contact details stored with each player you have registered. Your email stays the one you sign in with.
      </p>
      <Notice state={state} />
      <div className="mt-4 grid gap-4 sm:mt-5 sm:grid-cols-2 sm:gap-5">
        <label className={editorLabel}>
          Name
          <input
            name="parentName"
            autoComplete="name"
            required
            maxLength={80}
            value={parentName}
            onChange={(event) => setParentName(event.target.value)}
            className={fieldClass}
          />
          <FieldError message={state.errors.parentName} />
        </label>
        <label className={editorLabel}>
          Phone
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            maxLength={20}
            value={parentPhone}
            onChange={(event) => setParentPhone(event.target.value)}
            className={fieldClass}
          />
          <FieldError message={state.errors.phone} />
        </label>
      </div>
      <div className="mt-5 flex flex-wrap gap-2 sm:mt-6 sm:gap-3">
        <button type="submit" disabled={pending} className="btn disabled:cursor-not-allowed">
          {pending ? "Saving…" : "Save your details"}
        </button>
        <button type="button" className={cancelButtonClass} onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function listedTeam(team: string, division?: string) {
  const official = registeredTeamName(team, division);
  for (const group of ageGroups) {
    if (leagueTables[group].some((row) => row.team === official)) return official;
  }
  return team;
}

export function PlayerProfileEditor({
  player,
}: {
  player: {
    id: string;
    fullName: string;
    firstName: string;
    team: string;
    division: string;
    position: string;
    number: number;
  };
}) {
  const [state, action, pending] = useActionState(savePlayerProfile, idle);
  const [childName, setChildName] = useState(player.fullName);
  const [team, setTeam] = useState(listedTeam(player.team, player.division));
  const [position, setPosition] = useState(player.position === "Goalkeeper" ? "Goalkeeper" : "Outfielder");
  const [number, setNumber] = useState(String(player.number));
  const teamChoices = ageGroups.flatMap((group) => leagueTables[group].map((row) => row.team));
  const teamKnown = teamChoices.includes(team);
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button type="button" className={editorButtonClass} onClick={() => setOpen(true)}>
        Edit Player Details
      </button>
    );
  }

  return (
    <form action={action} onReset={(event) => event.preventDefault()} className="parent-panel w-full min-w-0">
      <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">Edit {player.firstName || player.fullName}</h2>
      <p className="mt-1.5 text-sm leading-5 text-white/65 sm:mt-2 sm:leading-6">
        Change the name, team, position, or shirt number. The public players page shows the first name, team, position, and shirt number. The surname stays private.
      </p>
      <Notice state={state} />
      <input type="hidden" name="playerId" value={player.id} />
      <div className="mt-4 grid gap-4 sm:mt-5 sm:grid-cols-2 sm:gap-5">
        <label className={`${editorLabel} sm:col-span-2`}>
          Child’s full name
          <input
            name="childName"
            autoComplete="off"
            required
            maxLength={80}
            value={childName}
            onChange={(event) => setChildName(event.target.value)}
            className={fieldClass}
          />
          <FieldError message={state.errors.childName} />
        </label>
        <label className={editorLabel}>
          Team
          <select name="team" required value={team} onChange={(event) => setTeam(event.target.value)} className={fieldClass}>
            {teamKnown ? null : <option value={team}>{team}</option>}
            {ageGroups.map((group) => (
              <optgroup key={group} label={divisionLabel(group)}>
                {leagueTables[group].map((row) => (
                  <option key={`${group}-${row.team}`} value={row.team}>
                    {row.team}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <FieldError message={state.errors.team} />
        </label>
        <label className={editorLabel}>
          Position
          <select
            name="position"
            required
            value={position}
            onChange={(event) => setPosition(event.target.value === "Goalkeeper" ? "Goalkeeper" : "Outfielder")}
            className={fieldClass}
          >
            {positions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <FieldError message={state.errors.position} />
        </label>
        <label className={editorLabel}>
          Shirt number
          <input
            name="number"
            type="number"
            inputMode="numeric"
            min={1}
            max={99}
            required
            value={number}
            onChange={(event) => setNumber(event.target.value)}
            className={fieldClass}
          />
          <FieldError message={state.errors.number} />
        </label>
      </div>
      <div className="mt-5 flex flex-wrap gap-2 sm:mt-6 sm:gap-3">
        <button type="submit" disabled={pending} className="btn disabled:cursor-not-allowed">
          {pending ? "Saving…" : "Save player"}
        </button>
        <button type="button" className={cancelButtonClass} onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function ProfileEditActions({
  parent,
  player,
}: {
  parent: { name: string; phone: string };
  player: {
    id: string;
    fullName: string;
    firstName: string;
    team: string;
    division: string;
    position: string;
    number: number;
  };
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-start gap-2 sm:gap-3">
      <ParentDetailsEditor name={parent.name} phone={parent.phone} />
      <PlayerProfileEditor player={player} />
    </div>
  );
}
