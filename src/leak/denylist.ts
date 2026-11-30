/**
 * Real water names the leak guard rejects. Demo data never uses these.
 * The list is the guard's vocabulary, not a dataset.
 */
export const WATER_DENYLIST = [
  'Hardy Dam',
  'Reeds Lake',
  'Muskegon',
  'Grand River',
  'Lake Michigan',
  'Rogue River',
  'Belmont',
  'Gun Lake',
  'Houghton Lake',
  'Torch Lake',
  'Lake Huron',
  'Lake Superior',
  'Lake Erie',
  'Lake St. Clair',
  'Detroit River',
  'St. Clair River',
  'Au Sable',
  'Manistee River',
  'Pere Marquette',
  'Kalamazoo River',
  'Thornapple River',
  'Muskegon River',
  'Saginaw Bay',
  'Burt Lake',
  'Mullett Lake',
  'Higgins Lake',
  'Gull Lake',
  'Mona Lake',
  'White Lake',
  'Pentwater Lake',
] as const;

const BANNED_KEYS = new Set([
  'latitude',
  'longitude',
  'lat',
  'lon',
  'lng',
  'long',
  'coordinates',
  'coordinate',
  'coords',
  'lake_name',
  'lake_id',
  'lake',
  'location',
  'raw_transcript',
  'image_path',
  'notes',
  'tags',
  'water_alias',
  'water_body',
  'region',
  'place',
  'user_id',
  'email',
]);

export type LeakKind =
  | 'key'
  | 'coordinate'
  | 'dms'
  | 'labeled'
  | 'precision'
  | 'address'
  | 'denylist';

const PAIR = /-?\d{1,3}\.\d{2,}\s*[,;]\s*-?\d{1,3}\.\d{2,}/;
const DMS = /\d{1,3}\s*[°º]\s*\d{1,2}(?:\s*[′'"]|\s*[0-9])/u;
const LABELED = /\b(?:latitude|longitude|lat|lon|lng)\b\s*[:=]/i;
const PRECISION = /(?<![\d.])-?\d{1,3}\.\d{4,}(?![\d])/;
const ADDRESS =
  /\b\d{1,6}\s+[A-Za-z0-9.'-]+\s+(?:street|st|avenue|ave|road|rd|boulevard|blvd|drive|dr|lane|ln|highway|hwy)\b/i;

const DENY_PATTERNS = WATER_DENYLIST.map((phrase) => {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  return new RegExp(`(?:^|[^A-Za-z])${escaped}(?:[^A-Za-z]|$)`, 'i');
});

function findBannedKey(value: unknown): boolean {
  if (Array.isArray(value)) return value.some((item) => findBannedKey(item));
  if (!value || typeof value !== 'object') return false;
  for (const [key, child] of Object.entries(value)) {
    if (BANNED_KEYS.has(key.toLowerCase())) return true;
    if (findBannedKey(child)) return true;
  }
  return false;
}

export function findLeakInText(text: string): LeakKind | null {
  if (PAIR.test(text)) return 'coordinate';
  if (DMS.test(text)) return 'dms';
  if (LABELED.test(text)) return 'labeled';
  if (PRECISION.test(text)) return 'precision';
  if (ADDRESS.test(text)) return 'address';
  for (const pattern of DENY_PATTERNS) {
    if (pattern.test(text)) return 'denylist';
  }
  return null;
}

/** Fail-closed scan. The reason names the rule, never the matched text. */
export function findLeak(value: unknown): LeakKind | null {
  if (findBannedKey(value)) return 'key';
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  return findLeakInText(text);
}
