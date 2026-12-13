/** Scores cluster around 75, so the radar draws 55–95 across the whole shape. */
const radarLow = 55;
const radarHigh = 95;

export const radarMarks = [65, 75, 85, 95] as const;

export function radarReach(value: number) {
  return Math.min(1, Math.max(0, (value - radarLow) / (radarHigh - radarLow)));
}
