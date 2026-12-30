import Link from "next/link";
import type { SeniorFullGame } from "@/data/senior-veo";

export function SeniorVeoGames({ games }: { games: SeniorFullGame[] }) {
  return (
    <div className="mt-8 overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,#3a3154_0%,#2c2540_72%)] p-5 shadow-[0_28px_70px_rgba(0,0,0,0.35)] sm:p-6">
      <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">VEO Full games</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9aa6b6]">
        Full match recordings. A public Goal or Save tag named after a player is added to that player’s profile.
      </p>
      {games.length === 0 ? (
        <p className="mt-4 text-base text-white/70">No full games could be loaded. Refresh the page to try again.</p>
      ) : (
        <ul className="mt-4 grid gap-4">
          {games.map((game) => (
            <li key={game.pageUrl} className="seniors-game overflow-hidden rounded-[1.5rem] border border-white/10">
              <video
                controls
                playsInline
                preload="metadata"
                poster={game.thumbnailUrl ?? undefined}
                src={game.videoUrl}
                className="aspect-video w-full bg-black"
              />
              <div className="relative z-[1] flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <p className="text-base font-semibold text-white">{game.title}</p>
                <a href={game.pageUrl} className="text-sm font-semibold text-[#f0b45a] underline-offset-4 hover:underline">
                  Open on Veo
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function playerHref(slug: string, view: "profile" | "manager" | "games" | "reports" | "packing", team?: string, base = "/seniors") {
  const params = new URLSearchParams();
  if (view === "profile") params.set("view", "profile");
  if (view === "games") params.set("view", "games");
  if (view === "reports") params.set("view", "reports");
  if (view === "packing") params.set("view", "packing");
  if (team) params.set("team", team);
  const query = params.toString();
  return query ? `${base}/${slug}?${query}` : `${base}/${slug}`;
}

export function SeniorProfileTabs({
  slug,
  view,
  manager,
  team,
  base = "/seniors",
  youthHref,
  packing = false,
}: {
  slug: string;
  view: "profile" | "manager" | "games" | "reports" | "youth" | "packing";
  manager: boolean;
  team?: string;
  base?: string;
  youthHref?: string;
  packing?: boolean;
}) {
  const item = (on: boolean) =>
    `inline-flex rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-white text-[#1a1204] shadow-[0_8px_20px_rgba(0,0,0,0.25)]" : "text-white/80 hover:bg-white/10 hover:text-white"}`;
  return (
    <nav className="mt-8 inline-flex max-w-full flex-wrap gap-1 rounded-full border border-white/10 bg-black/30 p-1" aria-label="Player sections">
      {manager ? (
        <Link href={playerHref(slug, "manager", team, base)} aria-current={view === "manager" ? "page" : undefined} className={item(view === "manager")}>
          Manager style
        </Link>
      ) : null}
      <Link
        href={playerHref(slug, "profile", team, base)}
        aria-current={view === "profile" ? "page" : undefined}
        className={item(view === "profile")}
      >
        Current profile
      </Link>
      <Link
        href={playerHref(slug, "reports", team, base)}
        aria-current={view === "reports" ? "page" : undefined}
        className={item(view === "reports")}
      >
        Coaches reports
      </Link>
      <Link
        href={playerHref(slug, "games", team, base)}
        aria-current={view === "games" ? "page" : undefined}
        className={item(view === "games")}
      >
        VEO Full games
      </Link>
      {youthHref ? (
        <Link href={youthHref} aria-current={view === "youth" ? "page" : undefined} className={item(view === "youth")}>
          Youth
        </Link>
      ) : null}
      {packing ? (
        <Link
          href={playerHref(slug, "packing", team, base)}
          aria-current={view === "packing" ? "page" : undefined}
          className={item(view === "packing")}
        >
          What is Packing?
        </Link>
      ) : null}
    </nav>
  );
}

export function SeniorSideTabs({
  current,
  hrefFor,
  sides = ["Seniors", "Development", "Reserves"],
}: {
  current: string;
  hrefFor: (side: string) => string;
  sides?: string[];
}) {
  const item = (on: boolean) =>
    `inline-flex rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-white text-[#1a1204] shadow-[0_8px_20px_rgba(0,0,0,0.25)]" : "text-white/80 hover:bg-white/10 hover:text-white"}`;
  return (
    <nav className="mt-4 inline-flex max-w-full flex-wrap gap-1 rounded-full border border-white/10 bg-black/30 p-1" aria-label="Teams">
      {sides.map((side) => (
        <Link key={side} href={hrefFor(side)} aria-current={current === side ? "page" : undefined} className={item(current === side)}>
          {side}
        </Link>
      ))}
    </nav>
  );
}

export function SeniorPlayerHubTabs({
  current,
  profileHref,
  teamHref,
  awardsHref = "/seniors/leaderboard",
}: {
  current: "profile" | "team" | "awards";
  profileHref: string;
  teamHref: string;
  awardsHref?: string;
}) {
  const item = (on: boolean) =>
    `inline-flex rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-white text-[#1a1204] shadow-[0_8px_20px_rgba(0,0,0,0.25)]" : "text-white/80 hover:bg-white/10 hover:text-white"}`;
  return (
    <nav className="mt-5 inline-flex max-w-full flex-wrap gap-1 rounded-full border border-white/10 bg-black/30 p-1" aria-label="Your seniors hub">
      <Link href={profileHref} aria-current={current === "profile" ? "page" : undefined} className={item(current === "profile")}>
        My profile
      </Link>
      <Link href={teamHref} aria-current={current === "team" ? "page" : undefined} className={item(current === "team")}>
        Team stats
      </Link>
      <Link href={awardsHref} aria-current={current === "awards" ? "page" : undefined} className={item(current === "awards")}>
        Awards
      </Link>
    </nav>
  );
}

export function SeniorSquadViewTabs({
  current,
  squadHref,
  teamHref,
}: {
  current: "squad" | "team";
  squadHref: string;
  teamHref: string;
}) {
  const item = (on: boolean) =>
    `inline-flex rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-white text-[#1a1204] shadow-[0_8px_20px_rgba(0,0,0,0.25)]" : "text-white/80 hover:bg-white/10 hover:text-white"}`;
  return (
    <nav className="mt-4 inline-flex max-w-full flex-wrap gap-1 rounded-full border border-white/10 bg-black/30 p-1" aria-label="Player statistics views">
      <Link href={squadHref} aria-current={current === "squad" ? "page" : undefined} className={item(current === "squad")}>
        Squad
      </Link>
      <Link href={teamHref} aria-current={current === "team" ? "page" : undefined} className={item(current === "team")}>
        Team Statistics
      </Link>
    </nav>
  );
}

export function SeniorSectionTabs({
  current,
  statsHref,
  gamesHref,
  youthHref,
}: {
  current: "stats" | "games" | "leaderboard" | "youth";
  statsHref: string;
  gamesHref: string;
  youthHref?: string;
}) {
  const item = (on: boolean) =>
    `inline-flex rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-white text-[#1a1204] shadow-[0_8px_20px_rgba(0,0,0,0.25)]" : "text-white/80 hover:bg-white/10 hover:text-white"}`;
  return (
    <nav className="mt-5 inline-flex max-w-full flex-wrap gap-1 rounded-full border border-white/10 bg-black/30 p-1" aria-label="Seniors sections">
      <Link href={statsHref} aria-current={current === "stats" ? "page" : undefined} className={item(current === "stats")}>
        Player statistics
      </Link>
      <Link href={gamesHref} aria-current={current === "games" ? "page" : undefined} className={item(current === "games")}>
        VEO Full games
      </Link>
      <Link href="/seniors/leaderboard" aria-current={current === "leaderboard" ? "page" : undefined} className={item(current === "leaderboard")}>
        Awards cabinet
      </Link>
      {youthHref ? (
        <Link href={youthHref} aria-current={current === "youth" ? "page" : undefined} className={item(current === "youth")}>
          Youth
        </Link>
      ) : null}
    </nav>
  );
}
