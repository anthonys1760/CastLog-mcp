import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalToolDefinitions } from '../src/tools/schemas.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lockPath = join(root, 'tools.lock.json');

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) =>
      a < b ? -1 : a > b ? 1 : 0,
    );
    return Object.fromEntries(entries.map(([key, child]) => [key, sortValue(child)]));
  }
  return value;
}

function hash(value: unknown): string {
  const text = JSON.stringify(sortValue(value));
  return createHash('sha256').update(text).digest('hex');
}

const defs = canonicalToolDefinitions() as { name: string }[];
const tools = defs.map((def) => ({ name: def.name, sha256: hash(def) }));
const next = {
  algorithm: 'sha256',
  canonical: 'sorted-keys-json',
  spec: '2026-07-28',
  note: 'A tool-definition change is at least a minor version bump and needs a CHANGELOG entry.',
  tools,
};

if (process.argv.includes('--write')) {
  writeFileSync(lockPath, `${JSON.stringify(next, null, 2)}\n`);
  process.stdout.write(`wrote ${lockPath}\n`);
} else {
  const current = JSON.parse(readFileSync(lockPath, 'utf8')) as typeof next;
  if (JSON.stringify(current) !== JSON.stringify(next)) {
    process.stderr.write(
      'tools.lock.json does not match the tool definitions. Run npm run check:tools -- --write and update CHANGELOG.md.\n',
    );
    process.exit(1);
  }
  process.stdout.write(`tools.lock.json matches ${tools.length} tools\n`);
}
