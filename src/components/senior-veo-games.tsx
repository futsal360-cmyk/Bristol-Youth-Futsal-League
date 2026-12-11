import Link from "next/link";
import type { SeniorFullGame } from "@/data/senior-veo";

export function SeniorVeoGames({ games }: { games: SeniorFullGame[] }) {
  return (
    <div className="mt-8">
      <h2 className="text-2xl font-semibold tracking-tight text-white">VEO Full games</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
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

export function SeniorProfileTabs({
  slug,
  view,
  manager,
}: {
  slug: string;
  view: "profile" | "manager" | "games";
  manager: boolean;
}) {
  const item = (on: boolean) =>
    `inline-flex rounded-full px-4 py-2 text-sm font-semibold ${on ? "bg-white text-[#1a1204]" : "bg-white/10 text-white hover:bg-white/15"}`;
  return (
    <nav className="mt-8 flex flex-wrap gap-2" aria-label="Player sections">
      {manager ? (
        <Link href={`/seniors/${slug}`} aria-current={view === "manager" ? "page" : undefined} className={item(view === "manager")}>
          Manager style
        </Link>
      ) : null}
      <Link
        href={manager ? `/seniors/${slug}?view=profile` : `/seniors/${slug}`}
        aria-current={view === "profile" ? "page" : undefined}
        className={item(view === "profile")}
      >
        Current profile
      </Link>
      <Link
        href={`/seniors/${slug}?view=games`}
        aria-current={view === "games" ? "page" : undefined}
        className={item(view === "games")}
      >
        VEO Full games
      </Link>
    </nav>
  );
}

export function SeniorSectionTabs({
  current,
  statsHref,
  gamesHref,
}: {
  current: "stats" | "games" | "leaderboard";
  statsHref: string;
  gamesHref: string;
}) {
  const item = (on: boolean) =>
    `inline-flex rounded-full px-4 py-2 text-sm font-semibold ${on ? "bg-white text-[#1a1204]" : "bg-white/10 text-white hover:bg-white/15"}`;
  return (
    <nav className="mt-8 flex flex-wrap gap-2" aria-label="Seniors sections">
      <Link href={statsHref} aria-current={current === "stats" ? "page" : undefined} className={item(current === "stats")}>
        Player statistics
      </Link>
      <Link href={gamesHref} aria-current={current === "games" ? "page" : undefined} className={item(current === "games")}>
        VEO Full games
      </Link>
      <Link href="/seniors/leaderboard" aria-current={current === "leaderboard" ? "page" : undefined} className={item(current === "leaderboard")}>
        Leaderboard
      </Link>
    </nav>
  );
}
