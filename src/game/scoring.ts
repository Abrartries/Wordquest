// How points are worked out. Every line is shown to the player.
export const ATTEMPT_POINTS = [100, 80, 60, 40, 25, 10];
export const NO_LIFELINE_BONUS = 20;
export const LEVEL_BONUS = 50;

export interface ScoreLine {
  label: string;
  points: number;
}

/** Points for solving a word on a given attempt (1 to 6). Lifelines arrive in Phase 5, so none are used yet. */
export function solveScore(attempt: number): ScoreLine[] {
  return [
    { label: `Solved on attempt ${attempt}`, points: ATTEMPT_POINTS[attempt - 1] ?? 0 },
    { label: 'No lifelines used', points: NO_LIFELINE_BONUS },
  ];
}

export const totalOf = (lines: ScoreLine[]): number => lines.reduce((sum, line) => sum + line.points, 0);
