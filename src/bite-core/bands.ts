/**
 * Condition buckets shared by tool output. Wind and cloud edges match
 * `windWord` and `cloudBand` in bite-now.ts. Temperature bands are the
 * tool-spec buckets.
 */

export type WindBand = 'calm' | 'light' | 'breezy' | 'strong';
export type CloudBand = 'clear' | 'partly' | 'overcast';
export type TempBand = '<45' | '45-55' | '55-65' | '65-75' | '>75';

export function windBand(mph: number): WindBand {
  if (mph < 3) return 'calm';
  if (mph < 10) return 'light';
  if (mph < 18) return 'breezy';
  return 'strong';
}

export function cloudBandLabel(pct: number): CloudBand {
  if (pct < 25) return 'clear';
  if (pct < 70) return 'partly';
  return 'overcast';
}

export function tempBand(tempF: number): TempBand {
  if (tempF < 45) return '<45';
  if (tempF < 55) return '45-55';
  if (tempF < 65) return '55-65';
  if (tempF <= 75) return '65-75';
  return '>75';
}

/** Same conversion the PR #151 fixture uses for 1008 hPa → 29.77 inHg. */
export function hpaToInHg(hpa: number): number {
  return Math.round(hpa * 0.02953 * 100) / 100;
}
