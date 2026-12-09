import type { SeniorProfile } from "@/data/senior-profiles";
import type { FullTimeRecord } from "@/lib/fulltime";
import type { NationalLeagueRecord } from "@/lib/national-league";

function points(value: number) {
  return value.toFixed(2);
}

function signed(value: number) {
  const text = Math.abs(value).toFixed(2);
  if (value > 0 || value === 0) return `+${text}`;
  return `-${text}`;
}

function tone(value: number) {
  if (value >= 5) return "bg-[#2f9e44] text-white";
  if (value >= 1.5) return "bg-[#74c06a] text-[#10210f]";
  if (value >= -1.5) return "bg-[#e6c15a] text-[#2a2208]";
  if (value >= -5) return "bg-[#e08a3c] text-[#2a1606]";
  return "bg-[#d64545] text-white";
}

function favourable(player: number, average: number, lowerIsBetter?: boolean) {
  return lowerIsBetter ? average - player : player - average;
}

export function ManagerProfile({
  profile,
  record,
  recordUnavailable,
  league,
  leagueUnavailable,
}: {
  profile: SeniorProfile;
  record: FullTimeRecord | null;
  recordUnavailable: boolean;
  league: NationalLeagueRecord | null;
  leagueUnavailable: boolean;
}) {
  const strengths = profile.differences.filter((row) => row.value >= 1).sort((a, b) => b.value - a.value);
  const weaknesses = profile.differences.filter((row) => row.value <= -1).sort((a, b) => a.value - b.value);
  const season = seasonTiles(record);
  const leagueLines =
    league?.lines.filter((line) =>
      [line.appearances, line.goals, line.yellowCards, line.secondYellows, line.straightReds].some((value) => value > 0),
    ) ?? [];

  return (
    <article className="mt-8 overflow-hidden rounded-lg border border-[#2a3344] bg-[#10151d] text-[#e7edf4]">
      <header className="grid gap-6 border-b border-[#2a3344] bg-[#18202c] p-5 sm:grid-cols-[15rem_1fr] sm:p-6">
        {profile.image ? (
          <div className="flex items-end justify-center bg-[#f4f6f8]">
            <img src={profile.image} alt="" className="h-72 w-full object-contain object-bottom" />
          </div>
        ) : null}
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#e8b84a]">Futsal 360 · Seniors</p>
          <h1 className="mt-2 text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">{profile.name}</h1>
          <p className="mt-3 text-sm font-semibold text-[#9aa6b6]">Outfield · Points per 20 minutes</p>
          <p className="mt-4 max-w-xl text-sm leading-6 text-[#c5d0dc]">{profile.summary}</p>
          {season ? (
            <dl className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {season.map(([label, value]) => (
                <div key={label} className="border border-[#2a3344] bg-[#10151d] px-3 py-2">
                  <dt className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[#9aa6b6]">{label}</dt>
                  <dd className="mt-1 text-2xl font-black tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {recordUnavailable ? (
            <p className="mt-4 text-sm text-[#e6c15a]">The National Futsal Series record could not be loaded.</p>
          ) : null}
        </div>
      </header>

      <div className="grid lg:grid-cols-2">
        <section className="border-b border-[#2a3344] p-5 sm:p-6 lg:border-r">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Attributes</h2>
          <p className="mt-1 text-xs text-[#9aa6b6]">Against the average of 35 outfield players. Colour shows the gap.</p>
          <ul className="mt-4 divide-y divide-[#2a3344]">
            {profile.attributes.map((attribute) => {
              const gap = favourable(attribute.player, attribute.average, attribute.lowerIsBetter);
              return (
                <li key={attribute.label} className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <p className="text-sm font-semibold">
                      {attribute.label}
                      {attribute.lowerIsBetter ? <span className="ml-2 text-xs font-medium text-[#9aa6b6]">Lower is stronger</span> : null}
                    </p>
                    <p className="text-xs tabular-nums text-[#9aa6b6]">Average {points(attribute.average)}</p>
                  </div>
                  <span className={`flex h-10 min-w-16 items-center justify-center px-2 text-base font-black tabular-nums ${tone(gap)}`}>
                    {points(attribute.player)}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="border-b border-[#2a3344] p-5 sm:p-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Profile</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#74c06a]">Strengths</h3>
              <ul className="mt-2 space-y-2">
                {strengths.map((row) => (
                  <li key={row.label} className="flex items-center justify-between gap-3 text-sm">
                    <span>{row.label}</span>
                    <span className="font-bold tabular-nums text-[#74c06a]">{signed(row.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#e08a3c]">Weaknesses</h3>
              <ul className="mt-2 space-y-2">
                {weaknesses.map((row) => (
                  <li key={row.label} className="flex items-center justify-between gap-3 text-sm">
                    <span>{row.label}</span>
                    <span className="font-bold tabular-nums text-[#e08a3c]">{signed(row.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-4 text-xs leading-5 text-[#9aa6b6]">{profile.differenceNote} Positive is better than the outfield average.</p>
        </section>
      </div>

      <section className="p-5 sm:p-6">
        <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Recent matches</h2>
        <p className="mt-1 text-xs text-[#9aa6b6]">Each number is the gap against the other outfield players in that match.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-center text-sm">
            <thead>
              <tr className="text-[0.65rem] uppercase tracking-[0.12em] text-[#9aa6b6]">
                <th scope="col" className="pb-2 pr-3 text-left font-bold">Opponent</th>
                {profile.matchColumns.map((column) => (
                  <th key={column} scope="col" className="px-1.5 pb-2 font-bold">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {profile.matches.map((match) => (
                <tr key={match.opponent}>
                  <th scope="row" className="py-1 pr-3 text-left text-sm font-semibold">
                    {match.opponent}
                  </th>
                  {match.values.map((value, index) => (
                    <td key={`${match.opponent}-${profile.matchColumns[index]}`} className="p-1">
                      <span className={`flex h-9 items-center justify-center font-bold tabular-nums ${tone(value)}`}>
                        {signed(value)}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {leagueLines.length > 0 ? (
          <div className="mt-6 overflow-x-auto">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#e8b84a]">National Futsal League</h3>
            <table className="mt-3 w-full min-w-[32rem] border-collapse text-left text-sm">
              <thead>
                <tr className="text-[0.65rem] uppercase tracking-[0.12em] text-[#9aa6b6]">
                  {["Competition", "Apps", "Goals", "Yellows", "Reds"].map((heading) => (
                    <th key={heading} scope="col" className="border-b border-[#2a3344] px-2 py-2 font-bold">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leagueLines.map((line) => (
                  <tr key={`${line.kind}-${line.competition}`} className="border-b border-[#2a3344]">
                    <th scope="row" className="px-2 py-2 font-semibold">
                      {line.club}
                      <span className="mt-0.5 block text-[0.65rem] font-medium uppercase tracking-[0.12em] text-[#9aa6b6]">
                        {line.kind === "cup" ? "Cup" : "League"} · {line.competition}
                      </span>
                    </th>
                    <td className="px-2 py-2 tabular-nums">{line.appearances}</td>
                    <td className="px-2 py-2 tabular-nums">{line.goals}</td>
                    <td className="px-2 py-2 tabular-nums">{line.yellowCards}</td>
                    <td className="px-2 py-2 tabular-nums">{line.straightReds + line.secondYellows}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        {leagueUnavailable ? <p className="mt-4 text-sm text-[#e6c15a]">The National Futsal League statistics could not be loaded.</p> : null}
        <p className="mt-4 text-xs leading-5 text-[#9aa6b6]">{profile.context}</p>
      </section>
    </article>
  );
}

function seasonTiles(record: FullTimeRecord | null) {
  if (!record || [record.appearances, record.goals, record.assists, record.yellow, record.captain].every((value) => value === 0)) {
    return null;
  }
  return [
    ["Apps", record.appearances],
    ["Goals", record.goals],
    ["Assists", record.assists],
    ["Yellows", record.yellow],
    ["Captain", record.captain],
  ] as const;
}
