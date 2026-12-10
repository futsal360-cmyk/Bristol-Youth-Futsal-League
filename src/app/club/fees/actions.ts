"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { fixturesForTeams, teamNamesForLookup } from "@/data/demo";
import { loadUpcomingFixtures } from "@/data/fixture-sheet";
import { isSiteAdmin, readClubSession } from "@/lib/clubs";
import { loadPaidMatchFees, matchBills, matchDateValue, officialTeam, teamPaysMatchFee } from "@/lib/match-fees";
import { startMatchFeePayment } from "@/lib/payments";

export async function payMatchFee(formData: FormData) {
  const club = await readClubSession();
  if (!club) redirect("/login");
  const team = officialTeam(String(formData.get("team") ?? ""));
  const date = String(formData.get("date") ?? "").trim();
  if (!team || !teamPaysMatchFee(team) || matchDateValue(date) === null) redirect("/club?fee=invalid");
  const allowed = new Set(teamNamesForLookup(club.teams));
  if (!allowed.has(team) && !isSiteAdmin(club)) redirect("/club?fee=invalid");

  const { fixtures } = await loadUpcomingFixtures();
  const paid = await loadPaidMatchFees();
  const bill = matchBills([team], fixturesForTeams([team], fixtures), paid).find((item) => item.team === team && item.date === date);
  if (!bill) redirect("/club?fee=invalid");
  if (bill.paid) redirect("/club?fee=paid");

  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "https";
  if (!host) redirect("/club?fee=unavailable");
  const started = await startMatchFeePayment({ team, date, email: club.email, origin: `${proto}://${host}` });
  if (!started.ok) redirect(started.reason === "unavailable" ? "/club?fee=unavailable" : "/club?fee=error");
  redirect(started.url);
}
