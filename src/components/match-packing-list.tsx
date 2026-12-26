import { matchRatingColor, matchRatingText } from "@/data/senior-ratings";
import type { SeniorMatch } from "@/data/senior-profiles";

function signed(value: number, digits: number) {
  const text = Math.abs(value).toFixed(digits);
  if (value > 0 || value === 0) return `+${text}`;
  return `-${text}`;
}

function heatClass(value: number) {
  if (value >= 0.1) return "bg-[#2f9e44] text-white";
  if (value <= -0.1) return "bg-[#d64545] text-white";
  return "bg-white/10 text-white";
}

function bandClass(value: number) {
  if (value >= 5) return "bg-[#2f9e44] text-white";
  if (value >= 1.5) return "bg-[#74c06a] text-[#10210f]";
  if (value >= -1.5) return "bg-[#e6c15a] text-[#2a2208]";
  if (value >= -5) return "bg-[#e08a3c] text-[#2a1606]";
  return "bg-[#d64545] text-white";
}

export function MatchPackingList({
  matches,
  columns,
  average = null,
  digits = 1,
  tone = "heat",
}: {
  matches: readonly Pick<SeniorMatch, "opponent" | "values" | "rating">[];
  columns: readonly string[];
  average?: number | null;
  digits?: number;
  tone?: "heat" | "bands";
}) {
  const valueClass = tone === "bands" ? bandClass : heatClass;

  return (
    <>
      <ul className="mt-4 grid gap-2 md:hidden">
        {matches.map((match, matchIndex) => (
          <li key={`${match.opponent}-${matchIndex}`} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-3">
            <div className="flex items-start justify-between gap-3">
              <p className="min-w-0 break-words text-sm font-semibold text-white">{match.opponent}</p>
              <p
                className="shrink-0 text-lg font-black tabular-nums"
                style={{ color: match.rating == null ? "#9aa6b6" : matchRatingColor(match.rating) }}
              >
                {match.rating == null ? "—" : matchRatingText(match.rating)}
              </p>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2">
              {columns.map((column, index) => {
                const value = match.values[index];
                return (
                  <div key={`${match.opponent}-${column}`} className="rounded-xl bg-black/25 px-2.5 py-2">
                    <dt className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#c9d4e0]">{column}</dt>
                    <dd className="mt-1">
                      {value === undefined ? (
                        <span className="text-sm font-bold text-[#9aa6b6]">—</span>
                      ) : (
                        <span className={`inline-flex min-w-[3.4rem] items-center justify-center rounded-lg px-2 py-1 text-sm font-bold tabular-nums ${valueClass(value)}`}>
                          {signed(value, digits)}
                        </span>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </li>
        ))}
        {average != null ? (
          <li className="flex items-center justify-between gap-3 rounded-2xl border border-[#e8b84a]/35 bg-[#e8b84a]/10 px-3 py-3">
            <p className="text-sm font-bold text-[#f3d48a]">Average</p>
            <p className="text-lg font-black tabular-nums" style={{ color: matchRatingColor(average) }}>
              {matchRatingText(average)}
            </p>
          </li>
        ) : null}
      </ul>
      <div className="mt-4 hidden overflow-x-auto md:block">
        <table className="w-full min-w-[36rem] border-collapse text-center text-sm">
          <thead>
            <tr className="text-[0.65rem] uppercase tracking-[0.12em] text-[#8ea0b5]">
              <th scope="col" className="pb-2 pr-3 text-left font-bold">
                Opponent
              </th>
              <th scope="col" className="px-1.5 pb-2 font-bold">
                Rating
              </th>
              {columns.map((column) => (
                <th key={column} scope="col" className="px-1.5 pb-2 font-bold">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matches.map((match, matchIndex) => (
              <tr key={`${match.opponent}-${matchIndex}`}>
                <th scope="row" className="py-1.5 pr-3 text-left text-sm font-semibold text-white">
                  {match.opponent}
                </th>
                <td className="p-1">
                  <span
                    className="flex h-10 items-center justify-center rounded-xl bg-black/35 text-base font-black tabular-nums"
                    style={{ color: match.rating == null ? "#9aa6b6" : matchRatingColor(match.rating) }}
                  >
                    {match.rating == null ? "—" : matchRatingText(match.rating)}
                  </span>
                </td>
                {columns.map((column, index) => {
                  const value = match.values[index];
                  return (
                    <td key={`${match.opponent}-${column}`} className="p-1">
                      {value === undefined ? (
                        <span className="flex h-10 items-center justify-center rounded-xl bg-black/25 text-[#9aa6b6]">—</span>
                      ) : (
                        <span className={`flex h-10 items-center justify-center rounded-xl font-bold tabular-nums ${valueClass(value)}`}>
                          {signed(value, digits)}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            {average != null ? (
              <tr>
                <th scope="row" className="py-2 pr-3 text-left text-sm font-bold text-[#f3d48a]">
                  Average
                </th>
                <td className="p-1">
                  <span
                    className="flex h-10 items-center justify-center rounded-xl bg-black/35 text-base font-black tabular-nums"
                    style={{ color: matchRatingColor(average) }}
                  >
                    {matchRatingText(average)}
                  </span>
                </td>
                {columns.map((column) => (
                  <td key={`average-${column}`} />
                ))}
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
