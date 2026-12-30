import Link from "next/link";
import { AwardIcon, AwardsCabinet } from "@/components/awards-cabinet";
import { PackingLeagueFace } from "@/components/packing-league-card";
import { seniorPortrait } from "@/data/senior-profiles";
import { awardCategories, type AwardBoard, type AwardCategory, type Medal } from "@/data/senior-awards";
import { matchRatingText } from "@/data/senior-ratings";
import type { PlayerOfTheMonth } from "@/data/senior-teams";
import { seniorBySlug, seniorSlug } from "@/data/seniors";

const medalLabel: Record<Medal, string> = { gold: "Gold", silver: "Silver", bronze: "Bronze" };

function Face({
  name,
  large = false,
  card = false,
  side,
}: {
  name: string;
  large?: boolean;
  card?: boolean;
  side?: string;
}) {
  if (card && side) return <PackingLeagueFace name={name} side={side} />;
  const size = large ? "h-16 w-16 text-lg ring-[#e8b84a]/80" : "h-12 w-12 text-sm ring-white/15";
  const image = seniorPortrait(name);
  if (image) {
    return <img src={image} alt="" width={64} height={64} loading="lazy" className={`${size} shrink-0 rounded-full object-cover object-top ring-2`} />;
  }
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("");
  return <span className={`${size} grid shrink-0 place-items-center rounded-full bg-white/10 font-black text-white ring-2`}>{initials}</span>;
}

function Name({ name, linked, team }: { name: string; linked: boolean; team?: string }) {
  if (!linked || !seniorBySlug(seniorSlug(name))) return <span className="text-white">{name}</span>;
  const href = team ? `/seniors/${seniorSlug(name)}?team=${team}` : `/seniors/${seniorSlug(name)}`;
  return (
    <Link href={href} className="text-white underline decoration-[#f0c14a]/50 underline-offset-4 hover:decoration-[#f0c14a]">
      {name}
    </Link>
  );
}

export function MedalMark({ medal, place }: { medal: Medal; place: number }) {
  const ring = medal === "gold" ? "leaderboard-rank-1" : medal === "silver" ? "leaderboard-rank-2" : "leaderboard-rank-3";
  return (
    <span className={`leaderboard-rank ${ring}`} aria-hidden="true">
      {place}
    </span>
  );
}

export { AwardsCabinet };

