/**
 * Semantic material lookup and fluid placeholder classifier backed by
 * docs/architecture_research/semantic_material_table.json.
 */

import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const DEFAULT_TABLE_PATH = fileURLToPath(
  new URL('../../../docs/architecture_research/semantic_material_table.json', import.meta.url)
);

let cachedTable = null;
let cachedTablePath = null;

function normalizeKey(raw) {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

/**
 * Loads and indexes the canonical semantic material table.
 *
 * @param {string} [tablePath]
 */
export function loadSemanticMaterialTable(tablePath = DEFAULT_TABLE_PATH) {
  if (cachedTable && cachedTablePath === tablePath) {
    return cachedTable;
  }
  const source = fs.readFileSync(tablePath);
  const raw = JSON.parse(source.toString('utf8'));
  if (!raw || raw.schemaVersion !== 1 || !Array.isArray(raw.materials)) {
    throw new Error(`Invalid semantic_material_table.json at ${tablePath}`);
  }

  const byKey = new Map();
  const byId = new Map();
  for (const entry of raw.materials) {
    const key = normalizeKey(entry.key);
    const frozen = Object.freeze({ ...entry, key });
    byKey.set(key, frozen);
    byId.set(entry.id, frozen);
  }

  const unknownSolid = byKey.get('unknown_solid');
  if (!unknownSolid || unknownSolid.id !== 1) {
    throw new Error('semantic_material_table.json must define unknown_solid with id = 1');
  }

  const aliases = new Map();
  if (raw.aliases && typeof raw.aliases === 'object') {
    for (const [aliasRaw, targetRaw] of Object.entries(raw.aliases)) {
      const alias = normalizeKey(aliasRaw);
      const target = normalizeKey(targetRaw);
      if (!byKey.has(target)) {
        throw new Error(`Alias "${alias}" targets missing material "${target}"`);
      }
      aliases.set(alias, target);
    }
  }

  const table = Object.freeze({
    schemaVersion: raw.schemaVersion,
    tableSha256: createHash('sha256').update(source).digest('hex'),
    materials: Object.freeze([...byKey.values()]),
    byKey,
    byId,
    aliases,
    unknownSolid,
    tablePath,
  });

  cachedTable = table;
  cachedTablePath = tablePath;
  return table;
}

/** Intake only accepts declared keys and aliases. Never infer from spelling or colour. */
export function resolveDeclaredMaterial(key, table = loadSemanticMaterialTable()) {
  const exact = table.byKey.get(key);
  const entry = exact ?? table.byKey.get(table.aliases.get(key));
  if (!entry) return null;
  return { ...entry, matchedVia: exact ? 'exact' : 'alias' };
}

const SUFFIX_TOKEN_MAP = Object.freeze({
  coat: 'fur',
  fur: 'fur',
  pelt: 'fur',
  feather: 'feather',
  scale: 'scale',
  silk: 'silk',
  fabric: 'fabric',
  cloth: 'fabric',
  metal: 'metal',
  forged_metal: 'forged_metal',
  brass: 'brass',
  iron: 'iron',
  glass: 'glass',
  timber: 'timber',
  wood: 'timber',
  foliage: 'foliage',
  stone: 'stone',
  ashlar: 'ashlar',
  plaster: 'plaster',
  tile: 'tile',
  thatch: 'thatch',
  soil: 'soil',
  sand: 'sand',
  ice: 'ice',
  snow: 'snow',
  glaze: 'glaze',
  water: 'water',
  oil: 'oil',
  magma: 'magma',
  lava: 'magma',
});

/**
 * Resolves a raw materialKey (and optional colorHex) to a canonical semantic
 * material entry. Unrecognized keys explicitly return `unknown_solid` with
 * `unknown: true` and never silently fall back to `stone`.
 *
 * @param {string} materialKey
 * @param {number|string|null} [colorHex]
 * @param {object} [table]
 */
export function resolveSemanticMaterial(materialKey, colorHex = null, table = loadSemanticMaterialTable()) {
  const norm = normalizeKey(materialKey);

  if (table.byKey.has(norm)) {
    return {
      ...table.byKey.get(norm),
      unknown: false,
      matchedVia: 'exact',
      inputKey: materialKey ?? '',
    };
  }

  if (table.aliases.has(norm)) {
    const targetKey = table.aliases.get(norm);
    return {
      ...table.byKey.get(targetKey),
      unknown: false,
      matchedVia: 'alias',
      inputKey: materialKey ?? '',
    };
  }

  if (norm.startsWith('emissive_') || norm.endsWith('_emissive') || norm.endsWith('_glow')) {
    return {
      ...table.byKey.get('emissive_rune'),
      unknown: false,
      matchedVia: 'prefix_rule',
      inputKey: materialKey ?? '',
    };
  }

  if (norm.startsWith('water_') || norm.endsWith('_water')) {
    return {
      ...table.byKey.get('water'),
      unknown: false,
      matchedVia: 'prefix_rule',
      inputKey: materialKey ?? '',
    };
  }

  if (norm.startsWith('oil_') || norm.endsWith('_oil')) {
    return {
      ...table.byKey.get('oil'),
      unknown: false,
      matchedVia: 'prefix_rule',
      inputKey: materialKey ?? '',
    };
  }

  if (norm.startsWith('magma_') || norm.endsWith('_magma') || norm.startsWith('lava_') || norm.endsWith('_lava')) {
    return {
      ...table.byKey.get('magma'),
      unknown: false,
      matchedVia: 'prefix_rule',
      inputKey: materialKey ?? '',
    };
  }

  // Pack-scoped keys such as mat_cfam_wolf_grey_pack_coat
  if (norm.startsWith('mat_')) {
    const parts = norm.split('_');
    const tail = parts[parts.length - 1];
    if (SUFFIX_TOKEN_MAP[tail]) {
      return {
        ...table.byKey.get(SUFFIX_TOKEN_MAP[tail]),
        unknown: false,
        matchedVia: 'pack_suffix',
        inputKey: materialKey ?? '',
      };
    }
  }

  return {
    ...table.unknownSolid,
    unknown: true,
    matchedVia: 'unknown_fallback',
    inputKey: materialKey ?? '',
    colorHex: colorHex ?? null,
  };
}

/**
 * Classifies whether a materialKey represents a static baked fluid placeholder
 * (water, oil, or magma) that should be stripped during neutral asset export.
 *
 * @param {string} materialKey
 * @param {number|string|null} [colorHex]
 * @param {object} [table]
 */
export function classifyFluidPlaceholder(materialKey, colorHex = null, table = loadSemanticMaterialTable()) {
  const resolved = resolveSemanticMaterial(materialKey, colorHex, table);
  if (resolved.isFluidPlaceholder) {
    return {
      isFluidPlaceholder: true,
      fluidKind: resolved.key,
      semanticMaterialId: resolved.id,
      materialKey: resolved.key,
    };
  }
  return {
    isFluidPlaceholder: false,
    fluidKind: null,
    semanticMaterialId: resolved.id,
    materialKey: resolved.key,
  };
}
