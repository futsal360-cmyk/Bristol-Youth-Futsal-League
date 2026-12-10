"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fixtureRecordKey, loadUpcomingFixtures } from "@/data/fixture-sheet";
import { loadRecordedResults, playersOnTeam } from "@/data/result-sheet";
import { isSiteAdmin, readClubSession } from "@/lib/clubs";
import { veoMatchUrl } from "@/data/match-videos";
import { saveLineup, type SavedScore } from "@/lib/lineups";
import { listPublicPlayers } from "@/lib/registrations";

export async function saveMatchSquad(formData: FormData) {
  if (!isSiteAdmin(await readClubSession())) redirect("/login/coach");
  const key = String(formData.get("key") ?? "");
  const sides = await squadSides(key);
  if (!sides) redirect("/record?saved=0");

  const directory = await listPublicPlayers();
  const players = directory.source === "registered" ? directory.players : [];
  const homeIds = new Set(playersOnTeam(players, sides.home).map((player) => player.id));
  const awayIds = new Set(playersOnTeam(players, sides.away).map((player) => player.id));
  const home = formData.getAll("home").map(String).filter((id) => homeIds.has(id));
  const away = formData.getAll("away").map(String).filter((id) => awayIds.has(id));
  const score = readScore(formData);
  if (score === "invalid") redirect(`/record?game=${encodeURIComponent(key)}&saved=0`);
  const veoText = String(formData.get("veo") ?? "").trim();
  const veo = veoText ? veoMatchUrl(veoText) : null;
  if (veoText && !veo) redirect(`/record?game=${encodeURIComponent(key)}&saved=veo`);
  const saved = await saveLineup(key, {
    home,
    away,
    ...(score ? { score } : {}),
    ...(veo ? { veo } : {}),
  });
  if (!saved) redirect(`/record?game=${encodeURIComponent(key)}&saved=0`);

  revalidatePath("/");
  revalidatePath("/record");
  revalidatePath("/fixtures");
  revalidatePath("/results");
  revalidatePath("/league-tables");
  revalidatePath("/players");
  revalidatePath("/account");
  revalidatePath("/club");
  revalidatePath("/stats");
  redirect(`/record?game=${encodeURIComponent(key)}&saved=1`);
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
    return fixture ? { home: fixture.home, away: fixture.away } : null;
  }
  const result = (await loadRecordedResults()).find((item) => item.key === key);
  return result ? { home: result.home, away: result.away } : null;
}
