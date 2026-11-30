# Redaction results

Recorded run, not a forecast. Local command: `npx tsx --test test/leak.test.ts test/redaction.test.ts` on 2026-11-30. Both files passed (8 tests). The same tests run again inside `npm test` (19 tests, all passed) and in CI.

| Check                                                                                       | Result                                                                                                                          |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Live output of `search_catches`, `bite_score`, `conditions`, and `similar_weather_patterns` | No leak finding                                                                                                                 |
| Each denylist phrase (30 names)                                                             | `findLeak` reports `denylist`. A `place` input does not echo the phrase. A species input returns zero rows and does not echo it |
| Decimal pair, DMS, labeled latitude, 4+ decimal places, street address, banned key          | Each kind is detected. `assertClean` throws `redaction_guard`                                                                   |
| Poisoned row with a coordinate, a denylisted name, and free-text lure                       | Dropped or projected to the allowlist. Encoded output has no coordinate and no denylisted name                                  |
| 40 random filter combinations                                                               | Output stays on the allowlist. Every `spot_alias` matches `spot-` plus four hex digits                                          |
| Cursor signed for one subject, presented as another                                         | Rejected. Summary is `Invalid cursor.`                                                                                          |
| `spot-7f3a` bite score                                                                      | 67 / Good bite / Falling -3 / 6h, and the payload is clean                                                                      |
| Pattern sample below `min_matches`                                                          | Breakdown arrays empty, confidence `low`                                                                                        |
| Committed demo JSON                                                                         | Deep-equals the seeded generator. `findLeak` on the catch list is null                                                          |

The guard fails closed. A hit becomes JSON-RPC `-32000` with the message `redaction_guard` and does not include the matched text.
