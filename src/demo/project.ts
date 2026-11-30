import { SPECIES_PROFILES, speciesKeyFromName } from '../bite-core/species-profiles.js';
import type { DemoCatch } from './generate.js';
import {
  LURE_CATEGORIES,
  SPOT_ALIAS,
  WATER_TYPES,
  type LureCategory,
  type WaterType,
} from './vocab.js';

export type PublicSize = { length_in?: number; weight_lb?: number };

export type PublicCatch = {
  species: string;
  caught_local_date: string;
  size: PublicSize;
  lure_category: LureCategory;
  conditions_bucket: DemoCatch['conditions_bucket'];
  spot_alias: string;
  water_type: WaterType;
};

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function publicCatch(row: DemoCatch): PublicCatch {
  const size: PublicSize = {};
  if (row.length_in != null) size.length_in = round1(row.length_in);
  if (row.weight_lb != null) size.weight_lb = round1(row.weight_lb);
  return {
    species: row.species,
    caught_local_date: row.caught_local_date,
    size,
    lure_category: row.lure_category,
    conditions_bucket: { ...row.conditions_bucket },
    spot_alias: row.spot_alias,
    water_type: row.water_type,
  };
}

function asLure(value: unknown): LureCategory {
  if (typeof value === 'string' && (LURE_CATEGORIES as readonly string[]).includes(value)) {
    return value as LureCategory;
  }
  return 'other';
}

function asWater(value: unknown): WaterType {
  if (typeof value === 'string' && (WATER_TYPES as readonly string[]).includes(value)) {
    return value as WaterType;
  }
  return 'unknown';
}

/** Drop coordinate-shaped or multi-number free text. Keep one measurement, one decimal. */
export function parseMeasure(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value) && Math.abs(value) < 500) {
    const text = String(value);
    if (/\.\d{4,}/.test(text)) return undefined;
    return round1(value);
  }
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (trimmed.length > 40) return undefined;
  if (/[,;]|°|latitude|longitude|\blat\b|\blon\b/i.test(trimmed)) return undefined;
  const match = trimmed.match(
    /^(-?\d{1,3}(?:\.\d{1,3})?)\s*(?:in|inch|inches|lb|lbs|pound|pounds)?$/i,
  );
  if (!match?.[1]) return undefined;
  const parsed = Number(match[1]);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 500) return undefined;
  return round1(parsed);
}

/**
 * Allowlist projector for an untrusted row. Unknown species, bad aliases,
 * notes, coordinates, and free-text lures never come through.
 */
export function projectUntrusted(raw: Record<string, unknown>): PublicCatch | null {
  if (typeof raw.species !== 'string') return null;
  const key = speciesKeyFromName(raw.species);
  if (!key) return null;
  if (typeof raw.spot_alias !== 'string' || !SPOT_ALIAS.test(raw.spot_alias)) return null;
  if (
    typeof raw.caught_local_date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(raw.caught_local_date)
  ) {
    return null;
  }
  const bucket = raw.conditions_bucket;
  if (!bucket || typeof bucket !== 'object') return null;
  const size: PublicSize = {};
  const length = parseMeasure(raw.length_in ?? raw.length);
  const weight = parseMeasure(raw.weight_lb ?? raw.weight);
  if (length != null) size.length_in = length;
  if (weight != null) size.weight_lb = weight;
  return {
    species: SPECIES_PROFILES[key].displayName,
    caught_local_date: raw.caught_local_date,
    size,
    lure_category: asLure(raw.lure_category ?? raw.lure),
    conditions_bucket: bucket as DemoCatch['conditions_bucket'],
    spot_alias: raw.spot_alias,
    water_type: asWater(raw.water_type),
  };
}
