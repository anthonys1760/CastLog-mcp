export const LURE_CATEGORIES = [
  'soft_plastic',
  'crankbait',
  'spinnerbait',
  'jig',
  'topwater',
  'fly',
  'live_bait',
  'spoon',
  'swimbait',
  'other',
] as const;

export type LureCategory = (typeof LURE_CATEGORIES)[number];

export const WATER_TYPES = ['lake', 'river', 'pond', 'reservoir', 'unknown'] as const;
export type WaterType = (typeof WATER_TYPES)[number];

export const PRESSURE_TRENDS = ['rising', 'falling', 'steady'] as const;
export type PressureTrendName = (typeof PRESSURE_TRENDS)[number];

export const WIND_BANDS = ['calm', 'light', 'breezy', 'strong'] as const;
export const CLOUD_BANDS = ['clear', 'partly', 'overcast'] as const;
export const TEMP_BANDS = ['<45', '45-55', '55-65', '65-75', '>75'] as const;

export const SCORE_LABELS = ['Prime', 'Good bite', 'Fair', 'Slow', 'Poor'] as const;
export const CONFIDENCE = ['low', 'medium', 'high'] as const;

export const SPOT_ALIAS = /^spot-[0-9a-f]{4}$/;

/** Frozen demo clock. Scores do not depend on the wall clock. */
export const FIXTURE_NOW = '2026-11-29T21:34:00.000Z';

export const DEMO_SUBJECT = 'demo';
