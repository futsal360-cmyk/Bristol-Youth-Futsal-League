import { AwardSections, CategoryNav } from "@/components/senior-awards";
import { SeniorCoachReport } from "@/components/senior-coach-report";
import { TermCoachReports } from "@/components/term-coach-reports";
import { packingMission } from "@/data/packing-feedback";
import { SeniorProfileView } from "@/components/senior-profile";
import { awardCategories, buildAwardBoards, totalPeriod } from "@/data/senior-awards";
import { isLeaderboardGoalkeeper, loadPackingRecords, type PackingMatch, type PackingTotals } from "@/data/senior-leaderboard";
import { averageSeniorRatings, seniorRatings } from "@/data/senior-ratings";
import { isSeniorPlayer, seniorPlayers } from "@/data/seniors";
import {
  averageMatchRating,
  isSeniorGoalkeeper,
  officialSideRecord,
  leagueRecordForSide,
  minimumSideGames,
  profileForSide,
  ratedPackingMatches,
  sheetCountsFor,
  sideRecordsFor,
  type SeniorSide,
  type SideGame,
  type SidePacking,
} from "@/data/senior-teams";
import {
  loadYouthPacking,
  youthGamesFor,
  youthPlayerForName,
  youthRowsFor,
  type YouthPacking,
} from "@/data/youth-packing";
import { fullTimeRecord, loadFullTimeSquad, type FullTimeSquad } from "@/lib/fulltime";
import { loadNationalLeague, nationalLeagueRecord, type NationalLeagueSquad } from "@/lib/national-league";
import type { ParentPlayer } from "@/lib/parents";

export function isFutsal360Team(team: string) {
  const key = team.toLowerCase().replace(/[^a-z0-9]/g, "");
  return key.includes("futsal360") || key.includes("f360");
}

function seniorNameFor(raw: string, youthName: string | null) {
  if (youthName && isSeniorPlayer(youthName)) return youthName;
  return seniorPlayers.find((name) => name.toLowerCase() === raw.trim().toLowerCase()) ?? null;
}

function teamBoards(matches: readonly PackingMatch[], side: SeniorSide, keeper: boolean) {
  return buildAwardBoards({
    matches,
    side,
    group: keeper ? "goalkeepers" : "outfield",
    period: totalPeriod,
    official: null,
  });
}

function youthBoards(matches: readonly PackingMatch[], group: string, keeper: boolean) {
  const scoped = matches.filter((match) => match.side === group);
  return teamBoards(scoped, group as SeniorSide, keeper);
}

export async function MembershipPackingProfiles({
  players,
  view = "packing",
  framed = false,
}: {
  players: ParentPlayer[];
  view?: "packing" | "reports" | "awards";
  framed?: boolean;
}) {
  const clubPlayers = players.filter((player) => isFutsal360Team(player.team));
  if (clubPlayers.length === 0) return null;
  const youth = await loadYouthPacking();
  const linked = clubPlayers.flatMap((player) => {
    const youthPlayer = youthPlayerForName(youth.players, player.fullName);
    const seniorName = seniorNameFor(player.fullName, youthPlayer?.name ?? null);
    if (!youthPlayer && !seniorName) return [];
    return [{ player, youthPlayer, seniorName }];
  });
  if (linked.length === 0) {
    return framed ? <p className="mt-6 text-sm leading-6 text-white/70">No packing stats are linked to this name yet.</p> : null;
  }
  const needsSenior = linked.some((entry) => entry.seniorName);
  const [packing, squad, leagueSquad] = needsSenior
    ? await Promise.all([loadPackingRecords(), loadFullTimeSquad(), loadNationalLeague()])
    : [null, null, null];

  return (
    <div className={framed ? "mt-6 grid gap-10" : "mt-12 grid gap-12"}>
      {linked.map(({ player, youthPlayer, seniorName }) => {
        const sides = seniorName && packing ? sideRecordsFor(seniorName, sheetCountsFor(seniorName, packing.matches), squad, leagueSquad) : [];
        const groups = (youthPlayer?.groups ?? []).filter((group) =>
          youth.totals.some((row) => row.name === youthPlayer?.name && row.side === group && row.matches >= minimumSideGames),
        );
        if (groups.length === 0 && sides.length === 0) {
          return framed ? (
            <p key={player.id} className="mt-6 text-sm leading-6 text-white/70">
              Packing stats appear once this player has two games for a team.
            </p>
          ) : null;
        }
        return (
          <section key={player.id} className="grid gap-8">
            {framed ? null : (
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Futsal 360</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-white">{player.fullName}</h2>
                <p className="mt-2 text-sm leading-6 text-white/70">Stats linked to this Futsal 360 membership. The awards cabinet is only for the teams {player.fullName} plays for.</p>
              </div>
            )}
            {groups.map((group) => (
              <div key={group} className="youth-pack-stage">
                <TeamBlock
                  view={view}
                  name={youthPlayer?.name ?? player.fullName}
                  label={group}
                  rows={youthRowsFor(youth.totals)}
                  games={youthGamesFor(youth.matches)}
                  totals={youth.totals}
                  awards={youthBoards(youth.matches, group, isLeaderboardGoalkeeper(youthPlayer?.name ?? ""))}
                  youthCard
                />
              </div>
            ))}
            {seniorName && packing
              ? sides.map((record) => (
                  <TeamBlock
                    key={record.side}
                    view={view}
                    name={seniorName}
                    label={record.side}
                    rows={packing.totals}
                    games={packing.matches}
                    totals={packing.totals}
                    awards={teamBoards(packing.matches, record.side, isLeaderboardGoalkeeper(seniorName))}
                    squad={squad}
                    leagueSquad={leagueSquad}
                    side={record.side}
                  />
                ))
              : null}
          </section>
        );
      })}
    </div>
  );
}

