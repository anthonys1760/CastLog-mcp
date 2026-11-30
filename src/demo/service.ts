import {
  cardinal,
  currentBite,
  scoreLabel,
  scoreSlot,
  type HourlyForecastSlot,
  type PressureReading,
  type ScoreLabel,
} from '../bite-core/index.js';
import { speciesKeyFromName } from '../bite-core/species-profiles.js';
import { readCursor, signCursor } from './cursor.js';
import { bucketFor, type ConditionsBucket, type DemoReading, type DemoSpot } from './generate.js';
import { moonFor } from './moon.js';
import { publicCatch, type PublicCatch } from './project.js';
import { demoCatches, demoSpots, spotByAlias } from './store.js';
import {
  DEMO_SUBJECT,
  FIXTURE_NOW,
  type LureCategory,
  type PressureTrendName,
  type WaterType,
} from './vocab.js';

const NOW = new Date(FIXTURE_NOW);
const DAY_MS = 86_400_000;

export type ToolOk<T> = { ok: true; summary: string; data: T };
export type ToolErr = { ok: false; summary: string };
export type ToolResult<T> = ToolOk<T> | ToolErr;

export type SearchInput = {
  species?: string;
  lure_category?: LureCategory;
  date_from?: string;
  date_to?: string;
  conditions?: {
    pressure_trend?: PressureTrendName;
    wind_band?: ConditionsBucket['wind_band'];
    cloud_band?: ConditionsBucket['cloud_band'];
  };
  limit?: number;
  cursor?: string;
};

export type SearchOutput = {
  catches: PublicCatch[];
  next_cursor?: string;
  total_estimate: number;
};

export type WhereInput = { spot_alias: string } | { place: string };

export type BiteInput = {
  where: WhereInput;
  species?: string;
  hours_ahead?: number;
};

export type BiteOutput = {
  score: number;
  label: ScoreLabel;
  pressure: {
    direction: PressureTrendName;
    delta_hpa: number;
    window_hours: number;
    source: 'history' | 'forecast';
  };
  pressure_note: string;
  conditions_line: string;
  at: string;
  hourly?: { at: string; score: number }[];
  species_adjusted: boolean;
  weather_stale: boolean;
};

export type ConditionsOutput = {
  at: string;
  temp_f: number;
  feels_like_f: number;
  wind_mph: number;
  wind_dir_cardinal: string;
  gust_mph?: number;
  cloud_pct: number;
  pressure_inhg: number;
  pressure_trend: PressureTrendName;
  moon: { phase_name: string; illumination: number };
  weather_stale: boolean;
};

export type PatternsInput = {
  where?: WhereInput;
  species?: string;
  min_matches?: number;
};

export type PatternsOutput = {
  matched_on: ConditionsBucket;
  sample_size: number;
  top_species: { species: string; count: number }[];
  top_lures: { lure_category: LureCategory; count: number }[];
  size_median?: { length_in?: number; weight_lb?: number };
  by_water_type: { water_type: WaterType; count: number }[];
  confidence: 'low' | 'medium' | 'high';
};

function fail(summary: string): ToolErr {
  return { ok: false, summary };
}

function days(isoDate: string): number {
  return Date.parse(`${isoDate}T00:00:00.000Z`);
}

export function mostUsedSpot(): DemoSpot {
  const counts = new Map<string, number>();
  for (const row of demoCatches()) {
    counts.set(row.spot_alias, (counts.get(row.spot_alias) ?? 0) + 1);
  }
  const ranked = [...demoSpots()].sort((a, b) => {
    const delta = (counts.get(b.spot_alias) ?? 0) - (counts.get(a.spot_alias) ?? 0);
    if (delta !== 0) return delta;
    return a.spot_alias < b.spot_alias ? -1 : 1;
  });
  return ranked[0]!;
}

function resolveSpot(where: WhereInput | undefined): DemoSpot | ToolErr {
  if (!where) return mostUsedSpot();
  if ('place' in where) {
    return fail('Demo mode does not resolve place names. Pass a spot_alias.');
  }
  const spot = spotByAlias(where.spot_alias);
  if (!spot) return fail('Unknown spot alias.');
  return spot;
}

