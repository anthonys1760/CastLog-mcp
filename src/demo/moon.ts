const SYNODIC_MS = 29.530588853 * 24 * 3600 * 1000;
const NEW_MOON_EPOCH = Date.parse('2000-01-06T18:14:00.000Z');

export type Moon = { phase_name: string; illumination: number };

/** Deterministic moon phase. Illumination is rounded to two decimals. */
export function moonFor(at: Date): Moon {
  const elapsed = at.getTime() - NEW_MOON_EPOCH;
  const age = ((elapsed % SYNODIC_MS) + SYNODIC_MS) % SYNODIC_MS;
  const phase = age / SYNODIC_MS;
  const illumination = Math.round(((1 - Math.cos(2 * Math.PI * phase)) / 2) * 100) / 100;
  let phase_name = 'New';
  if (phase >= 0.03 && phase < 0.22) phase_name = 'Waxing crescent';
  else if (phase < 0.28) phase_name = 'First quarter';
  else if (phase < 0.47) phase_name = 'Waxing gibbous';
  else if (phase < 0.53) phase_name = 'Full';
  else if (phase < 0.72) phase_name = 'Waning gibbous';
  else if (phase < 0.78) phase_name = 'Last quarter';
  else if (phase < 0.97) phase_name = 'Waning crescent';
  return { phase_name, illumination };
}
