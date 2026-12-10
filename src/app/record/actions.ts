"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { loadRecordedResults, playersOnTeam } from "@/data/result-sheet";
import { saveLineup } from "@/lib/lineups";
import { listPublicPlayers } from "@/lib/registrations";

export async function saveMatchSquad(formData: FormData) {
  const key = String(formData.get("key") ?? "");
  const results = await loadRecordedResults();
  const result = results.find((item) => item.key === key);
  if (!result) redirect("/record?saved=0");

  const directory = await listPublicPlayers();
  const players = directory.source === "registered" ? directory.players : [];
  const homeIds = new Set(playersOnTeam(players, result.home).map((player) => player.id));
  const awayIds = new Set(playersOnTeam(players, result.away).map((player) => player.id));
  const home = formData.getAll("home").map(String).filter((id) => homeIds.has(id));
  const away = formData.getAll("away").map(String).filter((id) => awayIds.has(id));
  const saved = await saveLineup(key, { home, away });
  if (!saved) redirect("/record?saved=0");

  revalidatePath("/");
  revalidatePath("/record");
  revalidatePath("/players");
  revalidatePath("/account");
  revalidatePath("/stats");
  redirect("/record?saved=1");
}
