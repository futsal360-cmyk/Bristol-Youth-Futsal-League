import { DivisionName } from "@/components/division-name";
import { teamCrest } from "@/components/futsal-shirt";
import { ageGroups } from "@/data/demo";

type Champion = {
  season: string;
  team: string;
};

const winners: Record<string, Champion[]> = {
  "U9/10s": [{ season: "Autumn", team: "Bristol Manor Farm U10s" }],
  U12: [{ season: "Autumn", team: "Futsal 360 U11s" }],
};

const honourDivisions = [...ageGroups, "U12"];

export function CompetitionChampions() {
  return (
    <section className="band-a" aria-labelledby="champions-heading">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="overflow-hidden rounded-[2rem] bg-brand text-white shadow-[0_18px_40px_rgba(5,8,12,0.28)]">
        <div className="h-2 bg-warm" />
        <div className="px-6 py-8 sm:px-10 sm:py-10">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-warm">Honours</p>
          <h2 id="champions-heading" className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">
            Hall of Champions
          </h2>
          <ul className="mt-8 overflow-hidden rounded-2xl border-2 border-warm">
            {honourDivisions.map((division) => {
              const honours = winners[division] ?? [];
              return (
                <li
                  key={division}
                  className="grid gap-2 border-t border-warm/40 px-4 py-4 first:border-t-0 sm:grid-cols-[9rem_1fr] sm:items-center sm:gap-6 sm:px-6"
                >
                  <p className="text-sm font-bold uppercase tracking-[0.16em] text-warm">
                    <DivisionName division={division} />
                  </p>
                  {honours.length > 0 ? (
                    <ul className="space-y-3">
                      {honours.map((honour) => {
                        const crest = teamCrest(honour.team);
                        return (
                          <li key={`${honour.season}-${honour.team}`} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">{honour.season}</span>
                            <span className="flex items-center gap-2 text-lg font-black tracking-tight">
                              {crest ? <img src={crest} alt="" className="h-8 w-8 shrink-0 object-contain" /> : null}
                              <span>{honour.team}</span>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="text-base font-semibold text-white/55">Winner to be added</p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      </div>
    </section>
  );
}
