import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PlayerProfilePanel } from "@/components/player-profile";
import { TeamName } from "@/components/team-name";
import { WatchCamera } from "@/components/watch-camera";
import { isDevelopTeam, isFutsal360Team } from "@/components/futsal-shirt";

import {
  players,
  leagueShirtColor,
  type FormResult,
  type PlayerProfile,
} from "@/data/players";
import { veoUrlFor } from "@/data/match-videos";
import { previousResultsForTeams, previousPositionsForTeams, previousSeason } from "@/data/previous-season";
import { listPublicPlayers } from "@/lib/registrations";
import { playersForParent, readParentSession } from "@/lib/parents";
import { playersForTeams, readClubSession } from "@/lib/clubs";

export const metadata: Metadata = {
  title: "Player profile",
  description: "Season stats, kit information, and match context for a player.",
};

function scoreLabel({
  note,
  homeScore,
  awayScore,
}: {
  note: string;
  homeScore: number | null;
  awayScore: number | null;
}) {
  if (note === "cancelled") return "Cancelled";
  if (note === "home-walkover") return `Walkover`;
  if (note === "away-walkover") return `Walkover`;
  if (typeof homeScore !== "number" || typeof awayScore !== "number") return "—";
  return `${homeScore}–${awayScore}`;
}

function scoreOutcomeForTeam(team: string, result: { home: string; away: string; homeScore: number | null; awayScore: number | null; note: string }) {
  if (result.note !== "score") return null;
  if (typeof result.homeScore !== "number" || typeof result.awayScore !== "number") return null;

  if (result.home === team) {
    if (result.homeScore > result.awayScore) return "W" as const;
    if (result.homeScore < result.awayScore) return "L" as const;
    return "D" as const;
  }
  if (result.away === team) {
    if (result.awayScore > result.homeScore) return "W" as const;
    if (result.awayScore < result.homeScore) return "L" as const;
    return "D" as const;
  }
  return null;
}

function formFromTeamResults(team: string, results: Array<{ home: string; away: string; homeScore: number | null; awayScore: number | null; note: string }>) {
  const derived: FormResult[] = [];
  for (const result of results) {
    const outcome = scoreOutcomeForTeam(team, result);
    if (outcome) derived.push(outcome);
    if (derived.length >= 5) break;
  }
  return derived;
}

function kitSummary(player: PlayerProfile) {
  if (isFutsal360Team(player.team)) return "Futsal 360 purple & gold kit";
  if (isDevelopTeam(player.team)) return "Develop kit";

  // Registered players default to the league’s plain shirt colour until their club confirms kit colours.
  const pending = player.shirtColor.toLowerCase() === leagueShirtColor.toLowerCase();
  return pending ? "Kit colours pending confirmation" : `Club kit (colour ${player.shirtColor})`;
}

