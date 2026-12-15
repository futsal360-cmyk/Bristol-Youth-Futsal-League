import Link from "next/link";
import { seniorPortrait } from "@/data/senior-profiles";
import { awardCategories, type AwardBoard, type AwardCategory, type CabinetAward, type Medal } from "@/data/senior-awards";
import { matchRatingText } from "@/data/senior-ratings";
import type { PlayerOfTheMonth } from "@/data/senior-teams";
import { seniorBySlug, seniorSlug } from "@/data/seniors";

const medalLabel: Record<Medal, string> = { gold: "Gold", silver: "Silver", bronze: "Bronze" };

function Face({ name, large = false }: { name: string; large?: boolean }) {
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

const iconPaths: Record<string, string> = {
  "player-of-the-month": "M16 6l2.2 4.6 5 .7-3.6 3.5.9 5.1L16 17.5 11.5 19.9l.9-5.1L8.8 11.3l5-.7z",
  "rising-star": "M7 22l6-6 4 4 8-9M18 11h7v7",
  "playmaker-progress": "M6 22c6-2 8-10 20-12M22 6l4 4-4 4",
  "skill-progression": "M6 24V16M14 24V10M22 24V6M26 24H4",
  "defensive-development": "M16 5l9 4v7c0 5-3.6 8.4-9 10-5.4-1.6-9-5-9-10V9z",
  "game-changer": "M18 4L8 18h7l-1 10 10-14h-7z",
  "complete-player": "M16 6l2.4 5 5.6.8-4 3.9 1 5.5L16 18.6 10.9 21.2l1-5.5-4-3.9 5.6-.8z",
  "top-performer": "M16 6a10 10 0 100 20 10 10 0 000-20zM16 12a4 4 0 100 8 4 4 0 000-8z",
  "passing-maestro": "M8 20c4-8 12-8 16 0M10 14h12M16 8v4",
  "one-v-one": "M8 22v-4a3 3 0 016 0v4M18 22v-4a3 3 0 016 0v4M11 10a2 2 0 110-4 2 2 0 010 4zM21 10a2 2 0 110-4 2 2 0 010 4z",
  "dribble-king": "M10 22c1-4 2-4 3-8s1-4 3-4 2 0 3 4 2 4 3 8M12 8c2 1 6 1 8 0",
  "clean-operator": "M8 17l5 5 11-12",
  "decision-maker": "M8 22h16M10 22V12h5l1-4 1 4h5v10",
  "mr-reliable": "M8 20h16M10 20V10a6 6 0 0112 0v10M16 8V5",
  "iron-man": "M10 22V12h12v10M12 12V8h8v4M16 16v3",
  "golden-boot": "M11 8h10l1 8H10zM9 20h14v3H9zM13 8V5h6v3",
  "defensive-wall": "M7 22V10h18v12M7 15h18M12 10v5M20 15v5",
  "ball-winner": "M16 7a9 9 0 100 18 9 9 0 000-18zM12 14h8M16 10v8",
  development: "M7 22l6-6 4 4 8-9M18 11h7v7",
  performance: "M18 4L8 18h7l-1 10 10-14h-7z",
  technical: "M8 20c4-8 12-8 16 0M10 14h12M16 8v4",
  efficiency: "M8 17l5 5 11-12",
  reliability: "M8 20h16M10 20V10a6 6 0 0112 0v10M16 8V5",
  skills: "M11 8h10l1 8H10zM9 20h14v3H9zM13 8V5h6v3",
};

function AwardIcon({ id, stroke = "#e8b84a" }: { id: string; stroke?: string }) {
  if (id === "player-of-the-month") {
    return (
      <svg viewBox="0 0 32 32" className="h-8 w-8 drop-shadow-[0_0_8px_rgba(125,214,255,0.9)]" aria-hidden="true">
        <defs>
          <linearGradient id="potm-shine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="36%" stopColor="#9aefff" />
            <stop offset="100%" stopColor="#3b6dff" />
          </linearGradient>
        </defs>
        <path d="M16 3.5l2.8 6.6 7.1.7-5.4 4.6 1.7 6.9L16 18.8l-6.2 3.5 1.7-6.9-5.4-4.6 7.1-.7z" fill="url(#potm-shine)" />
        <path d="M12.2 8.2c1.4 1.5 1.8 2.4.3 4.2" fill="none" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" opacity="0.9" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
      <path d={iconPaths[id] ?? iconPaths["top-performer"]} fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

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
              <AwardIcon id="player-of-the-month" />
            </span>
            <div>
              <h2 id="potm-heading" className="text-xl font-black tracking-tight text-white sm:text-2xl">
                Player of the month
              </h2>
              <p className="text-sm text-[#9aa6b6]">Latest winner for each team</p>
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

export function AwardCard({ board, linked, team }: { board: AwardBoard; linked: boolean; team?: string }) {
  return (
    <article className="leaderboard-card">
      <div className="h-1 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
      <div className="px-5 py-6 sm:px-6">
        <h3 className="text-2xl font-black tracking-tight text-white">{board.title}</h3>
        <p className="mt-2 text-sm leading-6 text-[#9aa6b6]">{board.description}</p>
        {board.status !== "ready" ? <p className="mt-5 text-sm leading-6 text-[#f3d48a]">{board.reason}</p> : null}
        {board.standings.length > 0 ? (
          <ol className="mt-5 grid gap-2">
            {board.standings.map((row) => (
              <li key={row.name} className={`leaderboard-slot leaderboard-slot-${row.place} flex items-center gap-3 rounded-2xl px-3 py-3`}>
                <MedalMark medal={row.medal} place={row.place} />
                <Face name={row.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-black tracking-tight">
                    <Name name={row.name} linked={linked} team={team} />
                  </p>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/50">
                    {medalLabel[row.medal]} · {row.appearances} {row.appearances === 1 ? "game" : "games"}
                  </p>
                </div>
                <p className="px-1 text-right text-2xl font-black tabular-nums text-[#ffe7a3]">{row.stat}</p>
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
}: {
  categories: AwardCategory[];
  boards: AwardBoard[];
  linked: boolean;
  team?: string;
}) {
  return (
    <div className="mt-8 space-y-10">
      {categories.map((category) => {
        const cards = boards.filter((board) => board.category === category.id);
        return (
          <section key={category.id} id={category.id} className="scroll-mt-24">
            <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">{category.title}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9aa6b6]">{category.summary}</p>
            <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
              {cards.map((board) => (
                <AwardCard key={board.id} board={board} linked={linked} team={team} />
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
    <nav className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Award categories">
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

const medalFace: Record<Medal, { background: string; shine: string; icon: string; label: string }> = {
  gold: {
    background: "radial-gradient(circle at 30% 22%, #fff6d2 0%, #f0c14a 38%, #a56b16 72%, #6d430c 100%)",
    shine: "rgba(255, 248, 220, 0.72)",
    icon: "#3a2508",
    label: "1st",
  },
  silver: {
    background: "radial-gradient(circle at 30% 22%, #ffffff 0%, #d5dee8 40%, #8b97a6 74%, #4e5966 100%)",
    shine: "rgba(255, 255, 255, 0.8)",
    icon: "#1c2633",
    label: "2nd",
  },
  bronze: {
    background: "radial-gradient(circle at 30% 22%, #ffe0c4 0%, #e08a45 40%, #a45322 74%, #5c2c10 100%)",
    shine: "rgba(255, 228, 204, 0.7)",
    icon: "#3a1c0c",
    label: "3rd",
  },
};

export function AwardsCabinet({ awards }: { awards: CabinetAward[] }) {
  if (awards.length === 0) {
    return <p className="mt-5 text-sm leading-6 text-[#9aa6b6]">No top-three award for this team yet.</p>;
  }
  return (
    <div className="mt-5">
      <h2 className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#e8b84a]">My awards cabinet</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {awards.map((award) => {
          const face = medalFace[award.medal];
          return (
            <li key={`${award.periodKey}-${award.id}`} className="group relative">
              <button
                type="button"
                className="relative grid h-12 w-12 place-items-center overflow-hidden rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.7),inset_0_-3px_5px_rgba(0,0,0,0.35),0_8px_14px_rgba(0,0,0,0.28)] transition hover:brightness-110"
                style={{ background: face.background }}
                aria-label={`${award.title}, ${face.label}`}
              >
                <span
                  className="pointer-events-none absolute inset-0 opacity-50"
                  style={{ backgroundImage: "repeating-linear-gradient(118deg, transparent 0 2px, rgba(255,255,255,0.28) 2px 3px)" }}
                />
                <span className="pointer-events-none absolute inset-x-1 top-1 h-1/2 rounded-t-xl" style={{ background: `linear-gradient(${face.shine}, transparent)` }} />
                <span className="relative">
                  <AwardIcon id={award.id} stroke={face.icon} />
                </span>
              </button>
              <span
                role="tooltip"
                className="pointer-events-none absolute bottom-full left-0 z-30 mb-2 hidden w-max max-w-[14rem] rounded-xl border border-white/15 bg-[#0c1118] px-3 py-2 text-left shadow-lg group-hover:block group-focus-within:block"
              >
                <span className="block text-xs font-black text-white">{award.title}</span>
                <span className="mt-0.5 block text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[#f3d48a]">{face.label}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