function asSlot(reading: DemoReading): HourlyForecastSlot {
  return {
    at: reading.at,
    tempF: reading.tempF,
    feelsLikeF: reading.feelsLikeF,
    conditions: reading.conditions,
    description: reading.description,
    windMph: reading.windMph,
    gustMph: reading.gustMph,
    windDir: reading.windDir,
    cloudPct: reading.cloudPct,
    pressureHpa: reading.pressureHpa,
    pressureInHg: reading.pressureInHg,
  };
}

function pressureReadings(spot: DemoSpot): PressureReading[] {
  return spot.readings.map((reading) => ({ at: reading.at, pressureHpa: reading.pressureHpa }));
}

function currentBucket(spot: DemoSpot): ConditionsBucket {
  const bite = currentBite({
    now: NOW,
    weather: spot.current,
    slots: pressureReadings(spot),
  });
  return bucketFor(spot.current, bite.pressure.direction, spot.at);
}

export function searchCatches(input: SearchInput): ToolResult<SearchOutput> {
  const limit = input.limit ?? 20;
  if (input.date_from && input.date_to) {
    const span = Math.abs(days(input.date_to) - days(input.date_from)) / DAY_MS;
    if (span > 366) return fail('Date span exceeds 366 days.');
  }
  let offset = 0;
  if (input.cursor) {
    const read = readCursor(input.cursor, DEMO_SUBJECT);
    if (read == null) return fail('Invalid cursor.');
    offset = read;
  }
  const speciesKey = input.species ? speciesKeyFromName(input.species) : undefined;
  if (input.species && !speciesKey) {
    return {
      ok: true,
      summary: '0 catches. Species was not in the demo catalog.',
      data: { catches: [], total_estimate: 0 },
    };
  }
  const filtered = demoCatches().filter((row) => {
    if (speciesKey && speciesKeyFromName(row.species) !== speciesKey) return false;
    if (input.lure_category && row.lure_category !== input.lure_category) return false;
    if (input.date_from && row.caught_local_date < input.date_from) return false;
    if (input.date_to && row.caught_local_date > input.date_to) return false;
    if (
      input.conditions?.pressure_trend &&
      row.conditions_bucket.pressure_trend !== input.conditions.pressure_trend
    ) {
      return false;
    }
    if (
      input.conditions?.wind_band &&
      row.conditions_bucket.wind_band !== input.conditions.wind_band
    )
      return false;
    if (
      input.conditions?.cloud_band &&
      row.conditions_bucket.cloud_band !== input.conditions.cloud_band
    )
      return false;
    return true;
  });
  const page = filtered.slice(offset, offset + limit).map(publicCatch);
  const next =
    offset + limit < filtered.length ? signCursor(DEMO_SUBJECT, offset + limit) : undefined;
  const data: SearchOutput = { catches: page, total_estimate: filtered.length };
  if (next) data.next_cursor = next;
  return {
    ok: true,
    summary: `${page.length} of ${filtered.length} catches. Spots are aliases only.`,
    data,
  };
}

export function biteScore(input: BiteInput): ToolResult<BiteOutput> {
  const spot = resolveSpot(input.where);
  if ('ok' in spot) return spot;
  const speciesKey = input.species ? speciesKeyFromName(input.species) : undefined;
  if (input.species && !speciesKey) return fail('Unknown species.');
  const bite = currentBite({
    now: NOW,
    weather: spot.current,
    slots: pressureReadings(spot),
  });
  const slot = asSlot(spot.current);
  const score = speciesKey ? scoreSlot(slot, speciesKey) : bite.score;
  const label = scoreLabel(score);
  const hoursAhead = input.hours_ahead ?? 0;
  const data: BiteOutput = {
    score,
    label: label as BiteOutput['label'],
    pressure: {
      direction: bite.pressure.direction,
      delta_hpa: bite.pressure.deltaHpa,
      window_hours: bite.pressure.windowHours,
      source: bite.pressure.source,
    },
    pressure_note: bite.pressureNote,
    conditions_line: bite.conditionsLine,
    at: bite.at,
    species_adjusted: Boolean(speciesKey),
    weather_stale: false,
  };
  if (hoursAhead > 0) {
    const until = NOW.getTime() + hoursAhead * 3600_000;
    data.hourly = spot.readings
      .filter((reading) => Date.parse(reading.at) <= until)
      .slice(0, 8)
      .map((reading) => ({
        at: reading.at,
        score: scoreSlot(asSlot(reading), speciesKey),
      }));
  }
  return {
    ok: true,
    summary: `${data.score} / ${data.label} / ${data.pressure_note}`,
    data,
  };
}

