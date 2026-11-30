/**
 * Habitat tag for a catch. Species decides when we know it. Water body name
 * or an explicit water type is the fallback (inland names such as pond, lake,
 * reservoir, dam → freshwater). Unknown does not become saltwater.
 *
 * Applied when a catch is read and again at display time, so a stored
 * "Saltwater" tag on an older northern pike is corrected without a migration.
 */

export type Habitat = 'Freshwater' | 'Saltwater' | 'Brackish';

export type HabitatInput = {
  species?: string | null;
  /** Water-body alias, for example "Reservoir 3". Real names are not used. */
  waterBody?: string | null;
  /** Explicit water type when the catch or the angler set one. */
  waterType?: string | null;
};

type SpeciesClass = 'freshwater' | 'saltwater' | 'anadromous';

function norm(value: string | null | undefined): string {
  return (value ?? '').trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
}

// Salt-only names before the freshwater "bass" / "drum" / "trout" fallbacks.
const SALT_RE =
  /\b(red drum|redfish|channel bass|spotted seatrout|speckled trout|seatrout|bluefish|blue fish)\b/;

// Use the water body when we have one. Otherwise freshwater — not saltwater.
const ANADROMOUS_RE =
  /\b(striped bass|striper|rockfish|chinook|king salmon|coho|silver salmon|atlantic salmon|steelhead|salmon)\b/;

const FRESH_RE =
  /\b(northern pike|pike|muskellunge|muskie|musky|chain pickerel|pickerel|walleye|sauger|yellow perch|perch|crappie|bluegill|sunfish|pumpkinseed|redear|bream|panfish|largemouth|smallmouth|spotted bass|white bass|rock bass|bass|channel catfish|blue catfish|flathead|bullhead|catfish|rainbow trout|brown trout|brook trout|lake trout|cutthroat|trout|common carp|carp|bowfin|longnose gar|alligator gar|gar|freshwater drum|sheepshead|drum)\b/;

export function speciesHabitat(species: string | null | undefined): SpeciesClass | null {
  const n = norm(species);
  if (!n || n === 'unknown') return null;
  if (SALT_RE.test(n)) return 'saltwater';
  if (ANADROMOUS_RE.test(n)) return 'anadromous';
  if (FRESH_RE.test(n)) return 'freshwater';
  return null;
}

function habitatFromText(value: string | null | undefined): Habitat | null {
  const n = norm(value);
  if (!n) return null;
  if (/\b(brackish|estuary|tidal)\b/.test(n)) return 'Brackish';
  if (
    /\b(saltwater|salt water|salt|ocean|gulf|offshore|surf|sea|atlantic|pacific|inlet|sound)\b/.test(
      n,
    )
  ) {
    return 'Saltwater';
  }
  if (
    /\b(freshwater|fresh water|fresh|lake|pond|reservoir|creek|river|stream|dam|impoundment|flowage|inland|brook)\b/.test(
      n,
    )
  ) {
    return 'Freshwater';
  }
  return null;
}

/**
 * Species first. Anadromous fish (salmon, striper, steelhead) use the water
 * body or water type, and stay freshwater when that context is missing so an
 * inland fish is not labeled saltwater. Unknown species use the same fallback
 * and otherwise return null.
 */
export function habitatForCatch(input: HabitatInput): Habitat | null {
  const kind = speciesHabitat(input.species);
  if (kind === 'freshwater') return 'Freshwater';
  if (kind === 'saltwater') return 'Saltwater';
  const fromType = habitatFromText(input.waterType);
  const fromBody = habitatFromText(input.waterBody);
  if (kind === 'anadromous') return fromType ?? fromBody ?? 'Freshwater';
  return fromType ?? fromBody ?? null;
}

function isHabitatLabel(label: string): boolean {
  const n = label
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, '');
  return n === 'freshwater' || n === 'saltwater' || n === 'brackish';
}

/**
 * Drop any habitat tag and, when we can classify the catch, put the right
 * one back. A stored Saltwater tag is removed when the species is unknown
 * and nothing else classifies the water.
 */
export function correctHabitatTags<T extends { label: string; tone: string }>(
  tags: readonly T[] | null | undefined,
  input: HabitatInput,
): T[] {
  const kept = (tags ?? []).filter((t) => !isHabitatLabel(t.label));
  const habitat = habitatForCatch(input);
  if (!habitat) return kept.slice();
  // Callers' tag types add fields beyond `{ label, tone }`. The replacement
  // tag only needs those two, so the cast goes through `unknown`.
  const tag = { label: habitat, tone: 'blue' } as unknown as T;
  return [tag, ...kept];
}

export function displayTagsForCatch<T extends { label: string; tone: string }>(
  tags: readonly T[] | null | undefined,
  input: HabitatInput,
): T[] {
  return correctHabitatTags(tags, input);
}
