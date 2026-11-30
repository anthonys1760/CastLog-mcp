/**
 * Headline bands. Edges match `scoreBands` / `heroScoreLabel` in the app's
 * constants/forecast-tokens.ts. The rest of that token file is UI-only and
 * is not part of the scoring core.
 */

export const scoreBands = [
  { min: 80, max: 100, key: 'prime', label: 'Prime' },
  { min: 65, max: 79, key: 'good', label: 'Good bite' },
  { min: 50, max: 64, key: 'fair', label: 'Fair' },
  { min: 35, max: 49, key: 'slow', label: 'Slow' },
  { min: 0, max: 34, key: 'poor', label: 'Poor' },
] as const;

export type ScoreLabel = (typeof scoreBands)[number]['label'];

export function bandFor(score: number) {
  const clamped = Math.max(0, Math.min(100, score));
  return (
    scoreBands.find((band) => clamped >= band.min && clamped <= band.max) ??
    scoreBands[scoreBands.length - 1]
  );
}

/** Forecast hero verdict. Single source of truth: `scoreBands`. */
export function heroScoreLabel(score: number): ScoreLabel {
  return bandFor(score).label;
}
