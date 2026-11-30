/**
 * Minimal weather types reconstructed from how castlogappbuild lib/fish-score.ts
 * and lib/bite-now.ts use them. The app's lib/conditions.ts is not vendored.
 */

export type WeatherSnapshot = {
  at?: string;
  tempF: number;
  feelsLikeF: number;
  conditions: string;
  description: string;
  windMph: number;
  gustMph?: number;
  windDir: number;
  cloudPct: number;
  pressureHpa: number;
  pressureInHg: number;
};

export type HourlyForecastSlot = {
  at: string;
  tempF: number;
  feelsLikeF: number;
  conditions: string;
  description: string;
  windMph: number;
  gustMph?: number;
  windDir: number;
  cloudPct: number;
  pressureHpa: number;
  pressureInHg: number;
};
