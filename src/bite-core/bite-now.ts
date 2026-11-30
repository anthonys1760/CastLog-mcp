import type { WeatherSnapshot } from './conditions.js';

/**
 * `scoreLabel` is the headline map both screens read. The band edges match
 * `scoreBands` / `heroScoreLabel` in `constants/forecast-tokens.ts`. This file
 * does not import that module: Node's test runner cannot resolve extensionless
 * relative imports, and the token file is the other half of the same lock
 * (`tests/current-bite.test.ts` asserts they agree for every score 0–100).
 */

const SCORE_LABELS: { min: number; label: string }[] = [
  { min: 80, label: 'Prime' },
  { min: 65, label: 'Good bite' },
  { min: 50, label: 'Fair' },
  { min: 35, label: 'Slow' },
  { min: 0, label: 'Poor' },
];

/**
 * Score → label for Home and Forecast. Same bands as `heroScoreLabel`.
 * Home's old solunar headlines ("Average day") were not this mapping.
 */
export function scoreLabel(score: number): string {
  const clamped = Math.max(0, Math.min(100, score));
  return (SCORE_LABELS.find((b) => clamped >= b.min) ?? SCORE_LABELS[SCORE_LABELS.length - 1])
    .label;
}

/**
 * Headline "now" bite shared by the Home card and the Forecast hero.
 *
 * Score is the unspecied `scoreSlot` base (pressure / wind / cloud) applied
 * to the current observation — the same formula the hourly bars use on each
 * future slot. The label is `scoreLabel`, whose bands match `heroScoreLabel`.
 *
 * Pressure trend is computed once here. OpenWeather `/weather` + `/forecast`
 * do not include the previous six hours, so:
 *   1. If the caller supplies a reading about 6h earlier, delta = current − earlier.
 *   2. Otherwise delta = (forecast slot nearest now+6h) − current.
 *      The slot is the first one at or after now+5.5h, matching the Forecast
 *      tile. It is not the last slot in the 24h series — that span can point
 *      the opposite direction from the next 6h.
 * Later minus earlier. A drop is negative and the direction is "falling".
 */

export type PressureDirection = 'rising' | 'falling' | 'steady';

export type PressureTrend = {
  direction: PressureDirection;
  /** Signed hPa. Negative means pressure is lower at the later end of the window. */
  deltaHpa: number;
  windowHours: number;
  /** `history` = current vs ~6h earlier. `forecast` = current vs the next ~6h slot. */
  source: 'history' | 'forecast';
};

export type PressureReading = { at: string; pressureHpa: number };

const HOUR_MS = 3600_000;

export function pressureTrendFromReadings(args: {
  now: Date;
  currentHpa: number;
  readings?: PressureReading[];
  windowHours?: number;
}): PressureTrend {
  const windowHours = args.windowHours ?? 6;
  const nowMs = args.now.getTime();
  const points = (args.readings ?? [])
    .map((r) => ({ t: Date.parse(r.at), p: r.pressureHpa }))
    .filter((r) => Number.isFinite(r.t) && r.p > 0)
    .sort((a, b) => a.t - b.t);

  const pastTarget = nowMs - windowHours * HOUR_MS;
  const pastPool = points.filter((p) => p.t <= nowMs - 3 * HOUR_MS);
  const past = closestWithin(pastPool, pastTarget, 2 * HOUR_MS);
  if (past) {
    const delta = Math.round(args.currentHpa - past.p);
    const hours = Math.max(1, Math.round((nowMs - past.t) / HOUR_MS));
    return packTrend(delta, hours, 'history');
  }

  const futureTarget = nowMs + windowHours * HOUR_MS;
  const future =
    points.find((p) => p.t >= futureTarget - 30 * 60_000) ??
    points.filter((p) => p.t > nowMs).at(-1);
  if (!future) return packTrend(0, windowHours, 'forecast');
  return packTrend(Math.round(future.p - args.currentHpa), windowHours, 'forecast');
}

function closestWithin(
  points: { t: number; p: number }[],
  target: number,
  maxDist: number,
): { t: number; p: number } | null {
  let best: { t: number; p: number } | null = null;
  let bestDist = maxDist;
  for (const pt of points) {
    const dist = Math.abs(pt.t - target);
    if (dist <= bestDist) {
      best = pt;
      bestDist = dist;
    }
  }
  return best;
}

function packTrend(
  deltaHpa: number,
  windowHours: number,
  source: PressureTrend['source'],
): PressureTrend {
  const direction: PressureDirection =
    deltaHpa >= 1 ? 'rising' : deltaHpa <= -1 ? 'falling' : 'steady';
  return { direction, deltaHpa, windowHours, source };
}

