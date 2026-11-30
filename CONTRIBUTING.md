# Contributing

This repository is private. Open a pull request into `main` for review. Do not merge, publish, tag, deploy, or change repository visibility unless Anthony has said yes in the thread.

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

## Secrets

`.env` is gitignored. `.env.example` lists optional Upstash variable names and contains no values. CI greps the tree for service-role and similar names and runs gitleaks.