function TeamBlock({
  view,
  name,
  label,
  rows,
  games,
  totals,
  awards,
  squad = null,
  leagueSquad = null,
  side,
  youthCard = false,
}: {
  view: "packing" | "reports" | "awards";
  name: string;
  label: string;
  rows: SidePacking[];
  games: SideGame[];
  totals: readonly PackingTotals[];
  awards: ReturnType<typeof buildAwardBoards>;
  squad?: FullTimeSquad | null;
  leagueSquad?: NationalLeagueSquad | null;
  side?: SeniorSide;
  youthCard?: boolean;
}) {
  const packingSide = (side ?? label) as SeniorSide;
  const profile = profileForSide(name, rows, packingSide, games);
  const packingRows = ratedPackingMatches(name, packingSide, games);
  const roster = [...new Set(games.filter((game) => game.side === packingSide).map((game) => game.name))];
  const keeper = isSeniorGoalkeeper(name);
  const teamAverage = averageSeniorRatings(
    roster.flatMap((player) => {
      if (player === name || (keeper && !isSeniorGoalkeeper(player))) return [];
      const ratings = seniorRatings(player, null, profileForSide(player, rows, packingSide, games), false);
      return ratings ? [ratings] : [];
    }),
  );
  const record = side === "Seniors" ? fullTimeRecord(squad ?? null, name) : null;
  const league = side ? leagueRecordForSide(nationalLeagueRecord(leagueSquad ?? null, name), side) : null;
  if (view === "reports") {
    return (
      <>
        <TermCoachReports
          name={name}
          profile={profile}
          side={packingSide}
          matches={games}
          officialSeason={side ? officialSideRecord(name, side, squad ?? null, leagueSquad ?? null) : null}
          source={youthCard ? "youth" : "seniors"}
        />
        <SeniorCoachReport name={name} profile={profile} side={packingSide} packing={totals} matches={games} />
      </>
    );
  }
  if (view === "awards") {
    return (
      <div className={youthCard ? "youth-pack-card rounded-[2rem] border border-white/10 p-5 sm:p-6" : undefined}>
        <h3 className="text-2xl font-black tracking-tight text-white">{label} awards cabinet</h3>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9aa6b6]">Awards for {label} only.</p>
        <CategoryNav categories={awardCategories.filter((category) => awards.some((board) => board.category === category.id && board.standings.length > 0))} />
        <AwardSections categories={awardCategories} boards={awards} linked={false} />
      </div>
    );
  }
  return (
    <div>
      <PackingProfile
        name={name}
        label={label}
        profile={profile}
        packingRows={profile?.matches ?? packingRows}
        average={averageMatchRating(profile ? profile.matches : packingRows)}
        teamAverage={teamAverage}
        averageLabel={keeper ? "Other keepers" : `${label} average`}
        record={record}
        recordUnavailable={side === "Seniors" && squad === null}
        league={league}
        leagueUnavailable={side != null && side !== "Seniors" && leagueSquad === null}
        mission={packingMission(name, packingSide, totals, games)}
        youthCard={youthCard}
      />
    </div>
  );
}

function PackingProfile({
  name,
  label,
  profile,
  packingRows,
  average,
  teamAverage,
  averageLabel,
  record,
  recordUnavailable,
  league,
  leagueUnavailable,
  mission,
  youthCard = false,
}: {
  name: string;
  label: string;
  profile: ReturnType<typeof profileForSide>;
  packingRows: { opponent: string; rating?: number }[];
  average: number | null;
  teamAverage: ReturnType<typeof averageSeniorRatings>;
  averageLabel: string;
  record: ReturnType<typeof fullTimeRecord>;
  recordUnavailable: boolean;
  league: ReturnType<typeof leagueRecordForSide>;
  leagueUnavailable: boolean;
  mission: ReturnType<typeof packingMission>;
  youthCard?: boolean;
}) {
  return (
    <SeniorProfileView
      name={name}
      profile={profile}
      ratings={seniorRatings(name, null, profile, false)}
      record={record}
      recordUnavailable={recordUnavailable}
      league={league}
      leagueUnavailable={leagueUnavailable}
      side={label}
      packingMatches={packingRows}
      averageRating={average}
      teamAverage={teamAverage}
      averageLabel={averageLabel}
      trendFirst
      mission={mission}
      youthCard={youthCard}
    />
  );
}
