import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { DemoCatch, DemoDataset, DemoSpot } from './generate.js';

const here = dirname(fileURLToPath(import.meta.url));

function load(): DemoDataset {
  const raw = readFileSync(join(here, 'fixtures', 'demo-dataset.json'), 'utf8');
  return JSON.parse(raw) as DemoDataset;
}

let cached: DemoDataset | undefined;

export function demoDataset(): DemoDataset {
  cached ??= load();
  return cached;
}

export function demoCatches(): DemoCatch[] {
  return demoDataset().catches;
}

export function demoSpots(): DemoSpot[] {
  return demoDataset().spots;
}

export function spotByAlias(alias: string): DemoSpot | undefined {
  return demoSpots().find((spot) => spot.spot_alias === alias);
}