/** "Falling -3 / 6h" — the signed delta is negative when pressure is dropping. */
export function pressureTrendNote(trend: PressureTrend): string {
  if (trend.direction === 'steady') return `Steady next ${trend.windowHours} hours`;
  const signed = trend.deltaHpa > 0 ? `+${trend.deltaHpa}` : `${trend.deltaHpa}`;
  const word = trend.direction === 'falling' ? 'Falling' : 'Rising';
  return `${word} ${signed} / ${trend.windowHours}h`;
}

export function pressureDirectionFor(
  weather: { pressureHpa: number },
  slots: PressureReading[] | undefined,
  now: Date,
): PressureDirection {
  return pressureTrendFromReadings({
    now,
    currentHpa: weather.pressureHpa,
    readings: slots ?? [],
  }).direction;
}

export function cardinal(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

const CARDINAL_WORD: Record<string, string> = {
  N: 'north',
  NE: 'northeast',
  E: 'east',
  SE: 'southeast',
  S: 'south',
  SW: 'southwest',
  W: 'west',
  NW: 'northwest',
};

function windWord(mph: number): string {
  if (mph < 3) return 'calm';
  if (mph < 10) return 'light';
  if (mph < 18) return 'breezy';
  return 'strong';
}

/** "Falling pressure · calm wind". Direction comes from the shared trend. */
export function conditionsLineFrom(input: {
  direction?: PressureDirection | null;
  windMph?: number;
  windDir?: number;
}): string {
  const parts: string[] = [];
  if (input.direction) {
    const trend = input.direction;
    parts.push(`${trend[0].toUpperCase()}${trend.slice(1)} pressure`);
  }
  if (input.windMph != null && input.windDir != null) {
    const word = windWord(input.windMph);
    parts.push(
      word === 'calm' ? 'calm wind' : `${word} ${CARDINAL_WORD[cardinal(input.windDir)]} wind`,
    );
  }
  if (parts.length === 0) return '';
  const line = parts.join(' · ');
  return line[0].toUpperCase() + line.slice(1);
}

function pressureBand(inHg: number): number {
  const delta = Math.abs(inHg - 30.0);
  if (delta < 0.1) return 85;
  if (delta < 0.25) return 75;
  if (delta < 0.5) return 60;
  return 40;
}

function windBand(mph: number): number {
  if (mph < 3) return 55;
  if (mph < 10) return 85;
  if (mph < 15) return 70;
  return 45;
}

function cloudBand(pct: number): number {
  if (pct < 25) return 55;
  if (pct < 70) return 80;
  return 70;
}

export function clampScore(n: number, lo = 0, hi = 100): number {
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

/** Unrounded pressure/wind/cloud blend. Species scoring blends this before rounding. */
export function scoreConditionsRaw(input: {
  pressureInHg: number;
  windMph: number;
  cloudPct: number;
}): number {
  return (
    0.35 * pressureBand(input.pressureInHg) +
    0.3 * windBand(input.windMph) +
    0.35 * cloudBand(input.cloudPct)
  );
}

/** 0–100 headline score for the current observation. No species adjustment. */
export function scoreConditions(input: {
  pressureInHg: number;
  windMph: number;
  cloudPct: number;
}): number {
  return clampScore(scoreConditionsRaw(input));
}

export type CurrentBite = {
  score: number;
  label: string;
  pressure: PressureTrend;
  /** Forecast factor note, e.g. "Falling -3 / 6h". */
  pressureNote: string;
  /** Home subtitle, e.g. "Falling pressure · calm wind". */
  conditionsLine: string;
  at: string;
};

export type CurrentBiteInput = {
  now: Date;
  weather: Pick<
    WeatherSnapshot,
    'pressureHpa' | 'pressureInHg' | 'windMph' | 'windDir' | 'cloudPct'
  >;
  slots?: PressureReading[];
};

/** The one headline bite. Home and Forecast both call this. */
export function currentBite(input: CurrentBiteInput): CurrentBite {
  const pressure = pressureTrendFromReadings({
    now: input.now,
    currentHpa: input.weather.pressureHpa,
    readings: input.slots ?? [],
  });
  const score = scoreConditions(input.weather);
  return {
    score,
    label: scoreLabel(score),
    pressure,
    pressureNote: pressureTrendNote(pressure),
    conditionsLine: conditionsLineFrom({
      direction: pressure.direction,
      windMph: input.weather.windMph,
      windDir: input.weather.windDir,
    }),
    at: input.now.toISOString(),
  };
}
