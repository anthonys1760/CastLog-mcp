import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { DemoCatch, DemoDataset, DemoSpot } from './generate.js';

const here = dirname(fileURLToPath(import.meta.url));

function load(): DemoDataset {
  const candidates = [
    join(here, 'fixtures', 'demo-dataset.json'),
    join(process.cwd(), 'src', 'demo', 'fixtures', 'demo-dataset.json'),
    join(process.cwd(), 'dist', 'demo', 'fixtures', 'demo-dataset.json'),
  ];
  for (const path of candidates) {
    try {
      return JSON.parse(readFileSync(path, 'utf8')) as DemoDataset;
    } catch {
      // The Vercel bundle keeps the fixture at the project-relative path.
    }
  }
  throw new Error('demo dataset missing');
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
