import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readCursor, signCursor } from '../src/demo/cursor.js';
import { goldenBucket } from '../src/demo/generate.js';
import { demoCatches } from '../src/demo/store.js';
import { biteScore, searchCatches, similarPatterns } from '../src/demo/service.js';
import { findLeak } from '../src/leak/denylist.js';
import { FIXTURE_NOW } from '../src/demo/vocab.js';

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

test('spot-7f3a reproduces the golden fixture', () => {
  const bite = biteScore({ where: { spot_alias: 'spot-7f3a' } });
  assert.equal(bite.ok, true);
  if (!bite.ok) return;
  assert.equal(bite.data.score, 67);
  assert.equal(bite.data.label, 'Good bite');
  assert.equal(bite.data.pressure.direction, 'falling');
  assert.equal(bite.data.pressure.delta_hpa, -3);
  assert.equal(bite.data.pressure.window_hours, 6);
  assert.equal(bite.summary, '67 / Good bite / Falling -3 / 6h');
  assert.equal(bite.data.at, FIXTURE_NOW);
  assert.equal(bite.data.species_adjusted, false);
  assert.equal(bite.data.weather_stale, false);
  assert.equal(findLeak(bite.data), null);
});

test('filters fuzz clean and stay inside the output allowlist', () => {
  const rng = mulberry32(0x51ed);
  const trends = ['rising', 'falling', 'steady'] as const;
  const winds = ['calm', 'light', 'breezy', 'strong'] as const;
  const clouds = ['clear', 'partly', 'overcast'] as const;
  const species = ['Walleye', 'Bluegill', 'not a fish', 'Northern pike'];
  for (let i = 0; i < 40; i += 1) {
    const result = searchCatches({
      species: species[Math.floor(rng() * species.length)],
      limit: 1 + Math.floor(rng() * 50),
      conditions: {
        pressure_trend: trends[Math.floor(rng() * trends.length)],
        wind_band: winds[Math.floor(rng() * winds.length)],
        cloud_band: clouds[Math.floor(rng() * clouds.length)],
      },
    });
    assert.equal(result.ok, true);
    if (!result.ok) continue;
    assert.equal(findLeak(result.data), null);
    assert.ok(result.data.catches.length <= 50);
    for (const row of result.data.catches) {
      assert.match(row.spot_alias, /^spot-[0-9a-f]{4}$/);
      assert.equal('lake_name' in row, false);
      assert.equal('latitude' in row, false);
    }
  }
});

test('a cursor for one subject is rejected for another', () => {
  const token = signCursor('angler-a', 20);
  assert.equal(readCursor(token, 'angler-a'), 20);
  assert.equal(readCursor(token, 'angler-b'), null);
  const forged = searchCatches({ cursor: token });
  assert.equal(forged.ok, false);
  if (!forged.ok) assert.equal(forged.summary, 'Invalid cursor.');
});

test('small samples suppress pattern breakdowns', () => {
  const bucket = goldenBucket();
  const matches = demoCatches().filter(
    (row) =>
      row.conditions_bucket.pressure_trend === bucket.pressure_trend &&
      row.conditions_bucket.wind_band === bucket.wind_band &&
      row.conditions_bucket.cloud_band === bucket.cloud_band &&
      row.conditions_bucket.temp_f_band === bucket.temp_f_band &&
      row.conditions_bucket.moon_phase === bucket.moon_phase,
  );
  assert.ok(matches.length >= 20);
  const tight = similarPatterns({ where: { spot_alias: 'spot-7f3a' }, min_matches: 20 });
  assert.equal(tight.ok, true);
  if (tight.ok && tight.data.sample_size < 20) {
    assert.deepEqual(tight.data.top_species, []);
    assert.equal(tight.data.confidence, 'low');
  }
  const open = similarPatterns({ where: { spot_alias: 'spot-7f3a' }, min_matches: 5 });
  assert.equal(open.ok, true);
  if (!open.ok) return;
  assert.ok(open.data.sample_size >= 5);
  assert.ok(open.data.top_species.length > 0);
  assert.equal(findLeak(open.data), null);
});
