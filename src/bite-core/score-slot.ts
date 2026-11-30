import type { HourlyForecastSlot, WeatherSnapshot } from './conditions.js';
import { clampScore, scoreConditions, scoreConditionsRaw } from './bite-now.js';
import { SPECIES_PROFILES, type SpeciesKey } from './species-profiles.js';

function tempMatch(tempF: number, sweet: [number, number]): number {
  const [lo, hi] = sweet;
  if (tempF >= lo && tempF <= hi) return 100;
  const dist = tempF < lo ? lo - tempF : tempF - hi;
  return Math.max(30, 100 - dist * 4);
}

function lightMatch(cloudPct: number, pref: 'low' | 'mid' | 'high'): number {
  if (pref === 'low') return cloudPct >= 60 ? 100 : 100 - (60 - cloudPct) * 0.8;
  if (pref === 'high') return cloudPct <= 40 ? 100 : 100 - (cloudPct - 40) * 0.8;
  return 100 - Math.abs(50 - cloudPct) * 0.8;
}

export function scoreSlot(slot: HourlyForecastSlot, speciesKey?: SpeciesKey): number {
  if (!speciesKey) return scoreConditions(slot);
  const base = scoreConditionsRaw(slot);
  const profile = SPECIES_PROFILES[speciesKey];
  const temp = tempMatch(slot.tempF, profile.tempSweetF);
  const light = lightMatch(slot.cloudPct, profile.lightPref);
  return clampScore(0.5 * base + 0.3 * temp + 0.2 * light);
}

export function scoreCurrent(weather: WeatherSnapshot, speciesKey?: SpeciesKey): number {
  const slotLike: HourlyForecastSlot = {
    at: weather.at ?? new Date().toISOString(),
    tempF: weather.tempF,
    feelsLikeF: weather.feelsLikeF,
    conditions: weather.conditions,
    description: weather.description,
    windMph: weather.windMph,
    gustMph: weather.gustMph,
    windDir: weather.windDir,
    cloudPct: weather.cloudPct,
    pressureHpa: weather.pressureHpa,
    pressureInHg: weather.pressureInHg,
  };
  return scoreSlot(slotLike, speciesKey);
}
