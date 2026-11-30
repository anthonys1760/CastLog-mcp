import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const skip = new Set(['node_modules', 'dist', '.git', 'coverage', 'site/fonts']);
const patterns = [
  { name: 'service role', re: new RegExp('service' + '_role') },
  { name: 'supabase secret', re: new RegExp('SUPABASE_' + '(SECRET|SERVICE_ROLE)') },
  { name: 'private key', re: /-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----/ },
  { name: 'aws access key', re: /AKIA[0-9A-Z]{16}/ },
  { name: 'stripe live', re: new RegExp('sk_live_' + '[0-9A-Za-z]{8,}') },
  { name: 'slack token', re: /xox[baprs]-[0-9A-Za-z-]{10,}/ },
  { name: 'github token', re: new RegExp('gh' + '[ps]_' + '[A-Za-z0-9]{20,}') },
];

function walk(dir, hits) {
  for (const name of readdirSync(dir)) {
    if (skip.has(name)) continue;
    const path = join(dir, name);
    const rel = relative(root, path);
    if (rel.startsWith('site/fonts')) continue;
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path, hits);
    else if (stat.size < 2_000_000 && !name.endsWith('.woff2') && !name.endsWith('.png')) {
      const text = readFileSync(path, 'utf8');
      for (const pattern of patterns) {
        if (pattern.re.test(text)) hits.push(`${rel}: ${pattern.name}`);
      }
    }
  }
}

const hits = [];
walk(root, hits);
if (hits.length) {
  process.stderr.write(hits.join('\n') + '\n');
  process.exit(1);
}
process.stdout.write('secret scan clean\n');
