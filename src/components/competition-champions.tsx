import { teamCrest } from "@/components/futsal-shirt";
import { ageGroups, type AgeGroup } from "@/data/demo";

type Champion = {
  season: string;
  team: string;
};

const winners: Partial<Record<AgeGroup, Champion[]>> = {
  U9: [{ season: "Autumn", team: "Bristol Manor Farm U10s" }],
  U12: [{ season: "Autumn", team: "Futsal 360 U11s" }],
};

export function CompetitionChampions() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8" aria-labelledby="champions-heading">
      <div className="overflow-hidden rounded-[2rem] bg-brand text-white shadow-[0_18px_40px_rgba(5,8,12,0.28)]">
        <div className="h-2 bg-warm" />
        <div className="px-6 py-8 sm:px-10 sm:py-10">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-warm">Honours</p>
          <h2 id="champions-heading" className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">
            Hall of Champions
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
            {ageGroups.map((division) => {
              const honours = winners[division] ?? [];
              return (
                <li key={division} className="flex min-h-36 flex-col rounded-2xl border-2 border-warm bg-white/10 px-3 py-4">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-warm">{division}</p>
                  {honours.length > 0 ? (
                    <ul className="mt-3 space-y-3">
                      {honours.map((honour) => {
                        const crest = teamCrest(honour.team);
                        return (
                          <li key={`${honour.season}-${honour.team}`}>
                            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-white/60">{honour.season}</p>
                            <p className="mt-1 flex items-start gap-2 text-sm font-black leading-5 tracking-tight">
                              {crest ? <img src={crest} alt="" className="h-7 w-7 shrink-0 object-contain" /> : null}
                              <span className="min-w-0">{honour.team}</span>
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="mt-auto pt-6 text-sm font-semibold text-white/55">Winner to be added</p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
