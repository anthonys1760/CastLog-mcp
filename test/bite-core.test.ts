import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  currentBite,
  habitatForCatch,
  heroScoreLabel,
  pressureTrendFromReadings,
  pressureTrendNote,
  scoreConditions,
  scoreLabel,
  type CurrentBiteInput,
} from '../src/bite-core/index.js';

const NOW = new Date('2026-11-29T21:34:00.000Z');
const HOUR = 3600_000;

const weather = {
  pressureHpa: 1008,
  pressureInHg: Math.round(1008 * 0.02953 * 100) / 100,
  windMph: 2,
  windDir: 135,
  cloudPct: 80,
};

function slots() {
  return [
    { at: new Date(NOW.getTime() + 3 * HOUR).toISOString(), pressureHpa: 1006 },
    { at: new Date(NOW.getTime() + 6 * HOUR).toISOString(), pressureHpa: 1005 },
    { at: new Date(NOW.getTime() + 24 * HOUR).toISOString(), pressureHpa: 1014 },
  ];
}

function input(): CurrentBiteInput {
  return { now: NOW, weather, slots: slots() };
}

test('headline score is 67 / Good bite and matches heroScoreLabel for 0-100', () => {
  const bite = currentBite(input());
  assert.equal(weather.pressureInHg, 29.77);
  assert.equal(scoreConditions(weather), 67);
  assert.equal(bite.score, 67);
  assert.equal(bite.label, 'Good bite');
  assert.equal(bite.label, scoreLabel(bite.score));
  assert.equal(scoreLabel(bite.score), heroScoreLabel(bite.score));
  for (let score = 0; score <= 100; score += 1) {
    assert.equal(scoreLabel(score), heroScoreLabel(score), `score ${score}`);
  }
});

test('a later 24h rise does not flip the 6h drop', () => {
  const fromForecast = pressureTrendFromReadings({
    now: NOW,
    currentHpa: 1008,
    readings: slots(),
  });
  assert.equal(fromForecast.source, 'forecast');
  assert.equal(fromForecast.direction, 'falling');
  assert.equal(fromForecast.deltaHpa, -3);
  assert.equal(pressureTrendNote(fromForecast), 'Falling -3 / 6h');

  const bite = currentBite(input());
  assert.equal(bite.pressure.direction, 'falling');
  assert.equal(bite.pressureNote, 'Falling -3 / 6h');
  assert.equal(bite.conditionsLine, 'Falling pressure · calm wind');
  assert.equal(bite.conditionsLine.includes('Rising'), false);
  assert.notEqual(bite.pressure.deltaHpa, 1014 - 1006);
});

test('history uses the earlier reading and a rise stays positive', () => {
  const earlier = new Date(NOW.getTime() - 6 * HOUR).toISOString();
  const fromHistory = pressureTrendFromReadings({
    now: NOW,
    currentHpa: 1005,
    readings: [
      { at: earlier, pressureHpa: 1008 },
      { at: new Date(NOW.getTime() + 6 * HOUR).toISOString(), pressureHpa: 1020 },
    ],
  });
  assert.equal(fromHistory.source, 'history');
  assert.equal(fromHistory.direction, 'falling');
  assert.equal(fromHistory.deltaHpa, -3);

  const rising = pressureTrendFromReadings({
    now: NOW,
    currentHpa: 1008,
    readings: [{ at: new Date(NOW.getTime() + 6 * HOUR).toISOString(), pressureHpa: 1012 }],
  });
  assert.equal(rising.direction, 'rising');
  assert.equal(rising.deltaHpa, 4);
  assert.equal(pressureTrendNote(rising), 'Rising +4 / 6h');
});

test('northern pike is Freshwater', () => {
  assert.equal(habitatForCatch({ species: 'northern pike' }), 'Freshwater');
  assert.equal(habitatForCatch({ species: 'Northern Pike' }), 'Freshwater');
});