export function conditions(input: { where: WhereInput }): ToolResult<ConditionsOutput> {
  const spot = resolveSpot(input.where);
  if ('ok' in spot) return spot;
  const bite = currentBite({
    now: NOW,
    weather: spot.current,
    slots: pressureReadings(spot),
  });
  const moon = moonFor(NOW);
  const data: ConditionsOutput = {
    at: spot.at,
    temp_f: spot.current.tempF,
    feels_like_f: spot.current.feelsLikeF,
    wind_mph: spot.current.windMph,
    wind_dir_cardinal: cardinal(spot.current.windDir),
    gust_mph: spot.current.gustMph,
    cloud_pct: spot.current.cloudPct,
    pressure_inhg: spot.current.pressureInHg,
    pressure_trend: bite.pressure.direction,
    moon,
    weather_stale: false,
  };
  return {
    ok: true,
    summary: `${data.temp_f} F, wind ${data.wind_dir_cardinal} ${data.wind_mph} mph, pressure ${data.pressure_trend}.`,
    data,
  };
}

function median(values: number[]): number | undefined {
  if (values.length === 0) return undefined;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const value = sorted.length % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
  return Math.round(value * 10) / 10;
}

function topCounts<T extends string>(values: T[], limit = 5): { key: T; count: number }[] {
  const counts = new Map<T, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, limit)
    .map(([key, count]) => ({ key, count }));
}

export function similarPatterns(input: PatternsInput): ToolResult<PatternsOutput> {
  const spot = resolveSpot(input.where);
  if ('ok' in spot) return spot;
  const speciesKey = input.species ? speciesKeyFromName(input.species) : undefined;
  if (input.species && !speciesKey) return fail('Unknown species.');
  const minMatches = input.min_matches ?? 5;
  const matchedOn = currentBucket(spot);
  const rows = demoCatches().filter((row) => {
    if (speciesKey && speciesKeyFromName(row.species) !== speciesKey) return false;
    const bucket = row.conditions_bucket;
    return (
      bucket.pressure_trend === matchedOn.pressure_trend &&
      bucket.wind_band === matchedOn.wind_band &&
      bucket.cloud_band === matchedOn.cloud_band &&
      bucket.temp_f_band === matchedOn.temp_f_band &&
      bucket.moon_phase === matchedOn.moon_phase
    );
  });
  const suppressed = rows.length < minMatches;
  const lengths = rows.flatMap((row) => (row.length_in == null ? [] : [row.length_in]));
  const weights = rows.flatMap((row) => (row.weight_lb == null ? [] : [row.weight_lb]));
  const lengthMedian = median(lengths);
  const weightMedian = median(weights);
  const data: PatternsOutput = {
    matched_on: matchedOn,
    sample_size: rows.length,
    top_species: suppressed
      ? []
      : topCounts(rows.map((row) => row.species)).map((item) => ({
          species: item.key,
          count: item.count,
        })),
    top_lures: suppressed
      ? []
      : topCounts(rows.map((row) => row.lure_category)).map((item) => ({
          lure_category: item.key,
          count: item.count,
        })),
    by_water_type: suppressed
      ? []
      : topCounts(rows.map((row) => row.water_type)).map((item) => ({
          water_type: item.key,
          count: item.count,
        })),
    confidence: suppressed ? 'low' : rows.length >= 20 ? 'high' : 'medium',
  };
  if (!suppressed && (lengthMedian != null || weightMedian != null)) {
    const size: { length_in?: number; weight_lb?: number } = {};
    if (lengthMedian != null) size.length_in = lengthMedian;
    if (weightMedian != null) size.weight_lb = weightMedian;
    data.size_median = size;
  }
  const summary = suppressed
    ? `${rows.length} matches. Breakdowns suppressed below the minimum.`
    : `${rows.length} matches. Confidence ${data.confidence}.`;
  return { ok: true, summary, data };
}