export function AwardHub({
  hrefFor,
  teams,
  linked,
}: {
  hrefFor: (id: string) => string;
  teams: { side: string; team?: string; winners: PlayerOfTheMonth[] }[];
  linked: boolean;
}) {
  return (
    <div className="grid gap-6">
      <section className="leaderboard-card" aria-labelledby="potm-heading">
        <div className="h-1 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
        <div className="px-4 py-6 sm:px-6 sm:py-7">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#7ad7ff]/15 shadow-[0_0_18px_rgba(122,215,255,0.35)]">
              <AwardIcon id="player-of-the-term" />
            </span>
            <div>
              <h2 id="potm-heading" className="text-xl font-black tracking-tight text-white sm:text-2xl">
                Player of the term
              </h2>
              <p className="text-sm text-[#9aa6b6]">Latest winner for each team, over a two-month term</p>
            </div>
          </div>
          <ul className="mt-5 grid gap-3 lg:grid-cols-3">
            {teams.map((team) => {
              const [latest, ...earlier] = team.winners;
              return (
                <li key={team.side} className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-[radial-gradient(circle_at_top,#243044_0%,#101820_72%)]">
                  <div className="h-1 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
                  <div className="px-4 py-4">
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-[#f3d48a]">{team.side}</p>
                    {latest ? (
                      <div className="mt-4 flex items-center gap-3">
                        <Face name={latest.name} large />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-base font-black tracking-tight">
                            <Name name={latest.name} linked={linked} team={team.team} />
                          </p>
                          <p className="mt-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-white/50">
                            {latest.label} · {latest.games} {latest.games === 1 ? "game" : "games"}
                          </p>
                        </div>
                        <p className="shrink-0 rounded-full bg-[#e8b84a] px-3 py-1 text-sm font-black tabular-nums text-[#1a1204]">{matchRatingText(latest.average)}</p>
                      </div>
                    ) : (
                      <p className="mt-4 text-sm text-[#9aa6b6]">No winner yet</p>
                    )}
                    {earlier.length > 0 ? (
                      <ul className="mt-4 grid gap-2 border-t border-white/10 pt-3">
                        {earlier.map((winner) => (
                          <li key={winner.month} className="flex items-center justify-between gap-3 text-sm">
                            <span className="min-w-0">
                              <span className="block truncate font-semibold text-white">
                                <Name name={winner.name} linked={linked} team={team.team} />
                              </span>
                              <span className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-white/45">{winner.label}</span>
                            </span>
                            <span className="font-black tabular-nums text-[#ffe7a3]">{matchRatingText(winner.average)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <section className="leaderboard-card" aria-labelledby="categories-heading">
        <div className="h-1 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
        <div className="px-4 py-6 sm:px-6 sm:py-7">
          <h2 id="categories-heading" className="text-xl font-black tracking-tight text-white sm:text-2xl">
            Categories
          </h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {awardCategories.map((category) => (
              <li key={category.id}>
                <Link
                  href={hrefFor(category.id)}
                  className="group flex h-full items-center gap-4 rounded-[1.5rem] border border-white/10 bg-white/[0.03] px-4 py-4 transition hover:border-[#e8b84a]/45 hover:bg-white/[0.06]"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#e8b84a]/15">
                    <AwardIcon id={category.id} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-black tracking-tight text-white">{category.title}</span>
                    <span className="mt-1 block text-sm leading-5 text-[#9aa6b6]">{category.summary}</span>
                  </span>
                  <span className="text-lg font-black text-[#f3d48a] transition group-hover:translate-x-0.5" aria-hidden="true">
                    ›
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

export function AwardCard({
  board,
  linked,
  team,
  focus,
  side,
  cardFaces = false,
}: {
  board: AwardBoard;
  linked: boolean;
  team?: string;
  focus?: string;
  side?: string;
  cardFaces?: boolean;
}) {
  const won = Boolean(focus && board.standings.some((row) => row.name === focus));
  const state = board.status === "unavailable" || board.status === "empty" ? "unearned" : won ? "won" : "available";
  return (
    <article className={`leaderboard-card award-card award-card-${state}`}>
      <div className="h-1 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
      <div className="px-5 py-6 sm:px-6">
        <h3 className="text-2xl font-black tracking-tight text-white">{board.title}</h3>
        <p className="mt-2 text-sm leading-6 text-[#9aa6b6]">{board.description}</p>
        {board.status !== "ready" ? <p className="mt-5 text-sm leading-6 text-[#f3d48a]">{board.reason}</p> : null}
        {board.standings.length > 0 ? (
          <ol className="mt-5 grid gap-2">
            {board.standings.map((row) => (
              <li key={row.name} className={`leaderboard-slot leaderboard-slot-${row.place}${focus === row.name ? " is-you" : ""} flex items-center gap-3 rounded-2xl px-3 py-3`}>
                <MedalMark medal={row.medal} place={row.place} />
                <Face name={row.name} card={cardFaces} side={side} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-black tracking-tight">
                    <Name name={row.name} linked={linked} team={team} />
                  </p>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/50">
                    {medalLabel[row.medal]} · {row.appearances} {row.appearances === 1 ? "game" : "games"}
                  </p>
                </div>
                <p className="award-standing-score px-1 text-right text-2xl font-black tabular-nums text-[#ffe7a3]">{row.stat}</p>
              </li>
            ))}
          </ol>
        ) : null}
        {board.standings[0]?.note ? <p className="mt-4 text-xs leading-5 text-white/45">{board.standings[0].note}</p> : null}
      </div>
    </article>
  );
}

export function AwardSections({
  categories,
  boards,
  linked,
  team,
  focus,
  side,
  cardFaces = false,
}: {
  categories: AwardCategory[];
  boards: AwardBoard[];
  linked: boolean;
  team?: string;
  focus?: string;
  side?: string;
  cardFaces?: boolean;
}) {
  return (
    <div className="mt-8 space-y-10">
      {categories.map((category) => {
        const cards = boards.filter((board) => board.category === category.id && board.standings.length > 0);
        if (cards.length === 0) return null;
        return (
          <section key={category.id} id={category.id} className="scroll-mt-24">
            <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">{category.title}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9aa6b6]">{category.summary}</p>
            <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
              {cards.map((board) => (
                <AwardCard key={board.id} board={board} linked={linked} team={team} focus={focus} side={side} cardFaces={cardFaces} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function CategoryNav({ categories }: { categories: AwardCategory[] }) {
  return (
    <nav className="award-category-nav mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Award categories">
      {categories.map((category) => (
        <a
          key={category.id}
          href={`#${category.id}`}
          className="inline-flex shrink-0 rounded-full border border-white/10 bg-black/30 px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white"
        >
          {category.title}
        </a>
      ))}
    </nav>
  );
}

