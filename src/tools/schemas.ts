import * as z from 'zod/v4';
import {
  CLOUD_BANDS,
  CONFIDENCE,
  LURE_CATEGORIES,
  PRESSURE_TRENDS,
  SCORE_LABELS,
  SPOT_ALIAS,
  TEMP_BANDS,
  WATER_TYPES,
  WIND_BANDS,
} from '../demo/vocab.js';

const spotAlias = z
  .string()
  .regex(SPOT_ALIAS)
  .describe('Opaque spot alias, for example spot-7f3a.');
const place = z.string().min(1).max(80).describe('Not resolved in demo mode, and never echoed.');

export const whereSchema = z.union([
  z.strictObject({ spot_alias: spotAlias }),
  z.strictObject({ place }),
]);

const conditionsFilter = z
  .strictObject({
    pressure_trend: z.enum(PRESSURE_TRENDS).optional(),
    wind_band: z.enum(WIND_BANDS).optional(),
    cloud_band: z.enum(CLOUD_BANDS).optional(),
  })
  .describe('Optional condition bands. Omitted fields are not filtered.');

const sizeSchema = z.strictObject({
  length_in: z.number().optional(),
  weight_lb: z.number().optional(),
});

const bucketSchema = z.strictObject({
  pressure_trend: z.enum(PRESSURE_TRENDS),
  wind_band: z.enum(WIND_BANDS),
  cloud_band: z.enum(CLOUD_BANDS),
  temp_f_band: z.enum(TEMP_BANDS),
  moon_phase: z.string().max(40),
});

const publicCatchSchema = z.strictObject({
  species: z.string(),
  caught_local_date: z.iso.date(),
  size: sizeSchema,
  lure_category: z.enum(LURE_CATEGORIES),
  conditions_bucket: bucketSchema,
  spot_alias: spotAlias,
  water_type: z.enum(WATER_TYPES),
});

export const searchInput = z.strictObject({
  species: z
    .string()
    .max(40)
    .optional()
    .describe('Common name. Mapped to a species key. Unknown names match nothing.'),
  lure_category: z.enum(LURE_CATEGORIES).optional(),
  date_from: z.iso.date().optional(),
  date_to: z.iso
    .date()
    .optional()
    .describe('Inclusive. The span with date_from is at most 366 days.'),
  conditions: conditionsFilter.optional(),
  limit: z.number().int().min(1).max(50).optional().describe('Page size. Default 20.'),
  cursor: z.string().max(512).optional().describe('Opaque cursor from a previous page.'),
});

export const searchOutput = z.strictObject({
  catches: z.array(publicCatchSchema).max(50),
  next_cursor: z.string().optional(),
  total_estimate: z.number().int().nonnegative(),
});

export const biteInput = z.strictObject({
  where: whereSchema,
  species: z
    .string()
    .max(40)
    .optional()
    .describe('When set, the score uses the species adjustment.'),
  hours_ahead: z
    .number()
    .int()
    .min(0)
    .max(24)
    .optional()
    .describe('Hourly bars to include, capped at 8. Default 0.'),
});

export const biteOutput = z.strictObject({
  score: z.number().int().min(0).max(100),
  label: z.enum(SCORE_LABELS),
  pressure: z.strictObject({
    direction: z.enum(PRESSURE_TRENDS),
    delta_hpa: z.number().int(),
    window_hours: z.number().int().positive(),
    source: z.enum(['history', 'forecast']),
  }),
  pressure_note: z.string().max(80),
  conditions_line: z.string().max(120),
  at: z.iso.datetime(),
  hourly: z
    .array(z.strictObject({ at: z.iso.datetime(), score: z.number().int().min(0).max(100) }))
    .max(8)
    .optional(),
  species_adjusted: z.boolean(),
  weather_stale: z.boolean(),
});

export const conditionsInput = z.strictObject({
  where: whereSchema,
});

export const conditionsOutput = z.strictObject({
  at: z.iso.datetime(),
  temp_f: z.number(),
  feels_like_f: z.number(),
  wind_mph: z.number(),
  wind_dir_cardinal: z.string().max(3),
  gust_mph: z.number().optional(),
  cloud_pct: z.number().min(0).max(100),
  pressure_inhg: z.number(),
  pressure_trend: z.enum(PRESSURE_TRENDS),
  moon: z.strictObject({
    phase_name: z.string().max(40),
    illumination: z.number().min(0).max(1),
  }),
  weather_stale: z.boolean(),
});

export const patternsInput = z.strictObject({
  where: whereSchema.optional().describe('Defaults to the demo spot with the most catches.'),
  species: z.string().max(40).optional(),
  min_matches: z
    .number()
    .int()
    .min(3)
    .max(20)
    .optional()
    .describe('Breakdowns are omitted below this count. Default 5.'),
});

export const patternsOutput = z.strictObject({
  matched_on: bucketSchema,
  sample_size: z.number().int().nonnegative(),
  top_species: z.array(
    z.strictObject({ species: z.string(), count: z.number().int().nonnegative() }),
  ),
  top_lures: z.array(
    z.strictObject({
      lure_category: z.enum(LURE_CATEGORIES),
      count: z.number().int().nonnegative(),
    }),
  ),
  size_median: sizeSchema.optional(),
  by_water_type: z.array(
    z.strictObject({ water_type: z.enum(WATER_TYPES), count: z.number().int().nonnegative() }),
  ),
  confidence: z.enum(CONFIDENCE),
});

export const TOOL_DEFS = [
  {
    name: 'search_catches',
    title: 'Search catches',
    description:
      'Search the demo fishing log by species, lure category, date, or condition bands. Returns species, date, size, lure category, condition bucket, spot alias, and water type. Notes, photos, and places are not returned.',
    inputSchema: searchInput,
    outputSchema: searchOutput,
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'bite_score',
    title: 'Bite score',
    description:
      'Headline bite score and pressure trend for a spot alias, from the shared scoring core and a recorded weather fixture. Place names are not resolved in demo mode and are never echoed.',
    inputSchema: biteInput,
    outputSchema: biteOutput,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: 'conditions',
    title: 'Conditions',
    description:
      'Recorded conditions for a spot alias. Wind direction is cardinal only. The result has no location field.',
    inputSchema: conditionsInput,
    outputSchema: conditionsOutput,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: 'similar_weather_patterns',
    title: 'Similar weather patterns',
    description:
      'Aggregate demo catches whose condition bucket matches the recorded weather at a spot alias. When the sample is smaller than min_matches, breakdowns are empty and confidence is low.',
    inputSchema: patternsInput,
    outputSchema: patternsOutput,
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
] as const;

export function canonicalToolDefinitions(): unknown[] {
  return TOOL_DEFS.map((tool) => ({
    name: tool.name,
    title: tool.title,
    description: tool.description,
    annotations: tool.annotations,
    inputSchema: stripSchema(z.toJSONSchema(tool.inputSchema)),
    outputSchema: stripSchema(z.toJSONSchema(tool.outputSchema)),
  }));
}

function stripSchema(schema: Record<string, unknown>): unknown {
  const { $schema: _schema, ...rest } = schema;
  return rest;
}
