# Demo transcript

Recorded from `node dist/cli.js --demo` with an MCP client pinned to protocol `2026-07-28`. The clock inside the server is the golden fixture instant `2026-11-29T21:34:00.000Z`. `next_cursor` was returned by `search_catches` and is omitted here; it is an HMAC for the demo subject, not a credential to reuse.

## bite_score

Request: `{ "where": { "spot_alias": "spot-7f3a" } }`

```json
{
  "score": 67,
  "label": "Good bite",
  "pressure": {
    "direction": "falling",
    "delta_hpa": -3,
    "window_hours": 6,
    "source": "forecast"
  },
  "pressure_note": "Falling -3 / 6h",
  "conditions_line": "Falling pressure · calm wind",
  "at": "2026-11-29T21:34:00.000Z",
  "species_adjusted": false,
  "weather_stale": false
}
```

Text summary: `67 / Good bite / Falling -3 / 6h`.

## conditions

Request: `{ "where": { "spot_alias": "spot-7f3a" } }`

```json
{
  "at": "2026-11-29T21:34:00.000Z",
  "temp_f": 68,
  "feels_like_f": 66,
  "wind_mph": 2,
  "wind_dir_cardinal": "SE",
  "gust_mph": 4,
  "cloud_pct": 80,
  "pressure_inhg": 29.77,
  "pressure_trend": "falling",
  "moon": { "phase_name": "Waning gibbous", "illumination": 0.72 },
  "weather_stale": false
}
```

Wind is 2 mph, which the scorer bands as calm.

## search_catches

Request: species `largemouth bass`, lure `soft_plastic`, `pressure_trend` `falling`, `limit` 3.

`total_estimate` was 4. The first row:

```json
{
  "species": "Largemouth bass",
  "caught_local_date": "2026-11-10",
  "size": { "length_in": 12.5, "weight_lb": 2.6 },
  "lure_category": "soft_plastic",
  "conditions_bucket": {
    "pressure_trend": "falling",
    "wind_band": "calm",
    "cloud_band": "overcast",
    "temp_f_band": "65-75",
    "moon_phase": "Waning gibbous"
  },
  "spot_alias": "spot-7f3a",
  "water_type": "reservoir"
}
```

## similar_weather_patterns

Request: `spot-7f3a`, species `largemouth bass`.

```json
{
  "matched_on": {
    "pressure_trend": "falling",
    "wind_band": "calm",
    "cloud_band": "overcast",
    "temp_f_band": "65-75",
    "moon_phase": "Waning gibbous"
  },
  "sample_size": 14,
  "top_species": [{ "species": "Largemouth bass", "count": 14 }],
  "top_lures": [
    { "lure_category": "crankbait", "count": 6 },
    { "lure_category": "jig", "count": 6 },
    { "lure_category": "soft_plastic", "count": 1 },
    { "lure_category": "spoon", "count": 1 }
  ],
  "by_water_type": [{ "water_type": "reservoir", "count": 14 }],
  "confidence": "medium",
  "size_median": { "length_in": 13.6, "weight_lb": 2.9 }
}
```
