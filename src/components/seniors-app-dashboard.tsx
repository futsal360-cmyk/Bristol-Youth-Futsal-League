import Link from "next/link";
import type { ReactNode } from "react";
import { PerformanceTrend } from "@/components/performance-trend";
import { SeniorLogo } from "@/components/senior-logo";
import { packingCoachReport } from "@/data/packing-feedback";
import type { CabinetAward } from "@/data/senior-awards";
import type { PackingReportMatch } from "@/data/packing-feedback";
import type { PackingTotals } from "@/data/senior-leaderboard";
import { seniorPortrait, type SeniorMatch, type SeniorProfile } from "@/data/senior-profiles";
import { matchRatingColor, matchRatingText, ratingBand, ratingGroups, type SeniorRatings } from "@/data/senior-ratings";
import type { PlayerOfTheMonth, SeniorSide } from "@/data/senior-teams";
import type { FullTimeRecord } from "@/lib/fulltime";

const medalTone: Record<CabinetAward["medal"], string> = {
  gold: "from-[#fff1c2] via-[#e8b84a] to-[#a56b16] text-[#1a1204]",
  silver: "from-white via-[#d5dee8] to-[#8b97a6] text-[#1c2633]",
  bronze: "from-[#ffe0c4] via-[#e08a45] to-[#a45322] text-[#3a1c0c]",
};

function appHref(slug: string, view: "card" | "awards" | "reports", team?: string) {
  const params = new URLSearchParams();
  if (view === "awards") params.set("view", "awards");
  if (view === "reports") params.set("view", "reports");
  if (team) params.set("team", team);
  params.set("app", "1");
  return `/seniors/${slug}?${params.toString()}`;
}

function firstName(name: string) {
  return name.split(" ")[0] ?? name;
}

