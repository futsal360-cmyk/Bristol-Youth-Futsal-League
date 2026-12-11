import type { ReactNode } from "react";
import Link from "next/link";
import { seniorSlug, type SeniorPlayerName } from "@/data/seniors";
import type { BalanceRow } from "@/data/senior-leaderboard";

function Board({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-semibold tracking-tight text-white">{title}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-white/70">{note}</p>
      <div className="seniors-panel mt-4 overflow-x-auto card">{children}</div>
    </section>
  );
}

function Name({ name, linked }: { name: string; linked: boolean }) {
  if (!linked) return name;
  return (
    <Link href={`/seniors/${seniorSlug(name)}`} className="text-brand underline decoration-brand/40 underline-offset-4 hover:decoration-brand">
      {name}
    </Link>
  );
}

export function GoalBoard({
  rows,
  linked,
  notice,
}: {
  rows: { name: SeniorPlayerName; appearances: number; goals: number }[];
  linked: boolean;
  notice: string | null;
}) {
  return (
    <Board
      title="Top goalscorers"
      note="Goals are National Futsal Series goals plus National Futsal League goals. Appearances are the matches in those competitions. A player needs four appearances."
    >
      {notice ? <p className="px-4 py-4 text-amber-950">{notice}</p> : null}
      {rows.length === 0 && !notice ? <p className="px-4 py-4 text-foreground">No player has four appearances yet.</p> : null}
      {rows.length > 0 ? (
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead className="bg-[#5c2d91] text-white">
            <tr>
              {["Rank", "Player", "Appearances", "Goals"].map((heading) => (
                <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.name} className="border-t border-[#5c2d91]/15 even:bg-white/35">
                <td className="px-4 py-3 tabular-nums font-semibold">{index + 1}</td>
                <th scope="row" className="px-4 py-3 font-semibold text-foreground">
                  <Name name={row.name} linked={linked} />
                </th>
                <td className="px-4 py-3 tabular-nums">{row.appearances}</td>
                <td className="px-4 py-3 text-lg font-black tabular-nums text-[#5c2d91]">{row.goals}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </Board>
  );
}

export function BalanceBoard({
  title,
  skill,
  rows,
  linked,
}: {
  title: string;
  skill: "passes" | "dribbles";
  rows: BalanceRow[];
  linked: boolean;
}) {
  const positive = skill === "passes" ? "Positive passes" : "Positive dribbles";
  const negative = skill === "passes" ? "Negative passes" : "Negative dribbles";
  return (
    <Board
      title={title}
      note={`The balance is ${positive.toLowerCase()} minus ${negative.toLowerCase()}, from the adult match sheet. The highest balance is first. The same balance is ordered by the lowest negative count. A player needs four recorded matches.`}
    >
      {rows.length === 0 ? <p className="px-4 py-4 text-foreground">No player has four recorded matches yet.</p> : null}
      {rows.length > 0 ? (
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead className="bg-[#5c2d91] text-white">
            <tr>
              {["Rank", "Player", "Matches", positive, negative, "Balance"].map((heading) => (
                <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.name} className="border-t border-[#5c2d91]/15 even:bg-white/35">
                <td className="px-4 py-3 tabular-nums font-semibold">{index + 1}</td>
                <th scope="row" className="px-4 py-3 font-semibold text-foreground">
                  <Name name={row.name} linked={linked} />
                </th>
                <td className="px-4 py-3 tabular-nums">{row.matches}</td>
                <td className="px-4 py-3 tabular-nums">{row.positive}</td>
                <td className="px-4 py-3 tabular-nums">{row.negative}</td>
                <td className={`px-4 py-3 text-lg font-black tabular-nums ${row.balance >= 0 ? "text-[#2f7d32]" : "text-[#a33b32]"}`}>
                  {row.balance > 0 ? `+${row.balance}` : row.balance}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </Board>
  );
}
