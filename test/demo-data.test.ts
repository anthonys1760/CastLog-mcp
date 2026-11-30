import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { generateDemoDataset } from '../src/demo/generate.js';
import { findLeak } from '../src/leak/denylist.js';

test('the committed demo dataset matches the seeded generator', () => {
  const committed = JSON.parse(
    readFileSync(new URL('../src/demo/fixtures/demo-dataset.json', import.meta.url), 'utf8'),
  );
  const generated = generateDemoDataset();
  assert.equal(generated.catches.length, 400);
  assert.equal(generated.spots.length, 6);
  assert.deepEqual(committed, generated);
  assert.equal(findLeak(JSON.stringify(generated.catches)), null);
});
