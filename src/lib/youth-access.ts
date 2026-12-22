import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { readSeniorAccess, readSeniorSession } from "@/lib/seniors";

export async function readYouthAdmin() {
  const [senior, club, signedInHere] = await Promise.all([readSeniorAccess(), readClubSession(), readSeniorSession()]);
  const email = [senior?.email, club?.email].find((value) => value && isLeagueAdmin({ email: value }));
  if (!email) return null;
  return { email, signedInHere: Boolean(signedInHere) };
}
