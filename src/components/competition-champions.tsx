import { TeamName } from "@/components/team-name";

const champions = [
  { competition: "Autumn Under 9/10s", team: "Bristol Manor Farm U10s" },
  { competition: "Autumn Under 12s", team: "Futsal 360 U11s" },
] as const;

export function CompetitionChampions() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8" aria-labelledby="champions-heading">
      <div className="overflow-hidden rounded-[2rem] bg-brand text-white shadow-[0_18px_40px_rgba(5,8,12,0.28)]">
        <div className="h-2 bg-warm" />
        <div className="px-6 py-8 sm:px-10 sm:py-10">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-warm">Honours</p>
          <h2 id="champions-heading" className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">
            Competition Champions
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {champions.map((champion) => (
              <li key={champion.competition} className="rounded-2xl border-2 border-warm bg-white/10 px-5 py-6">
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-warm">{champion.competition}</p>
                <p className="mt-4 text-2xl font-black tracking-tight sm:text-3xl">
                  <TeamName name={champion.team} crestClassName="h-12 w-12" />
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