export default async function PlayerDetailPage({ params }: { params: { playerId: string } }) {
  const { playerId } = params;

  const directory = await listPublicPlayers();
  if (directory.source === "error") {
    redirect("/players");
  }

  const resolved: PlayerProfile | null =
    directory.source === "sample"
      ? players.find((p) => p.id === playerId) ?? null
      : directory.players.find((p) => p.id === playerId) ?? null;
  if (!resolved) redirect("/players");

  const [club, parent] = await Promise.all([readClubSession(), readParentSession()]);

  let displayFullName: string | null = null;
  let memberCanWatchVeo = false;

  if (club) {
    const clubPlayers = await playersForTeams(club.teams, club.approved);
    const clubPlayer = clubPlayers?.find((p) => p.id === playerId) ?? null;
    if (clubPlayer) {
      displayFullName = clubPlayer.fullName;
      memberCanWatchVeo = true;
    }
  } else if (parent) {
    const parentPlayers = await playersForParent(parent.email);
    const parentPlayer = parentPlayers?.find((p) => p.id === playerId) ?? null;
    if (parentPlayer) {
      displayFullName = parentPlayer.fullName;
      memberCanWatchVeo = true;
    }
  }

  const registered = directory.source === "registered";
  const allResultsForTeam = previousResultsForTeams([resolved.team]);
  const recentResults = allResultsForTeam.slice(0, 6);
  const derivedForm = formFromTeamResults(resolved.team, allResultsForTeam);
  const profileForPanel: PlayerProfile = {
    ...resolved,
    // For real registered players, `form` is empty until stats are added.
    // This profile adds match context using published Autumn League results.
    form: resolved.form.length > 0 ? resolved.form : derivedForm,
  };

  const tablePositions = previousPositionsForTeams([resolved.team]);
  const tablePosition = tablePositions[0];

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Player profile</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">
            {displayFullName ?? resolved.name}
          </h1>
          <p className="mt-3 text-base leading-7 text-muted">
            {resolved.position}. {resolved.division} · {resolved.number}
          </p>
          {memberCanWatchVeo ? (
            <p className="mt-2 text-sm font-semibold text-brand">Signed-in access: Veo recordings unlocked</p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/players"
            className="inline-flex h-11 items-center justify-center rounded-full border border-line px-5 text-sm font-semibold text-brand transition hover:border-brand"
          >
            Back to players
          </Link>
        </div>
      </div>

      <div className="mt-10">
        <PlayerProfilePanel player={profileForPanel} registered={registered} />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-[1.75rem] border border-line bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-deep">Kit & team</p>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-soft px-4 py-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Team</dt>
              <dd className="mt-2 text-sm font-semibold text-brand">
                <TeamName name={resolved.team} />
              </dd>
            </div>
            <div className="rounded-2xl bg-soft px-4 py-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Division</dt>
              <dd className="mt-2 text-sm font-semibold text-brand">{resolved.division}</dd>
            </div>
            <div className="rounded-2xl bg-soft px-4 py-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Position</dt>
              <dd className="mt-2 text-sm font-semibold text-brand">{resolved.position}</dd>
            </div>
            <div className="rounded-2xl bg-soft px-4 py-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Kit</dt>
              <dd className="mt-2 text-sm font-semibold text-brand">
                {kitSummary(resolved)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-[1.75rem] border border-line bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-deep">{previousSeason.name}</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-brand">Match context</h2>
          {tablePosition ? (
            <p className="mt-3 text-base leading-7 text-muted">
              Latest Autumn League table position for <TeamName name={resolved.team} />:{" "}
              <span className="font-semibold text-foreground">{tablePosition.position}</span>.
            </p>
          ) : (
            <p className="mt-3 text-base leading-7 text-muted">No published Autumn League table match was found for this team.</p>
          )}

          {recentResults.length === 0 ? (
            <p className="mt-6 text-sm leading-6 text-muted">No recorded matches have been linked for this player’s team yet.</p>
          ) : (
            <ul className="mt-6 overflow-hidden rounded-3xl border border-line bg-white">
              {recentResults.map((result) => {
                const watchUrl = veoUrlFor(result.id);
                const videoHref = watchUrl && memberCanWatchVeo ? watchUrl : null;
                const score = scoreLabel({
                  note: result.note,
                  homeScore: result.homeScore,
                  awayScore: result.awayScore,
                });

                return (
                  <li
                    key={result.id}
                    className="grid gap-3 border-t border-line px-5 py-4 first:border-t-0 sm:grid-cols-[8rem_1fr_auto_1fr] sm:items-center"
                  >
                    <p className="text-sm text-muted">
                      {result.displayDate}
                      <span className="block">{result.time}</span>
                    </p>
                    <p className="font-semibold text-brand sm:text-right">
                      <TeamName name={result.home} className="sm:flex-row-reverse" />
                    </p>
                    <div className="flex flex-col items-start gap-2 sm:items-center">
                      {watchUrl ? <WatchCamera href={videoHref} home={result.home} away={result.away} /> : null}
                      <p className="w-fit rounded-2xl bg-brand px-3 py-2 text-center text-sm font-semibold text-white">
                        {score}
                      </p>
                    </div>
                    <p className="font-semibold text-brand">
                      <TeamName name={result.away} />
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

