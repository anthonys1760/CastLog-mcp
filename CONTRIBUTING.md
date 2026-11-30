# Contributing

Open a pull request into `main` for review. Do not merge, tag, publish, deploy, or change repository visibility from a pull request. Those steps are listed in the README and stay manual.

## Local checks

Node.js 22.

```bash
npm ci
npm test
npm run typecheck
npm run lint
npm run format:check
npm run check:tools
npm run check:secrets
npm run build
node dist/cli.js --demo
```

`npm run record:demo` prints a transcript from the built server. Update `docs/demo-transcript.md` and `site/` when that output changes, and say that the page shows a recorded run.

If you change a tool schema, run `npx tsx scripts/check-tools-lock.ts --write`, bump the version, and add a CHANGELOG entry. A tool-definition change is at least a minor bump. Removing a field is major.

## Data rules

- Demo catches stay synthetic and seeded. Water is an alias (`spot-` plus four hex digits). No coordinates, no real water names, no personal data, no tokens, no email addresses.
- The water-name denylist belongs in the leak guard and its tests. Do not copy those names into the landing page, the demo dataset, or example tool output.
- Do not add a Supabase client, an OAuth path, or a production CastLog credential. Account mode is Planned.

## Publishing

`npm publish` is `.github/workflows/publish.yml`, triggered by a published GitHub Release or by `workflow_dispatch`. It requests `id-token: write` and runs `npm publish --provenance --access public`.

- With the `NPM_TOKEN` repository secret, the job authenticates as `NODE_AUTH_TOKEN`.
- Without that secret, the job deletes the empty auth-token line `setup-node` writes and npm 11 uses trusted publishing (OIDC). Configure the trusted publisher on npmjs.com for `anthonys1760/CastLog-mcp`, workflow `publish`. The token can be removed once that succeeds.

Do not publish from a workstation. The Pages workflow deploys `site/` on a push to `main` only after the repository's Pages source is GitHub Actions.

## Secrets

`.env` is gitignored. `.env.example` lists optional variable names and contains no values. None are required. CI greps the tree for service-role and similar names and runs gitleaks.
