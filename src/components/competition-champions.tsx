import { DivisionName } from "@/components/division-name";
import { teamCrest } from "@/components/futsal-shirt";
import { ageGroups } from "@/data/demo";

type Champion = {
  season: string;
  team: string;
};

const winners: Record<string, Champion[]> = {
  U10s: [{ season: "Autumn", team: "Bristol Manor Farm U10s" }],
  U12: [{ season: "Autumn", team: "Futsal 360 U11s" }],
  "U12/13s Gold": [{ season: "Autumn", team: "Futsal 360 U13s" }],
};

const honourDivisions = [...ageGroups, "U12"];

export function CompetitionChampions() {
  return (
      <div className="champions-panel relative h-full overflow-hidden rounded-[2rem] text-white">
        <div className="h-2 bg-gradient-to-r from-[#8a5a12] via-[#f0c14a] to-[#8a5a12]" />
        <div className="relative px-6 py-8 sm:px-10 sm:py-10">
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
                  className={`grid gap-2 border-t border-[#f0c14a]/25 px-4 py-4 first:border-t-0 sm:grid-cols-[9rem_1fr] sm:items-center sm:gap-6 sm:px-6 ${honours.length > 0 ? "bg-[#f0c14a]/10" : ""}`}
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
                              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" role="img" aria-label="Champions">
                                <path
                                  fill="#f0c14a"
                                  d="M7 3h10v2h3.2A2.8 2.8 0 0 1 18 9.6 6.2 6.2 0 0 1 13.2 14H13a4 4 0 0 1-2 .8V17h4v2H9v-2h4v-2.2A4 4 0 0 1 11 14h-.2A6.2 6.2 0 0 1 6 9.6 2.8 2.8 0 0 1 3.8 5H7V3zm0 4H5.5A1.2 1.2 0 0 0 6.6 8.4c.3.5.7.8 1.2 1 .1-.7.2-1.5.2-2.4zm10 0c0 .9.1 1.7.2 2.4.5-.2.9-.5 1.2-1A1.2 1.2 0 0 0 18.5 7H17z"
                                />
                              </svg>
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
  );
}
