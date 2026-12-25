/** Scores cluster around the team average, so the radar draws 55–95 across the whole shape. */
const radarLow = 55;
const radarHigh = 95;

export const radarMarks = [65, 75, 85, 95] as const;
export const youthRadarMarks = [65, 82, 85, 95] as const;

export function radarMarksFor(youth = false) {
  return youth ? youthRadarMarks : radarMarks;
}

export function radarAverageMark(youth = false) {
  return youth ? 82 : 75;
}

export function radarReach(value: number) {
  return Math.min(1, Math.max(0, (value - radarLow) / (radarHigh - radarLow)));
}
