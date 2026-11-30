# CastLog MCP

An MCP server for a fishing log that never gives away your spots.

Version 0.1.0 is **demo mode only**. It serves four read-only tools over synthetic catches and recorded weather fixtures. There is no account, no production database, and no outbound call. Account mode (OAuth, Supabase, your own journal) is **Planned** and is not in this build.

The scoring formula is the same code the CastLog app uses after PR #151 (`799442b`). It is intentionally open source. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

```mermaid
flowchart LR
  client["MCP client"]
  draw["Drawbridge, optional, later"]
  stdio["stdio"]
  http["stateless demo endpoint"]
  tools["4 read-only tools"]
  core["bite-core"]
  guard["leak guard"]
  data["synthetic data and recorded weather"]
  client --> stdio --> tools
  client --> http --> tools
  draw -. "in front, not in v1" .-> stdio
  tools --> core --> guard --> data
```

## Demo quickstart

Requires Node.js 22. The package is **not published to npm yet**. These configs run a local build.

```bash
npm ci
npm run build
node dist/cli.js --demo
```

Without `--demo` the process prints that account mode is Planned and exits nonzero.

### Cursor

`.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "castlog": {
      "command": "node",
      "args": ["/absolute/path/to/CastLog-mcp/dist/cli.js", "--demo"]
    }
  }
}
```

### Claude Code

```bash
claude mcp add castlog -- node /absolute/path/to/CastLog-mcp/dist/cli.js --demo
```

### After a future npm publish

```json
{
  "mcpServers": {
    "castlog": {
      "command": "npx",
      "args": ["-y", "castlog-mcp@0.1.0", "--demo"]
    }
  }
}
```

Pin the version. Do not point a client at a host: the demo HTTP handler is in the repo and is **not deployed**.

## Tools

All four are read-only (`readOnlyHint: true`, `destructiveHint: false`, `openWorldHint: false`). `bite_score` and `conditions` are also `idempotentHint: true`.

| Tool                       | What it returns                                                                 |
| -------------------------- | ------------------------------------------------------------------------------- |
| `search_catches`           | Species, date, size, lure category, conditions bucket, `spot_alias`, water type |
| `bite_score`               | Score 0–100, label, pressure trend, conditions line                             |
| `conditions`               | Temperature, cardinal wind, pressure, moon. No location field                   |
| `similar_weather_patterns` | Aggregates for the current weather bucket. Small samples suppress breakdowns    |

A recorded call against `spot-7f3a` returns **67 / Good bite / Falling -3 / 6h**. The transcript is in [docs/demo-transcript.md](docs/demo-transcript.md). The static page in `site/` uses that same output.

## Demo mode and Planned account mode

|           | Demo mode (this release)                                          | Account mode (Planned)                |
| --------- | ----------------------------------------------------------------- | ------------------------------------- |
| Data      | Seeded synthetic catches and fixture weather                      | The signed-in user's journal          |
| Transport | stdio via `--demo`. Stateless HTTP handler included, not deployed | OAuth 2.1 on a Supabase Edge Function |
| Auth      | None. Starting without `--demo` exits                             | Not built. No auth code paths         |

Water bodies are aliases such as `spot-7f3a`. Tool output does not include coordinates, real water names, notes, or photos. A leak guard fails closed with JSON-RPC error `-32000` and the message `redaction_guard`.

## Development

```bash
npm test
npm run typecheck
npm run lint
npm run check:tools
npm run check:secrets
```

`tools.lock.json` is the sha256 of the canonical tool definitions. Changing a tool schema is a version bump and a CHANGELOG entry.

## Status

Private repository. Nothing here is published, tagged, or deployed. Merge, making the repo public, npm publish, GitHub Pages, and deploying the demo endpoint each need Anthony's yes.
