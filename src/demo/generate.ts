import {
  cloudBandLabel,
  hpaToInHg,
  tempBand,
  windBand,
  type CloudBand,
  type TempBand,
  type WindBand,
} from '../bite-core/bands.js';
import { moonFor } from './moon.js';
import {
  FIXTURE_NOW,
  LURE_CATEGORIES,
  type LureCategory,
  type PressureTrendName,
  type WaterType,
} from './vocab.js';

export type ConditionsBucket = {
  pressure_trend: PressureTrendName;
  wind_band: WindBand;
  cloud_band: CloudBand;
  temp_f_band: TempBand;
  moon_phase: string;
};

export type DemoCatch = {
  species: string;
  caught_local_date: string;
  length_in?: number;
  weight_lb?: number;
  lure_category: LureCategory;
  conditions_bucket: ConditionsBucket;
  spot_alias: string;
  water_type: WaterType;
};

export type DemoReading = {
  at: string;
  tempF: number;
  feelsLikeF: number;
  conditions: string;
  description: string;
  windMph: number;
  gustMph: number;
  windDir: number;
  cloudPct: number;
  pressureHpa: number;
  pressureInHg: number;
};

export type DemoSpot = {
  spot_alias: string;
  water_alias: string;
  water_type: WaterType;
  region: string;
  at: string;
  current: DemoReading;
  readings: DemoReading[];
};

export type DemoDataset = {
  seed: number;
  frozen_at: string;
  catches: DemoCatch[];
  spots: DemoSpot[];
};

const SEED = 0xc45710c6;

const SPECIES = [
  'Largemouth bass',
  'Smallmouth bass',
  'Walleye',
  'Northern pike',
  'Bluegill',
  'Yellow perch',
  'Channel catfish',
  'Rainbow trout',
  'Black crappie',
  'Common carp',
] as const;

const WATERS: {
  spot_alias: string;
  water_alias: string;
  water_type: WaterType;
  region: string;
  count: number;
}[] = [
  {
    spot_alias: 'spot-7f3a',
    water_alias: 'Reservoir 3',
    water_type: 'reservoir',
    region: 'North region',
    count: 140,
  },
  {
    spot_alias: 'spot-a11a',
    water_alias: 'Lake A',
    water_type: 'lake',
    region: 'North region',
    count: 52,
  },
  {
    spot_alias: 'spot-b22b',
    water_alias: 'Lake B',
    water_type: 'lake',
    region: 'Central region',
    count: 52,
  },
  {
    spot_alias: 'spot-c33c',
    water_alias: 'River 1',
    water_type: 'river',
    region: 'Central region',
    count: 52,
  },
  {
    spot_alias: 'spot-d44d',
    water_alias: 'Pond 2',
    water_type: 'pond',
    region: 'South region',
    count: 52,
  },
  {
    spot_alias: 'spot-e55e',
    water_alias: 'Reservoir 4',
    water_type: 'reservoir',
    region: 'South region',
    count: 52,
  },
];

const HOUR = 3600_000;
const GOLDEN_MATCHES = 36;

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, items: readonly T[]): T {
  const index = Math.floor(rng() * items.length);
  return items[index] ?? items[0]!;
}

