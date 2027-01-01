"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fixtureRecordKey, loadUpcomingFixtures } from "@/data/fixture-sheet";
import { loadRecordedResults, playersOnTeam, type SheetResult } from "@/data/result-sheet";
import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { veoMatchUrl } from "@/data/match-videos";
import { clubCanEnterMatch, clubEditWindowOpen } from "@/lib/match-entry";
import { confirmLineup, lineupIsPublished, loadLineups, saveLineup, type SavedScore } from "@/lib/lineups";
import { listPublicPlayers } from "@/lib/registrations";

export async function saveMatchSquad(formData: FormData) {
  const club = await readClubSession();
  if (!club) redirect(String(formData.get("returnTo") ?? "") === "/club/match" ? "/login" : "/login/coach");
  const admin = isLeagueAdmin(club);
  const key = String(formData.get("key") ?? "");
  const returnTo = safeReturn(String(formData.get("returnTo") ?? ""), admin);
  const sides = await squadSides(key);
  if (!sides || !clubCanEnterMatch(club, sides.home, sides.away)) redirect(failHref(returnTo, key, "0"));
  if (!admin && (await clubLocked(key, sides))) redirect(`${returnTo}?game=${encodeURIComponent(key)}&saved=locked`);
  if (!admin && !clubEditWindowOpen(sides.date)) redirect(`${returnTo}?game=${encodeURIComponent(key)}&saved=window`);

  const directory = await listPublicPlayers();
  const players = directory.source === "registered" ? directory.players : [];
  const homeIds = new Set(playersOnTeam(players, sides.home).map((player) => player.id));
  const awayIds = new Set(playersOnTeam(players, sides.away).map((player) => player.id));
  const home = formData.getAll("home").map(String).filter((id) => homeIds.has(id));
  const away = formData.getAll("away").map(String).filter((id) => awayIds.has(id));
  const score = readScore(formData);
  if (score === "invalid" || (!admin && !score)) redirect(failHref(returnTo, key, "0"));

  const previous = (await loadLineups())[key];
  let veo = previous?.veo;
  if (admin) {
    const veoText = String(formData.get("veo") ?? "").trim();
    veo = veoText ? veoMatchUrl(veoText) ?? undefined : undefined;
    if (veoText && !veo) redirect(failHref(returnTo, key, "veo"));
  }

  const saved = await saveLineup(key, {
    home,
    away,
    ...(score ? { score } : previous?.score && !admin ? { score: previous.score } : {}),
    ...(veo ? { veo } : {}),
    ...(admin
      ? score
        ? { confirmed: true }
        : previous?.confirmed === true || previous?.confirmed === false
          ? { confirmed: previous.confirmed }
          : {}
      : { confirmed: false }),
  });
  if (!saved) redirect(failHref(returnTo, key, "0"));

  revalidateMatchPages(admin && Boolean(score));
  redirect(`${returnTo}?game=${encodeURIComponent(key)}&saved=1`);
}

export async function confirmMatchResult(formData: FormData) {
  const club = await readClubSession();
  if (!isLeagueAdmin(club)) redirect("/login/coach");
  const key = String(formData.get("key") ?? "");
  const returnTo = safeReturn(String(formData.get("returnTo") ?? ""), true);
  const sides = await squadSides(key);
  if (!sides) redirect(failHref(returnTo, key, "0"));
  const confirmed = await confirmLineup(key);
  if (!confirmed) redirect(failHref(returnTo, key, "0"));
  revalidateMatchPages(true);
  redirect(`${returnTo}?game=${encodeURIComponent(key)}&saved=confirmed`);
}

function readScore(formData: FormData): SavedScore | undefined | "invalid" {
  const homeText = String(formData.get("homeScore") ?? "").trim();
  const awayText = String(formData.get("awayScore") ?? "").trim();
  if (!homeText && !awayText) return undefined;
  const home = Number(homeText);
  const away = Number(awayText);
  if (!Number.isInteger(home) || !Number.isInteger(away) || home < 0 || away < 0 || home > 99 || away > 99) return "invalid";
  return {
    home,
    away,
    mvp: String(formData.get("mvp") ?? "").trim().replace(/\s+/g, " ").slice(0, 40),
    homeScorers: String(formData.get("homeScorers") ?? "").trim().replace(/\s+/g, " ").slice(0, 200),
    awayScorers: String(formData.get("awayScorers") ?? "").trim().replace(/\s+/g, " ").slice(0, 200),
  };
}

async function squadSides(key: string) {
  if (key.startsWith("fixture|")) {
    const { fixtures } = await loadUpcomingFixtures();
    const fixture = fixtures.find((item) => fixtureRecordKey(item) === key);
    return fixture && !fixture.cancelled ? { home: fixture.home, away: fixture.away, date: fixture.date } : null;
  }
  const result = (await loadRecordedResults()).find((item) => item.key === key);
  return result ? { home: result.home, away: result.away, date: result.displayDate } : null;
}

async function clubLocked(key: string, sides: { home: string; away: string; date: string }) {
  const [lineups, results] = await Promise.all([loadLineups(), loadRecordedResults()]);
  const saved = lineups[key];
  if (saved?.confirmed === false) return false;
  if (saved?.confirmed === true || lineupIsPublished(saved)) return true;
  return results.some((result) => result.key === key || sameSides(result, sides));
}

function sameSides(result: SheetResult, sides: { home: string; away: string; date: string }) {
  if (result.displayDate !== sides.date) return false;
  return (
    (result.home === sides.home && result.away === sides.away) ||
    (result.home === sides.away && result.away === sides.home)
  );
}

function safeReturn(value: string, admin: boolean) {
  if (value === "/club/match" || value === "/record") return value;
  return admin ? "/record" : "/club/match";
}

function failHref(returnTo: string, key: string, flag: string) {
  return `${returnTo}?game=${encodeURIComponent(key)}&saved=${flag}`;
}

function revalidateMatchPages(published: boolean) {
  revalidatePath("/record");
  revalidatePath("/club");
  revalidatePath("/club/match");
  if (!published) return;
  revalidatePath("/");
  revalidatePath("/fixtures");
  revalidatePath("/results");
  revalidatePath("/league-tables");
  revalidatePath("/players");
  revalidatePath("/account");
  revalidatePath("/stats");
}