function matchDate(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T12:00:00`);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function SeniorsAppDashboard({
  slug,
  name,
  side,
  team,
  profile,
  ratings,
  record,
  packing,
  matches = [],
  awards,
  cabinet,
}: {
  slug: string;
  name: string;
  side: SeniorSide | null;
  team?: string;
  profile: SeniorProfile | null;
  ratings: SeniorRatings | null;
  record: FullTimeRecord | null;
  packing: readonly PackingTotals[];
  matches?: readonly PackingReportMatch[];
  awards: PlayerOfTheMonth[];
  cabinet: { awards: CabinetAward[] } | null;
}) {
  const image = seniorPortrait(name);
  const lastMatch = profile?.matches[0] ?? null;
  const recent = profile?.matches.slice(0, 6) ?? [];
  const report = side ? packingCoachReport(name, side, packing, matches) : null;
  const games = profile?.matches.length ?? 0;
  const medals = cabinet?.awards ?? [];
  const golds = medals.filter((award) => award.medal === "gold").length;

  return (
    <div className="seniors-app-dashboard">
      <section className="seniors-app-welcome">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360</p>
            <p className="mt-3 text-sm font-semibold text-white/70">Welcome back</p>
            <h1 className="mt-1 text-[2.35rem] font-black uppercase leading-[0.9] tracking-tight text-white">{firstName(name)}</h1>
            <p className="mt-2 text-sm text-[#c5d0dc]">{name}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {side ? <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-white">{side}</span> : null}
              {profile?.averageRating != null ? (
                <span className="rounded-full border border-white/15 bg-black/30 px-3 py-1 text-xs font-bold tabular-nums text-[#f3d48a]">
                  Avg {matchRatingText(profile.averageRating)}
                </span>
              ) : null}
            </div>
          </div>
          {ratings ? (
            <div className="seniors-app-overall" style={{ color: ratingBand(ratings.overall) }}>
              <span className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#f3d48a]">OVR</span>
              <span className="text-4xl font-black tabular-nums leading-none">{ratings.overall}</span>
            </div>
          ) : null}
        </div>
        <div className="mt-5 flex items-end gap-4">
          {image ? (
            <img src={image} alt="" width={160} height={192} className="h-36 w-28 shrink-0 object-contain object-bottom drop-shadow-[0_16px_20px_rgba(0,0,0,0.45)]" />
          ) : (
            <div className="grid h-28 w-24 shrink-0 place-items-center rounded-[1.4rem] border border-white/10 bg-white/5 text-2xl font-black text-white/70">
              {firstName(name).slice(0, 1)}
            </div>
          )}
          <div className="min-w-0 flex-1 overflow-hidden pb-1">
            {lastMatch ? (
              <div className="min-w-0 overflow-hidden rounded-[1.35rem] border border-white/10 bg-black/30 px-4 py-3">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#8ea0b5]">Last match</p>
                <p className="mt-1 truncate text-base font-black text-white">{lastMatch.opponent}</p>
                <p className="mt-1 text-sm text-[#c5d0dc]">
                  {lastMatch.result ? `${lastMatch.result}${lastMatch.score ? ` ${lastMatch.score}` : ""}` : "Played"}
                  {matchDate(lastMatch.date) ? ` · ${matchDate(lastMatch.date)}` : ""}
                </p>
                {lastMatch.rating != null ? (
                  <p className="mt-2 text-2xl font-black tabular-nums" style={{ color: matchRatingColor(lastMatch.rating) }}>
                    {matchRatingText(lastMatch.rating)}
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="rounded-[1.35rem] border border-white/10 bg-black/30 px-4 py-3 text-sm leading-6 text-[#c5d0dc]">
                Your next rated game will appear here.
              </p>
            )}
          </div>
        </div>
      </section>

      <AppSection kicker="Player card" title="Manager card" action={{ href: appHref(slug, "card", team), label: "Card" }}>
        {ratings ? (
          <>
            <div className="grid grid-cols-3 gap-2">
              {ratingGroups.flatMap((group) => {
                const value = ratings[group.key];
                if (value == null) return [];
                const color = ratingBand(value);
                return [
                  <div key={group.key} className="rounded-2xl border border-white/10 bg-black/30 px-2 py-3 text-center">
                    <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#8ea0b5]">{group.short}</p>
                    <p className="mt-1 text-2xl font-black tabular-nums" style={{ color }}>
                      {value}
                    </p>
                    <p className="mt-1 truncate text-[0.62rem] font-semibold text-white/55">{group.label}</p>
                  </div>,
                ];
              })}
            </div>
            {record && (record.appearances > 0 || record.goals > 0) ? (
              <dl className="mt-3 grid grid-cols-3 gap-2">
                {[
                  ["Apps", record.appearances],
                  ["Goals", record.goals],
                  ["Starts", record.starts],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-center">
                    <dt className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#f3d48a]">{label}</dt>
                    <dd className="mt-1 text-lg font-black tabular-nums text-white">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </>
        ) : (
          <EmptyNote>Manager card ratings appear once there are enough games for this team.</EmptyNote>
        )}
      </AppSection>

      <AppSection kicker="Coach" title="Coaches report" action={{ href: appHref(slug, "reports", team), label: "Full report" }}>
        {report ? (
          <div className="grid gap-2">
            <ReportTile tone="gold" label="Overview" text={report.overview} />
            <ReportTile tone="green" label="Strength" text={report.strength} />
            <ReportTile tone="amber" label="Work on" text={report.development} />
            <ReportTile tone="sky" label="Next step" text={report.nextStep} />
          </div>
        ) : (
          <EmptyNote>There is not enough packing data for this side to write feedback yet.</EmptyNote>
        )}
      </AppSection>

      <AppSection kicker="Form" title="Recent match performance">
        {recent.length > 0 ? (
          <>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {recent.map((match, index) => (
                <MatchChip key={`${match.opponent}-${index}`} match={match} />
              ))}
            </div>
            {profile && profile.matches.length > 1 ? (
              <div className="mt-4 overflow-hidden rounded-[1.4rem] border border-white/10 bg-black/20 p-2">
                <PerformanceTrend matches={profile.matches} average={profile.averageRating} className="" />
              </div>
            ) : null}
          </>
        ) : (
          <EmptyNote>Recent matches appear after two games for this team.</EmptyNote>
        )}
      </AppSection>

      <AppSection kicker="Cabinet" title="Achievements and milestones" action={{ href: appHref(slug, "awards", team), label: "Awards" }}>
        <div className="grid grid-cols-2 gap-2">
          <Milestone label="Games" value={String(games)} note={side ?? "This season"} />
          <Milestone label="Awards" value={String(medals.length)} note={golds > 0 ? `${golds} gold` : "Top three finishes"} />
          <Milestone
            label="Best rating"
            value={bestRating(profile?.matches ?? [])}
            note="Highest match mark"
          />
          <Milestone
            label="Monthly"
            value={awards.length > 0 ? String(awards.length) : "—"}
            note={awards[0]?.label ?? "No monthly award yet"}
          />
        </div>
        {medals.length > 0 ? (
          <ul className="mt-3 grid gap-2">
            {medals.slice(0, 4).map((award) => (
              <li key={`${award.periodKey}-${award.id}`} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/25 px-3 py-3">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-xs font-black ${medalTone[award.medal]}`}>
                  {award.place}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-black text-white">{award.title}</span>
                  <span className="mt-0.5 block text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[#f3d48a]">
                    {award.medal} · {award.stat}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyNote>Top-three awards for this team will land here.</EmptyNote>
        )}
      </AppSection>
    </div>
  );
}

