import { packingFeedbackLibrary, type PackingFeedback } from "@/data/packing-feedback";
import type { PackingTotals } from "@/data/senior-leaderboard";
import { ratingGroups } from "@/data/senior-ratings";

export type OverviewAttributeKey = (typeof ratingGroups)[number]["key"];

export type OverviewAttributeDetail = {
  key: OverviewAttributeKey;
  rows: { label: string; value: string }[];
  note: string;
};

function count(value: number | undefined) {
  return value ?? 0;
}

function perTwenty(total: number, time: number) {
  if (time <= 0) return "—";
  return (total / time).toFixed(2);
}

function mean(values: number[]) {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function feedbackFor(stat: string): PackingFeedback | undefined {
  return packingFeedbackLibrary.find((item) => item.stat === stat);
}

function coachNote(item: PackingFeedback | undefined, ahead: boolean | null, fallback: string) {
  if (!item) return fallback;
  if (ahead === true) return item.positive;
  if (ahead === false) return item.development;
  return fallback;
}

function aheadOfTeam(player: number, team: number | null, lowerIsBetter = false) {
  if (team == null || Math.abs(player - team) < 0.005) return null;
  return lowerIsBetter ? player < team : player > team;
}

export function overviewAttributeDetails(
  player: PackingTotals | null,
  squad: readonly PackingTotals[],
  goals: number | null = null,
): OverviewAttributeDetail[] {
  if (!player || player.time <= 0) return [];
  const peers = squad.filter((row) => row.time > 0 && !(row.name === player.name && row.side === player.side));
  const time = player.time;

  const passingNet = (count(player.positivePasses) - count(player.negativePasses)) / time;
  const passingTeam = mean(peers.map((row) => (count(row.positivePasses) - count(row.negativePasses)) / row.time));
  const dribblingNet = (count(player.positiveDribbles) - count(player.negativeDribbles)) / time;
  const dribblingTeam = mean(peers.map((row) => (count(row.positiveDribbles) - count(row.negativeDribbles)) / row.time));
  const shots = count(player.shots) / time;
  const shotsTeam = mean(peers.map((row) => count(row.shots) / row.time));
  const receives = count(player.positiveReceiving) / time;
  const receivesTeam = mean(peers.map((row) => count(row.positiveReceiving) / row.time));
  const wins = count(player.positiveInvolvement) / time;
  const winsTeam = mean(peers.map((row) => count(row.positiveInvolvement) / row.time));
  const tackles = count(player.negativeTackles) / time;
  const tacklesTeam = mean(peers.map((row) => count(row.negativeTackles) / row.time));
  const decisions =
    (count(player.negativePasses) + count(player.negativeDribbles) + count(player.negativeRuns) + count(player.negativeTackles)) / time;
  const decisionsTeam = mean(
    peers.map(
      (row) =>
        (count(row.negativePasses) + count(row.negativeDribbles) + count(row.negativeRuns) + count(row.negativeTackles)) / row.time,
    ),
  );

  return [
    {
      key: "passing",
      rows: [
        { label: "Positive passes", value: String(count(player.positivePasses)) },
        { label: "Negative passes", value: String(count(player.negativePasses)) },
        { label: "Net per 20 min", value: perTwenty(count(player.positivePasses) - count(player.negativePasses), time) },
        ...(passingTeam == null ? [] : [{ label: "Team average", value: passingTeam.toFixed(2) }]),
      ],
      note: coachNote(
        feedbackFor(passingNet >= (passingTeam ?? passingNet) ? "Positive Passes" : "Negative Passes"),
        aheadOfTeam(passingNet, passingTeam),
        "Passing is positive passes minus negative passes, per 20 minutes. More forward passes and fewer giveaways lift this score.",
      ),
    },
    {
      key: "dribbling",
      rows: [
        { label: "Positive dribbles", value: String(count(player.positiveDribbles)) },
        { label: "Negative dribbles", value: String(count(player.negativeDribbles)) },
        { label: "Net per 20 min", value: perTwenty(count(player.positiveDribbles) - count(player.negativeDribbles), time) },
        ...(dribblingTeam == null ? [] : [{ label: "Team average", value: dribblingTeam.toFixed(2) }]),
      ],
      note: coachNote(
        feedbackFor(dribblingNet >= (dribblingTeam ?? dribblingNet) ? "Positive Dribbles" : "Negative Dribbles"),
        aheadOfTeam(dribblingNet, dribblingTeam),
        "Dribbling is positive dribbles minus negative dribbles, per 20 minutes. Beating a player helps; running into pressure hurts.",
      ),
    },
    {
      key: "shooting",
      rows: [
        { label: "Shots", value: String(count(player.shots)) },
        { label: "Shots per 20 min", value: perTwenty(count(player.shots), time) },
        ...(goals == null ? [] : [{ label: "Goals", value: String(goals) }]),
        ...(shotsTeam == null ? [] : [{ label: "Team average", value: shotsTeam.toFixed(2) }]),
      ],
      note:
        aheadOfTeam(shots, shotsTeam) === false
          ? "Shooting uses shots per 20 minutes, then moves with goals. Look to shoot when the lane to goal is on."
          : "Shooting uses shots per 20 minutes, then moves with goals. More shots and goals lift this score.",
    },
    {
      key: "movement",
      rows: [
        { label: "Positive receives", value: String(count(player.positiveReceiving)) },
        { label: "Receives per 20 min", value: perTwenty(count(player.positiveReceiving), time) },
        ...(receivesTeam == null ? [] : [{ label: "Team average", value: receivesTeam.toFixed(2) }]),
      ],
      note: coachNote(
        feedbackFor("Positive Receives"),
        aheadOfTeam(receives, receivesTeam),
        "Movement is positive receives per 20 minutes. Finding space to receive gives teammates a passing option.",
      ),
    },
    {
      key: "ballWinning",
      rows: [
        { label: "Positive interceptions", value: String(count(player.positiveInvolvement)) },
        { label: "Wins per 20 min", value: perTwenty(count(player.positiveInvolvement), time) },
        ...(winsTeam == null ? [] : [{ label: "Team average", value: winsTeam.toFixed(2) }]),
      ],
      note: coachNote(
        feedbackFor("Positive Interceptions"),
        aheadOfTeam(wins, winsTeam),
        "Ball winning is positive interceptions per 20 minutes. Reading the pass early wins the ball back.",
      ),
    },
    {
      key: "defence",
      rows: [
        { label: "Negative tackles", value: String(count(player.negativeTackles)) },
        { label: "Tackles per 20 min", value: perTwenty(count(player.negativeTackles), time) },
        ...(tacklesTeam == null ? [] : [{ label: "Team average", value: tacklesTeam.toFixed(2) }]),
      ],
      note: coachNote(
        feedbackFor("Negative Tackles"),
        aheadOfTeam(tackles, tacklesTeam, true),
        "Defence is negative tackles per 20 minutes. Fewer missed tackles is better.",
      ),
    },
    {
      key: "decisionMaking",
      rows: [
        { label: "Negative passes", value: String(count(player.negativePasses)) },
        { label: "Negative dribbles", value: String(count(player.negativeDribbles)) },
        { label: "Following runners", value: String(count(player.negativeRuns)) },
        { label: "Negative tackles", value: String(count(player.negativeTackles)) },
        { label: "Negatives per 20 min", value: perTwenty(
          count(player.negativePasses) + count(player.negativeDribbles) + count(player.negativeRuns) + count(player.negativeTackles),
          time,
        ) },
        ...(decisionsTeam == null ? [] : [{ label: "Team average", value: decisionsTeam.toFixed(2) }]),
      ],
      note:
        aheadOfTeam(decisions, decisionsTeam, true) === false
          ? "Decision making adds every negative action, per 20 minutes. Fewer giveaways, missed tackles and lost runners is better."
          : "Decision making adds every negative action, per 20 minutes. Keeping those mistakes down protects the team.",
    },
  ];
}
