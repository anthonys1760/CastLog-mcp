# Architecture

Demo mode is what this repository builds. Account mode is drawn so the later work has a place to land. It is labeled **Planned** everywhere it appears.

Spec target: MCP **2026-07-28**. SDK: `@modelcontextprotocol/server` **2.4.0**. The stdio entry is `node dist/cli.js --demo`, which `serveStdio` marks as the modern protocol era. The HTTP handler uses `createMcpHandler`, also on 2026-07-28. The package is private.

## Demo mode (v1)

An MCP client reaches four read-only tools over stdio or the stateless demo endpoint. The tools call bite-core, then the leak guard, then return synthetic catches and recorded weather. Drawbridge is an optional later gateway in front of the server. It is not wired up.

```mermaid
flowchart LR
  client["MCP client"]
  draw["Drawbridge, optional later layer"]
  stdio["stdio: castlog-mcp --demo"]
  http["stateless demo endpoint"]
  tools["search_catches, bite_score, conditions, similar_weather_patterns"]
  core["bite-core"]
  guard["leak guard"]
  data["synthetic catches and recorded weather"]
  client --> stdio --> tools
  client --> http --> tools
  draw -. "later, in front of the server" .-> stdio
  draw -. "later, in front of the server" .-> http
  tools --> core --> guard --> data
```

What is actually in the process:

- **bite-core** (`src/bite-core`) is dependency-free. `bite-now.ts` is the app's scorer. `scoreSlot` and the species profiles are the pure half of `fish-score.ts`, without image maps. Labels match `heroScoreLabel`. Habitat classification is ported and tested. Tool `water_type` is a separate enum: `lake`, `river`, `pond`, `reservoir`, or `unknown`.
- **Demo data** is generated with a fixed seed and committed as JSON. Spots are aliases. The clock is frozen at the golden fixture instant so `spot-7f3a` scores 67 / Good bite / Falling with delta -3 over 6 hours. `weather_stale` is false. There is no geocoder and no weather API.
- **Leak guard** scans tool output for coordinate-like numbers, coordinate keys, street addresses, and a denylist of real water names. A hit throws before the response is returned.
- **HTTP** (`api/mcp.ts`) checks `Host` and `Origin`, rejects bodies over 64 KB, and rate-limits per IP (20/min). Upstash is used when both REST env vars are set. Otherwise the limiter is in memory. Default hosts are localhost and `*.vercel.app`. MCP is `/api/mcp`. `GET /` and `GET /health` return a short status JSON. CI does not deploy it. The hosted URL is the single line in the README.

## Account mode (Planned)

Not built. There is no OAuth, Supabase client, database migration, or token hook in this repository. The diagram is the design, kept so the boundary stays obvious.

```mermaid
flowchart LR
  client["MCP client"]
  auth["Supabase Auth OAuth 2.1"]
  edge["Supabase Edge Function"]
  rpc["allowlisted mcp_* RPCs"]
  db[("Postgres, RLS, restrictive policies")]
  client -. "PLANNED" .-> auth
  client -. "PLANNED bearer token" .-> edge
  edge -. "PLANNED, user JWT, RPC only" .-> rpc
  rpc -. "PLANNED" .-> db
```

Planned properties, from the design and not implemented here:

- The server would call `mcp_*` functions only, never select from tables, and would never hold a service-role key.
- A restrictive policy would stop an OAuth token from reading base tables through PostgREST.
- Audience checks, audit rows, and per-user quotas belong to that mode.
- OpenWeather would be called with a server key, never with the user's token. Demo mode does not call it at all.

## Why the database is the later boundary

Redaction inside the MCP process only covers responses that process produces. In account mode the same user token could be sent to PostgREST directly. The design therefore keeps location columns out of the RPC result and adds restrictive policies. Until that mode exists, demo mode keeps location data out of the dataset itself and still runs the output guard.
