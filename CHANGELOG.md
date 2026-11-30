# Changelog

All notable changes to this project are recorded here. The format follows Keep a Changelog. This file is not a GitHub Release, and nothing here is tagged.

## [Unreleased]

Demo-only 0.1.0, not tagged and not published.

## [0.1.0] - unreleased

### Added

- `src/bite-core`: the app's bite scorer, species profiles, slot score, score labels, pressure trend, and habitat classification. No image assets.
- Four read-only MCP tools: `search_catches`, `bite_score`, `conditions`, `similar_weather_patterns`.
- `castlog-mcp --demo` on stdio (spec 2026-07-28). Without `--demo`, the process reports that account mode is Planned and exits nonzero.
- Seeded synthetic demo data and recorded weather fixtures. `spot-7f3a` returns 67 / Good bite / Falling -3 / 6h.
- Fail-closed leak guard and a redaction test suite.
- Stateless demo HTTP handler with Host and Origin checks and per-IP rate limiting. Not deployed.
- `tools.lock.json`, CI (typecheck, lint, format, tests, leak suite, lock check, build, secret scan, npm audit, gitleaks), and a `workflow_dispatch` Pages workflow that does not publish.
- Docs and a static landing page in `site/`.

### Not in this version

Account mode, OAuth, Supabase, database migrations, token hooks, npm publish, GitHub Pages, and a hosted demo URL.
