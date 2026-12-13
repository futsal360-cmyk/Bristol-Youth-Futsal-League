import type { Metadata } from "next";
import { FutsalShirt, isDevelopTeam, isFutsal360Team, kitBadge } from "@/components/futsal-shirt";
import { TeamName } from "@/components/team-name";
import { DivisionName } from "@/components/division-name";
import { ageGroups, leagueTables } from "@/data/demo";
import { wonPlayoffFinal } from "@/data/previous-season";
import { LeaguePage } from "@/components/page-band";
import { teamKit } from "@/data/team-kits";

export const metadata: Metadata = {
  title: "Teams",
  description: "Divisions and teams entered in the Bristol Youth Futsal League Winter League.",
};

export default function TeamsPage() {
  return (
    <LeaguePage>
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">
        Winter League
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">Teams</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-white/70">
        Thirty-nine sides across seven divisions, listed alphabetically.
      </p>
      <div className="mt-12 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
        {ageGroups.map((group) => (
          <div key={group}>
            <h2 className="text-2xl font-semibold text-white">
              <DivisionName division={group} />
            </h2>
            <ul className="mt-4 divide-y divide-line overflow-hidden card">
              {[...leagueTables[group]]
                .sort((a, b) => a.team.localeCompare(b.team, "en", { sensitivity: "base" }))
                .map((row) => {
                const kit = teamKit(row.team);
                const showShirt = Boolean(kit) || isFutsal360Team(row.team) || isDevelopTeam(row.team);
                return (
                  <li key={row.team} className="flex items-center justify-between gap-4 px-5 py-4 text-base font-semibold text-foreground">
                    <TeamName name={row.team} crestClassName="h-8 w-8" champion={wonPlayoffFinal(row.team)} />
                    {showShirt ? (
                      <FutsalShirt team={row.team} color={kit?.shirt ?? "#1a1a1a"} badge={kitBadge(row.team)} className="w-16 shrink-0" />
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </LeaguePage>
  );
}
