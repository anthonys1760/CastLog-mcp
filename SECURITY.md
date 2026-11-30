# Security

CastLog MCP 0.1.0 is a demo-only, read-only server. It does not connect to CastLog production and it does not accept credentials.

## Reporting

Report a vulnerability through [GitHub private vulnerability reporting](https://github.com/anthonys1760/CastLog-mcp/security/advisories/new) on this repository. Please do not open a public issue for an unfixed leak.

We will acknowledge a report within a few days and aim to disclose within 90 days of a confirmed issue, or sooner if a fix is ready. This repository is private. A disclosure timeline assumes Anthony has agreed to make the relevant fix public.

## Supported versions

| Version                        | Status                                         |
| ------------------------------ | ---------------------------------------------- |
| 0.1.0 (unreleased, not tagged) | Demo mode only. The version under development. |

There are no older supported versions.

## What demo mode protects

- Four tools, all annotated read-only. No write tool is registered.
- Output is allowlisted and then scanned. A leak fails the call with JSON-RPC `-32000` and the message `redaction_guard`.
- `place` input is not echoed and is not geocoded.
- Pagination cursors are HMAC-bound to the demo subject. A cursor from another subject is rejected.
- The HTTP handler checks `Host` and `Origin`, caps the body at 64 KB, and rate-limits by IP. Upstash is optional. No secret is committed for it.
- Starting the CLI without `--demo` exits. There is no auth code path to configure.

## What is not in this version

Account mode, OAuth, Supabase, service-role keys, and a deployed demo host are Planned or not set up. Do not send real catch logs, coordinates, or tokens to this server. The demo dataset is synthetic.

See [THREAT_MODEL.md](THREAT_MODEL.md) for the design's STRIDE list and which rows this build actually implements.
