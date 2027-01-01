import Link from "next/link";

export function ClubTeamNav({
  teams,
  selected,
  hrefFor,
}: {
  teams: string[];
  selected: string | null;
  hrefFor: (team: string | null) => string;
}) {
  if (teams.length < 2 || teams.length > 8) return null;
  const item = (on: boolean) =>
    `inline-flex rounded-full px-4 py-2 text-sm font-semibold ${on ? "bg-white text-[#1a1204]" : "bg-white/10 text-white hover:bg-white/15"}`;
  return (
    <nav className="mt-8" aria-label="Club teams">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--club,#f0b45a)]">Teams</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        <li>
          <Link href={hrefFor(null)} aria-current={selected ? undefined : "page"} className={item(!selected)}>
            Home
          </Link>
        </li>
        {teams.map((team) => {
          const open = selected === team;
          return (
            <li key={team}>
              <Link href={hrefFor(team)} aria-current={open ? "page" : undefined} className={item(open)}>
                {team}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
