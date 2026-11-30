import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateDemoDataset } from '../src/demo/generate.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'src', 'demo', 'fixtures');
mkdirSync(dir, { recursive: true });
const dataset = generateDemoDataset();
writeFileSync(join(dir, 'demo-dataset.json'), `${JSON.stringify(dataset, null, 2)}\n`);
process.stdout.write(`wrote ${dataset.catches.length} catches and ${dataset.spots.length} spots\n`);
