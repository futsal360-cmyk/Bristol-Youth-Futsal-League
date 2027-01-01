import Link from "next/link";
import { clubMenuGroups } from "@/lib/club-week";

export function ClubTeamNav({
  teams,
  selected,
  hrefFor,
}: {
  teams: string[];
  selected: string | null;
  hrefFor: (team: string | null) => string;
}) {
  const groups = clubMenuGroups(teams);
  if (groups.length < 2 || teams.length > 8) return null;
  const item = (on: boolean) =>
    `inline-flex h-9 shrink-0 items-center rounded-full px-3 text-xs font-semibold transition sm:h-10 sm:px-4 sm:text-sm ${
      on ? "club-nav-on" : "text-white/80 hover:bg-white/10 hover:text-white"
    }`;
  return (
    <nav className="mt-3 sm:mt-5" aria-label="Club teams">
      <div className="club-nav overflow-x-auto rounded-full p-1">
        <ul className="flex min-w-max gap-1">
          <li>
            <Link href={hrefFor(null)} aria-current={selected ? undefined : "page"} className={item(!selected)}>
              Home
            </Link>
          </li>
          {groups.map((group) => {
            const open = selected === group.team;
            return (
              <li key={group.team}>
                <Link href={hrefFor(group.team)} aria-current={open ? "page" : undefined} className={item(open)}>
                  {group.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