function int(rng: () => number, lo: number, hi: number): number {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

function oneDecimal(rng: () => number, lo: number, hi: number): number {
  return Math.round((lo + rng() * (hi - lo)) * 10) / 10;
}

function isoDate(dayIndex: number): string {
  const start = Date.parse('2024-06-01T00:00:00.000Z');
  return new Date(start + dayIndex * 86_400_000).toISOString().slice(0, 10);
}

function atOffset(hours: number): string {
  return new Date(Date.parse(FIXTURE_NOW) + hours * HOUR).toISOString();
}

export function reading(partial: {
  at: string;
  tempF: number;
  windMph: number;
  windDir: number;
  cloudPct: number;
  pressureHpa: number;
  gustMph?: number;
  feelsLikeF?: number;
}): DemoReading {
  const cloud = partial.cloudPct;
  return {
    at: partial.at,
    tempF: partial.tempF,
    feelsLikeF: partial.feelsLikeF ?? partial.tempF - 2,
    conditions: cloud >= 70 ? 'Clouds' : cloud >= 25 ? 'Partly cloudy' : 'Clear',
    description: cloud >= 70 ? 'overcast' : cloud >= 25 ? 'partly cloudy' : 'clear',
    windMph: partial.windMph,
    gustMph: partial.gustMph ?? partial.windMph + 2,
    windDir: partial.windDir,
    cloudPct: cloud,
    pressureHpa: partial.pressureHpa,
    pressureInHg: hpaToInHg(partial.pressureHpa),
  };
}

/** PR #151 golden observation: 1008 hPa, 2 mph, 80% cloud. Later slots drop, then rise at 24h. */
export function goldenSpot(): DemoSpot {
  const current = reading({
    at: FIXTURE_NOW,
    tempF: 68,
    feelsLikeF: 66,
    windMph: 2,
    gustMph: 4,
    windDir: 135,
    cloudPct: 80,
    pressureHpa: 1008,
  });
  const hourlyPressure = [1007, 1007, 1006, 1006, 1006, 1005, 1005, 1005];
  const readings = hourlyPressure.map((pressureHpa, index) =>
    reading({
      at: atOffset(index + 1),
      tempF: 68 - Math.floor(index / 3),
      windMph: index < 4 ? 2 : 4,
      windDir: 135,
      cloudPct: 80,
      pressureHpa,
    }),
  );
  readings.push(
    reading({
      at: atOffset(24),
      tempF: 64,
      windMph: 6,
      windDir: 180,
      cloudPct: 40,
      pressureHpa: 1014,
    }),
  );
  return {
    spot_alias: 'spot-7f3a',
    water_alias: 'Reservoir 3',
    water_type: 'reservoir',
    region: 'North region',
    at: FIXTURE_NOW,
    current,
    readings,
  };
}

function variedSpot(rng: () => number, water: (typeof WATERS)[number]): DemoSpot {
  const tempF = int(rng, 42, 78);
  const windMph = int(rng, 0, 20);
  const cloudPct = int(rng, 0, 100);
  const pressureHpa = int(rng, 996, 1028);
  const windDir = int(rng, 0, 7) * 45;
  const current = reading({
    at: FIXTURE_NOW,
    tempF,
    windMph,
    windDir,
    cloudPct,
    pressureHpa,
  });
  const drop = int(rng, 0, 4);
  const readings = Array.from({ length: 8 }, (_, index) =>
    reading({
      at: atOffset(index + 1),
      tempF: tempF - Math.min(index, 4),
      windMph,
      windDir,
      cloudPct,
      pressureHpa: pressureHpa - Math.round((drop * (index + 1)) / 6),
    }),
  );
  readings.push(
    reading({
      at: atOffset(24),
      tempF,
      windMph,
      windDir,
      cloudPct,
      pressureHpa: pressureHpa + int(rng, 2, 8),
    }),
  );
  return {
    spot_alias: water.spot_alias,
    water_alias: water.water_alias,
    water_type: water.water_type,
    region: water.region,
    at: FIXTURE_NOW,
    current,
    readings,
  };
}

export function bucketFor(
  current: DemoReading,
  trend: PressureTrendName,
  at: string,
): ConditionsBucket {
  return {
    pressure_trend: trend,
    wind_band: windBand(current.windMph),
    cloud_band: cloudBandLabel(current.cloudPct),
    temp_f_band: tempBand(current.tempF),
    moon_phase: moonFor(new Date(at)).phase_name,
  };
}

export function goldenBucket(): ConditionsBucket {
  const spot = goldenSpot();
  return bucketFor(spot.current, 'falling', FIXTURE_NOW);
}

function trendFor(current: number, later: number): PressureTrendName {
  const delta = Math.round(later - current);
  if (delta >= 1) return 'rising';
  if (delta <= -1) return 'falling';
  return 'steady';
}

export function generateDemoDataset(): DemoDataset {
  const rng = mulberry32(SEED);
  const golden = goldenSpot();
  const spots = WATERS.map((water) =>
    water.spot_alias === 'spot-7f3a' ? golden : variedSpot(rng, water),
  );
  const byAlias = new Map(spots.map((spot) => [spot.spot_alias, spot]));
  const moonName = moonFor(new Date(FIXTURE_NOW)).phase_name;
  const goldenConditions = goldenBucket();
  const catches: DemoCatch[] = [];

  for (const water of WATERS) {
    const spot = byAlias.get(water.spot_alias)!;
    const later = spot.readings.find((item) => item.at === atOffset(6)) ?? spot.readings[5]!;
    const trend = trendFor(spot.current.pressureHpa, later.pressureHpa);
    for (let i = 0; i < water.count; i += 1) {
      const forced = water.spot_alias === 'spot-7f3a' && i < GOLDEN_MATCHES;
      const species = forced
        ? pick(rng, ['Largemouth bass', 'Smallmouth bass', 'Walleye', 'Bluegill'] as const)
        : pick(rng, SPECIES);
      const lure = forced
        ? pick(rng, ['jig', 'soft_plastic', 'crankbait'] as const)
        : pick(rng, LURE_CATEGORIES);
      const length = oneDecimal(rng, 8, 28);
      const includeWeight = rng() > 0.15;
      const day = int(rng, 0, 900);
      const bucket = forced
        ? goldenConditions
        : {
            pressure_trend: trend,
            wind_band: windBand(spot.current.windMph),
            cloud_band: cloudBandLabel(spot.current.cloudPct),
            temp_f_band: tempBand(spot.current.tempF),
            moon_phase:
              i % 5 === 0
                ? moonName
                : pick(rng, ['New', 'Full', 'Waxing crescent', 'Waning gibbous'] as const),
          };
      const row: DemoCatch = {
        species,
        caught_local_date: isoDate(day),
        length_in: length,
        lure_category: lure,
        conditions_bucket: bucket,
        spot_alias: water.spot_alias,
        water_type: water.water_type,
      };
      if (includeWeight) row.weight_lb = oneDecimal(rng, 0.4, 8);
      catches.push(row);
    }
  }

  catches.sort((a, b) => {
    if (a.caught_local_date !== b.caught_local_date)
      return a.caught_local_date < b.caught_local_date ? 1 : -1;
    if (a.spot_alias !== b.spot_alias) return a.spot_alias < b.spot_alias ? -1 : 1;
    if (a.species !== b.species) return a.species < b.species ? -1 : 1;
    return a.lure_category < b.lure_category ? -1 : 1;
  });

  return { seed: SEED, frozen_at: FIXTURE_NOW, catches, spots };
}
