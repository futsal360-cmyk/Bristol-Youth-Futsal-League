"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fixtureRecordKey, loadUpcomingFixtures } from "@/data/fixture-sheet";
import { loadRecordedResults, playersOnTeam } from "@/data/result-sheet";
import { isSiteAdmin, readClubSession } from "@/lib/clubs";
import { saveLineup } from "@/lib/lineups";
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
  const saved = await saveLineup(key, { home, away });
  if (!saved) redirect(`/record?game=${encodeURIComponent(key)}&saved=0`);

  revalidatePath("/");
  revalidatePath("/record");
  revalidatePath("/fixtures");
  revalidatePath("/results");
  revalidatePath("/players");
  revalidatePath("/account");
  revalidatePath("/club");
  revalidatePath("/stats");
  redirect(`/record?game=${encodeURIComponent(key)}&saved=1`);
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