export function SeniorsAppReport({
  name,
  side,
  profile,
  packing,
  matches = [],
}: {
  name: string;
  side: SeniorSide;
  profile: SeniorProfile | null;
  packing: readonly PackingTotals[];
  matches?: readonly PackingReportMatch[];
}) {
  const report = packingCoachReport(name, side, packing, matches);
  const image = seniorPortrait(name);
  return (
    <div className="seniors-app-dashboard">
      <section className="seniors-app-welcome">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360 · {side}</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-white">Coaches report</h1>
            <p className="mt-2 text-sm text-[#c5d0dc]">{profile?.name ?? name}</p>
          </div>
          {image ? <img src={image} alt="" width={120} height={144} className="h-24 w-20 object-contain object-bottom" /> : <SeniorLogo className="h-14 w-14" />}
        </div>
      </section>
      {report ? (
        <div className="grid gap-3">
          <ReportTile tone="gold" label="Overview" text={report.overview} large />
          <ReportTile tone="green" label="Strength" text={report.strength} large />
          <ReportTile tone="amber" label="Development" text={report.development} large />
          <ReportTile tone="sky" label="Next step" text={report.nextStep} large />
        </div>
      ) : (
        <EmptyNote>There is not enough packing data for this side to write feedback yet.</EmptyNote>
      )}
    </div>
  );
}

export function SeniorsAppAwards({
  side,
  cabinet,
  awards,
}: {
  side: SeniorSide;
  cabinet: { awards: CabinetAward[] } | null;
  awards: PlayerOfTheMonth[];
}) {
  const medals = cabinet?.awards ?? [];
  return (
    <div className="seniors-app-dashboard">
      <section className="seniors-app-welcome">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360 · {side}</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-white">Awards</h1>
        <p className="mt-2 text-sm leading-6 text-[#c5d0dc]">Your top-three finishes and monthly awards for this team.</p>
      </section>
      {awards.length > 0 ? (
        <AppSection kicker="Month" title="Player of the month">
          <ul className="grid gap-2">
            {awards.map((award) => (
              <li key={award.month} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 px-4 py-3">
                <span>
                  <span className="block text-sm font-black text-white">{award.label}</span>
                  <span className="text-xs text-[#9aa6b6]">{award.games} games</span>
                </span>
                <span className="text-xl font-black tabular-nums text-[#f3d48a]">{matchRatingText(award.average)}</span>
              </li>
            ))}
          </ul>
        </AppSection>
      ) : null}
      <AppSection kicker="Cabinet" title="My awards">
        {medals.length > 0 ? (
          <ul className="grid gap-2">
            {medals.map((award) => (
              <li key={`${award.periodKey}-${award.id}`} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/25 px-3 py-3">
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-sm font-black ${medalTone[award.medal]}`}>
                  {award.place}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-black text-white">{award.title}</span>
                  <span className="mt-0.5 block text-xs text-[#9aa6b6]">{award.stat}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyNote>No top-three award for this team yet.</EmptyNote>
        )}
      </AppSection>
    </div>
  );
}

function AppSection({
  kicker,
  title,
  action,
  children,
}: {
  kicker: string;
  title: string;
  action?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <section className="rounded-[1.6rem] border border-white/10 bg-[radial-gradient(circle_at_top,#2a3850_0%,#202b3d_78%)] p-4 shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#e8b84a]">{kicker}</p>
          <h2 className="mt-1 text-xl font-black tracking-tight text-white">{title}</h2>
        </div>
        {action ? (
          <Link href={action.href} className="shrink-0 text-xs font-bold uppercase tracking-[0.14em] text-[#f3d48a]">
            {action.label}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function ReportTile({
  tone,
  label,
  text,
  large = false,
}: {
  tone: "gold" | "green" | "amber" | "sky";
  label: string;
  text: string;
  large?: boolean;
}) {
  const color = tone === "green" ? "text-[#8fd14f]" : tone === "amber" ? "text-[#f0b45a]" : tone === "sky" ? "text-[#8eb7ff]" : "text-[#e8b84a]";
  return (
    <article className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3">
      <p className={`text-[0.62rem] font-bold uppercase tracking-[0.16em] ${color}`}>{label}</p>
      <p className={`mt-2 text-[#d5deea] ${large ? "text-base leading-7" : "line-clamp-4 text-sm leading-6"}`}>{text}</p>
    </article>
  );
}

function MatchChip({ match }: { match: SeniorMatch }) {
  return (
    <article className="w-[9.4rem] shrink-0 rounded-[1.3rem] border border-white/10 bg-black/30 px-3 py-3">
      <p className="truncate text-sm font-black text-white">{match.opponent}</p>
      <p className="mt-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#8ea0b5]">
        {match.result ?? "Played"}
        {match.score ? ` ${match.score}` : ""}
      </p>
      <p className="mt-3 text-2xl font-black tabular-nums" style={{ color: match.rating == null ? "#9aa6b6" : matchRatingColor(match.rating) }}>
        {match.rating == null ? "—" : matchRatingText(match.rating)}
      </p>
    </article>
  );
}

function Milestone({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/25 px-3 py-3">
      <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#8ea0b5]">{label}</p>
      <p className="mt-1 text-2xl font-black tabular-nums text-white">{value}</p>
      <p className="mt-1 text-xs leading-5 text-[#9aa6b6]">{note}</p>
    </div>
  );
}

function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm leading-6 text-[#c5d0dc]">{children}</p>;
}

function bestRating(matches: SeniorMatch[]) {
  const ratings = matches.flatMap((match) => (match.rating == null ? [] : [match.rating]));
  if (ratings.length === 0) return "—";
  return matchRatingText(Math.max(...ratings));
}
