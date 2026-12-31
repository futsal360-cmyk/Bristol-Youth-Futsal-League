"use client";

import { useActionState, useState } from "react";
import { saveAdminPlayer } from "@/app/club/player-actions";
import type { ProfileEditState } from "@/app/account/actions";
import { fieldClass, okNoticeClass } from "@/components/stage-panel";
import { ageGroups, divisionLabel, leagueTables, registeredTeamName } from "@/data/demo";

const idle: ProfileEditState = { status: "idle", message: "", errors: {} };
const positions = ["Goalkeeper", "Outfielder"] as const;
const editorLabel = "block text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]";

function listedTeam(team: string, division?: string) {
  const official = registeredTeamName(team, division);
  for (const group of ageGroups) {
    if (leagueTables[group].some((row) => row.team === official)) return official;
  }
  return team;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="mt-2 block text-sm font-medium text-red-200">{message}</span>;
}

export function AdminPlayerEditor({
  player,
}: {
  player: {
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
}) {
  const [state, action, pending] = useActionState(saveAdminPlayer, idle);
  const [childName, setChildName] = useState(player.fullName);
  const [team, setTeam] = useState(listedTeam(player.team, player.division));
  const [position, setPosition] = useState(player.position === "Goalkeeper" ? "Goalkeeper" : "Outfielder");
  const [number, setNumber] = useState(String(player.number));
  const [parentName, setParentName] = useState(player.parentName);
  const [parentPhone, setParentPhone] = useState(player.parentPhone);
  const teamChoices = ageGroups.flatMap((group) => leagueTables[group].map((row) => row.team));
  const teamKnown = teamChoices.includes(team);

  return (
    <div className="basis-full">
      {state.message ? (
        <p
          aria-live="polite"
          className={
            state.status === "success"
              ? okNoticeClass
              : "mt-3 rounded-2xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm leading-6 text-red-100"
          }
        >
          {state.message}
        </p>
      ) : null}
      <details className="mt-3">
        <summary className="inline-flex cursor-pointer list-none text-sm font-semibold text-[var(--club,#f0b45a)] underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
          Edit
        </summary>
        <form action={action} onReset={(event) => event.preventDefault()} className="mt-4 grid gap-5 sm:grid-cols-2">
          <input type="hidden" name="playerId" value={player.id} />
          <p className="text-sm leading-6 text-white/70 sm:col-span-2">
            The public page shows the first name, team, position, and shirt number.
            {player.parentEmail ? ` Parent login: ${player.parentEmail}.` : ""} Changing the parent’s name or phone updates every player on that login.
          </p>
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
          <label className={editorLabel}>
            Parent name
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
            Parent phone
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
          <div className="sm:col-span-2">
            <button type="submit" disabled={pending} className="btn disabled:cursor-not-allowed">
              {pending ? "Saving…" : "Save player"}
            </button>
          </div>
        </form>
      </details>
    </div>
  );
}
