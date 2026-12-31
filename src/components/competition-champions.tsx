import { DivisionName } from "@/components/division-name";
import { teamCrest } from "@/components/futsal-shirt";
const winners: Record<string, string[]> = {
  "U9/10s": ["Bristol Futsal U10s"],
  U10s: ["Bristol Manor Farm U10s"],
  "U11 Gold": ["Futsal 360 U11s"],
  "U12s": ["Futsal 360 U11s"],
  "U12/13s Gold": ["Futsal 360 U13s"],
  "U12/13s Silver": ["Futsal 360 U12s"],
  "U15.16s": ["Futsal 360 U15s"],
};

const honourOrder = ["U9/10s", "U10s", "U11 Gold", "U12s", "U12/13s Gold", "U12/13s Silver", "U12/13s Bronze", "U15.16s"];

const honourDivisions = honourOrder.filter((division) => (winners[division]?.length ?? 0) > 0);

export function CompetitionChampions() {
  return (
      <div className="champions-panel relative h-full overflow-hidden rounded-[1.5rem] text-white">
        <div className="h-1.5 bg-gradient-to-r from-[#8a5a12] via-[#f0c14a] to-[#8a5a12]" />
        <div className="relative px-4 py-4 sm:px-6 sm:py-5">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-warm">Autumn League honours</p>
          <h2 id="champions-heading" className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
            Hall of Champions
          </h2>
          <ul className="mt-4 overflow-hidden rounded-xl border-2 border-warm">
            {honourDivisions.map((division) => {
              const honours = winners[division] ?? [];
              return (
                <li
                  key={division}
                  className="grid gap-0.5 border-t border-[#f0c14a]/25 bg-[#f0c14a]/10 px-3 py-2 first:border-t-0 sm:grid-cols-[8rem_1fr] sm:items-center sm:gap-4 sm:px-4 sm:py-2"
                >
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-warm">
                    <DivisionName division={division} />
                  </p>
                  <ul className="space-y-1">
                    {honours.map((team) => {
                      const crest = teamCrest(team);
                      return (
                        <li key={team} className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="flex items-center gap-1.5 text-base font-black tracking-tight sm:text-lg">
                            {crest ? <img src={crest} alt="" width={24} height={24} className="h-6 w-6 shrink-0 object-contain" /> : null}
                            <span>{team}</span>
                            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" role="img" aria-label="Champions">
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
                </li>
              );
            })}
          </ul>
        </div>
      </div>
  );
}
