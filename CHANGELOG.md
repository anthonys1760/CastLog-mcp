# Changelog

All notable changes to this project are recorded here. The format follows Keep a Changelog. This file is not a GitHub Release, and nothing here is tagged.

## [Unreleased]

## [0.1.0] - 2026-11-30

### Added

- `src/bite-core`: the app's bite scorer, species profiles, slot score, score labels, pressure trend, and habitat classification. No image assets.
- Four read-only MCP tools: `search_catches`, `bite_score`, `conditions`, `similar_weather_patterns`.
- `castlog-mcp --demo` on stdio (spec 2026-07-28). Without `--demo`, the process reports that account mode is Planned and exits nonzero.
- Seeded synthetic demo data and recorded weather fixtures. `spot-7f3a` returns 67 / Good bite / Falling -3 / 6h.
- Fail-closed leak guard and a redaction test suite.
- Stateless demo HTTP handler for Vercel Hobby (Node.js 22). In-memory rate limit unless Upstash is configured. `GET /` and `GET /health` return a short status JSON. Default hosts are localhost and `*.vercel.app`.
- `tools.lock.json` and CI (typecheck, lint, format, tests, leak suite, lock check, build, secret scan, npm audit, gitleaks).
- npm publish workflow on a published GitHub Release (`npm publish --provenance --access public`), with either `NPM_TOKEN` or trusted publishing.
- GitHub Pages workflow for `site/`, using `upload-pages-artifact` and `deploy-pages`.
- Docs and the static landing page in `site/`.

### Not in this version

Account mode, OAuth, Supabase, database migrations, and token hooks.
