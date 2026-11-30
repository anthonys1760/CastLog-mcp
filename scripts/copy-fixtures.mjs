import { cpSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dest = join(root, 'dist', 'demo', 'fixtures');
mkdirSync(dest, { recursive: true });
cpSync(join(root, 'src', 'demo', 'fixtures'), dest, { recursive: true });
