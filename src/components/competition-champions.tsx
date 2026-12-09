import { TeamName } from "@/components/team-name";

const champions = [
  { competition: "Autumn Under 9/10s", team: "Bristol Manor Farm U10s" },
  { competition: "Autumn Under 12s", team: "Futsal 360 U11s" },
] as const;

export function CompetitionChampions() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8" aria-labelledby="champions-heading">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Honours</p>
      <h2 id="champions-heading" className="mt-3 text-2xl font-semibold tracking-tight text-brand sm:text-3xl">
        Competition Champions
      </h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {champions.map((champion) => (
          <li key={champion.competition} className="rounded-3xl border border-line bg-white px-5 py-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-deep">{champion.competition}</p>
            <p className="mt-3 text-lg font-semibold text-brand">
              <TeamName name={champion.team} crestClassName="h-8 w-8" />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
