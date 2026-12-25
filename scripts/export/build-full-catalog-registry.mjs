#!/usr/bin/env node
/**
 * @file scripts/export/build-full-catalog-registry.mjs
 * Wave B Seat 1: Compact, deterministic Full-Catalog Metadata Registry generator.
 *
 * Loads ALL enabled asset packs via `loadAssetCatalog()` (109 packs / 2,801 live entries)
 * and emits `godot/data/full_catalog_registry.json` (< 2 MB, byte-for-byte deterministic,
 * zero spaced middle dots, zero Unicode emoji) covering all 16 catalog categories.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { registerThreeShim } from './lib/three-shim-loader.mjs';
import { ensureCatalogLoaderHook } from './lib/wardrobe-catalog.mjs';
import measurements from '../../data/asset_standards/occupied_bounds.v1.json' with { type: 'json' };
import {
  readLandformRecipes, readQualityFindings, sourceBakeRoute, worldBakeRoute, WORLD_GLB_ROUTE,
} from './world-bake/routes.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const DEFAULT_REGISTRY_PATH = path.join(
  REPO_ROOT,
  'godot',
  'data',
  'full_catalog_registry.json'
);
export const MAX_REGISTRY_BYTES = 2 * 1024 * 1024;
export const REGISTRY_SCHEMA_VERSION = 1;

export const REQUIRED_CATEGORIES = Object.freeze([
  'biome_wonder',
  'building',
  'complex',
  'creature',
  'dish_tableware',
  'fauna',
  'flora',
  'furnishing',
  'garment',
  'narrative',
  'pet',
  'prop',
  'relic',
  'vessel',
  'weapon_tool',
  'weather_curtain',
]);

const EMOJI_RE = /\p{Extended_Pictographic}/gu;

const KNOWN_CULTURE_PATTERNS = Object.freeze([
  ['kingdom_morningstar', 'kingdom_morningstar'],
  ['commonwealth_copperanvil', 'commonwealth_copperanvil'],
  ['concord_emerald_bough', 'concord_emerald_bough'],
  ['kingdom_greyharbor_south', 'kingdom_greyharbor_south'],
  ['marches_ironthorn', 'marches_ironthorn'],
  ['neutral_steppe_nomad_khanate', 'neutral_steppe_nomad_khanate'],
  ['neutral_mistfen_apothecary_coven', 'neutral_mistfen_apothecary_coven'],
  ['neutral_astral_monastic_order', 'neutral_astral_monastic_order'],
  ['neutral_clockwork_relic_expedition', 'neutral_clockwork_relic_expedition'],
  ['neutral_free_caravan_harbor_league', 'neutral_free_caravan_harbor_league'],
  ['morningstar', 'kingdom_morningstar'],
  ['sunspire', 'kingdom_morningstar'],
  ['copperanvil', 'commonwealth_copperanvil'],
  ['dwarven', 'commonwealth_copperanvil'],
  ['emeraldbough', 'concord_emerald_bough'],
  ['emerald_bough', 'concord_emerald_bough'],
  ['elven', 'concord_emerald_bough'],
  ['greyharbor', 'kingdom_greyharbor_south'],
  ['ironthorn', 'marches_ironthorn'],
  ['steppe', 'neutral_steppe_nomad_khanate'],
  ['mistfen', 'neutral_mistfen_apothecary_coven'],
  ['astral', 'neutral_astral_monastic_order'],
  ['clockwork', 'neutral_clockwork_relic_expedition'],
  ['freeport', 'neutral_free_caravan_harbor_league'],
  ['c3_ms_', 'kingdom_morningstar'],
  ['c4_ms_', 'kingdom_morningstar'],
  ['c3_ca_', 'commonwealth_copperanvil'],
  ['c4_ca_', 'commonwealth_copperanvil'],
  ['c3_eb_', 'concord_emerald_bough'],
  ['c4_eb_', 'concord_emerald_bough'],
  ['c3_gh_', 'kingdom_greyharbor_south'],
  ['c4_gh_', 'kingdom_greyharbor_south'],
  ['c3_it_', 'marches_ironthorn'],
  ['c4_it_', 'marches_ironthorn'],
  ['c9_fpt_', 'neutral_free_caravan_harbor_league'],
]);

const KNOWN_BIOME_PATTERNS = Object.freeze([
  ['temperate_woodland', 'temperate_woodland'],
  ['alpine_snowline', 'alpine_snowline'],
  ['coastal_reef_bay', 'coastal_reef_bay'],
  ['coastal_harbor', 'coastal_harbor'],
  ['temperate_coast', 'coastal_harbor'],
  ['dune_redrock', 'dune_redrock'],
  ['volcanic_scorch', 'volcanic_scorch'],
  ['swamp_mistwood', 'swamp_mistwood'],
  ['underworld_deep_cavern', 'underworld_deep_cavern'],
  ['steppe_canyon', 'steppe_canyon'],
  ['urban_capital', 'urban_capital'],
  ['alpine', 'alpine_snowline'],
  ['glacier', 'alpine_snowline'],
  ['snow', 'alpine_snowline'],
  ['winter', 'alpine_snowline'],
  ['coastal', 'coastal_reef_bay'],
  ['harbor', 'coastal_harbor'],
  ['maritime', 'coastal_harbor'],
  ['sea', 'coastal_reef_bay'],
  ['desert', 'dune_redrock'],
  ['dune', 'dune_redrock'],
  ['oasis', 'dune_redrock'],
  ['redsand', 'dune_redrock'],
  ['volcanic', 'volcanic_scorch'],
  ['magma', 'volcanic_scorch'],
  ['basalt', 'volcanic_scorch'],
  ['swamp', 'swamp_mistwood'],
  ['marsh', 'swamp_mistwood'],
  ['mistfen', 'swamp_mistwood'],
  ['subterranean', 'underworld_deep_cavern'],
  ['cavern', 'underworld_deep_cavern'],
  ['dungeon', 'underworld_deep_cavern'],
  ['underworld', 'underworld_deep_cavern'],
  ['steppe', 'steppe_canyon'],
  ['canyon', 'steppe_canyon'],
  ['woodland', 'temperate_woodland'],
  ['forest', 'temperate_woodland'],
  ['meadow', 'temperate_woodland'],
  ['birch', 'temperate_woodland'],
  ['rural', 'temperate_woodland'],
  ['urban', 'urban_capital'],
  ['civic', 'urban_capital'],
]);

function asciiCompare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function round4(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 10000) / 10000;
}

function round6(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 1000000) / 1000000;
}

export function sanitizeRegistryString(raw) {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .replace(/ \u00b7 /g, ' - ')
    .replace(EMOJI_RE, '')
    .trim();
}

/**
 * Extracts pack entries handling `mod.pack?.entries` strictly before `mod.entries`.
 */
export function extractPackEntries(packOrMod) {
  if (!packOrMod || typeof packOrMod !== 'object') return [];
  if (Array.isArray(packOrMod.pack?.entries)) return packOrMod.pack.entries;
  if (Array.isArray(packOrMod.default?.entries)) return packOrMod.default.entries;
  if (Array.isArray(packOrMod.entries)) return packOrMod.entries;
  return [];
}

function extractBoundsSizeM(rawBounds) {
  if (!rawBounds || typeof rawBounds !== 'object') return [0, 0, 0];
  const minRaw = rawBounds.min;
  const maxRaw = rawBounds.max;
  if (minRaw && maxRaw) {
    const minX = Array.isArray(minRaw) ? Number(minRaw[0]) : Number(minRaw.x);
    const minY = Array.isArray(minRaw) ? Number(minRaw[1]) : Number(minRaw.y);
    const minZ = Array.isArray(minRaw) ? Number(minRaw[2]) : Number(minRaw.z);
    const maxX = Array.isArray(maxRaw) ? Number(maxRaw[0]) : Number(maxRaw.x);
    const maxY = Array.isArray(maxRaw) ? Number(maxRaw[1]) : Number(maxRaw.y);
    const maxZ = Array.isArray(maxRaw) ? Number(maxRaw[2]) : Number(maxRaw.z);
    if ([minX, minY, minZ, maxX, maxY, maxZ].every(Number.isFinite)) {
      return [
        round4(Math.max(0, maxX - minX)),
        round4(Math.max(0, maxY - minY)),
        round4(Math.max(0, maxZ - minZ)),
      ];
    }
  }
  const w = Number(rawBounds.width);
  const h = Number(rawBounds.height);
  const d = Number(rawBounds.depth);
  if ([w, h, d].every(Number.isFinite)) {
    return [round4(Math.max(0, w)), round4(Math.max(0, h)), round4(Math.max(0, d))];
  }
  return [0, 0, 0];
}

export function classifySizeClass(boundsM) {
  const w = Number(boundsM?.[0]) || 0;
  const h = Number(boundsM?.[1]) || 0;
  const d = Number(boundsM?.[2]) || 0;
  const maxDim = Math.max(w, h, d);
  if (maxDim <= 0.5) return 'tiny';
  if (maxDim <= 1.5) return 'small';
  if (maxDim <= 4.0) return 'medium';
  if (maxDim <= 10.0) return 'large';
  if (maxDim <= 24.0) return 'huge';
  return 'colossal';
}

function extractCulture(entry, packId, tags) {
  const direct = sanitizeRegistryString(
    entry.culture ||
      entry.polityId ||
      entry.buildingMeta?.polityId ||
      entry.furnishingMeta?.culture ||
      entry.discoveryMeta?.cultureTags?.[0] ||
      ''
  );
  if (direct) return direct;

  const haystack = `${entry.id || ''} ${packId || ''} ${tags.join(' ')}`.toLowerCase();
  for (const [needle, canonical] of KNOWN_CULTURE_PATTERNS) {
    if (haystack.includes(needle)) return canonical;
  }
  return '';
}

function extractBiome(entry, packId, packDomain, tags) {
  const direct = sanitizeRegistryString(
    entry.biome ||
      entry.ecosystemBiome ||
      entry.discoveryMeta?.biomeTags?.[0] ||
      ''
  );
  if (direct) return direct;

  const haystack = `${entry.id || ''} ${packId || ''} ${packDomain || ''} ${tags.join(' ')}`.toLowerCase();
  for (const [needle, canonical] of KNOWN_BIOME_PATTERNS) {
    if (haystack.includes(needle)) return canonical;
  }
  return '';
}

function extractSlot(entry) {
  return sanitizeRegistryString(
    entry.slot ||
      entry.hostSlot ||
      entry.garmentMeta?.slot ||
      entry.furnishingMeta?.functionalSlotType ||
      entry.furnishingMeta?.socketRole ||
      ''
  );
}

function extractRoomKit(entry) {
  const rk = entry.roomKit ?? entry.cabinRoomKit;
  if (typeof rk === 'string' && rk.trim()) {
    return sanitizeRegistryString(rk);
  }
  if (rk && typeof rk === 'object') {
    const firstVariant = Array.isArray(rk.variants) && rk.variants.length > 0 ? rk.variants[0] : null;
    const label =
      rk.kitId ||
      rk.id ||
      entry.buildingMeta?.buildingRole ||
      firstVariant?.use ||
      firstVariant?.id ||
      'standard';
    return sanitizeRegistryString(label);
  }
  if (entry.furnishingMeta?.roomType) {
    return sanitizeRegistryString(entry.furnishingMeta.roomType);
  }
  return '';
}

function extractVoxelSizeM(entry) {
  const raw =
    entry.voxelSizeM ??
    entry.voxelSizeMeters ??
    entry.budget?.voxelSizeMeters ??
    entry.furnishingMeta?.voxelSizeMeters ??
    0.0625;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? round6(num) : 0.0625;
}

function extractTags(entry) {
  if (!Array.isArray(entry.tags)) return [];
  const unique = new Set();
  for (const raw of entry.tags) {
    const clean = sanitizeRegistryString(raw);
    if (clean) unique.add(clean);
  }
  return [...unique].sort(asciiCompare);
}

function normalizeRegistryEntry(entry, packId, packDomain, recipe, findings) {
  const id = sanitizeRegistryString(entry.id);
  const category = sanitizeRegistryString(entry.category || packDomain || 'unknown');
  const tags = extractTags(entry);
  // Some descriptors describe a sculpting envelope. Placement needs the
  // occupied LOD0 extents. Keep the registry reproducible on clean checkouts.
  const declared = extractBoundsSizeM(entry.bounds);
  const measured = Object.hasOwn(measurements.entries, id) ? measurements.entries[id] : null;
  if (measured && (measured.packId !== packId || measured.category !== category ||
      !declared.every((v, index) => v === measured.declared[index]) ||
      measured.size.length !== 3 || !measured.size.every(n => n > 0 && Number.isFinite(n)) ||
      !(measured.voxelSizeM > 0) || !/^[0-9a-f]{64}$/.test(measured.glbSha256))) {
    throw new Error('Recheck occupied bounds for ' + id);
  }
  const boundsM = measured?.size ?? declared;
  const voxelSizeM = measured?.voxelSizeM ?? extractVoxelSizeM(entry);
  const hasFluidContainers =
    Array.isArray(entry.fluidContainers) && entry.fluidContainers.length > 0;
  const hasClothParts = Boolean(
    entry.hasDynamicCloth ||
      (Array.isArray(entry.clothParts) && entry.clothParts.length > 0) ||
      (Array.isArray(entry.hybridRenderHints?.softClothZones) &&
        entry.hybridRenderHints.softClothZones.length > 0)
  );
  const route = worldBakeRoute(entry, sourceBakeRoute(entry, packId), recipe, null, findings);

  return {
    id,
    category,
    packId: sanitizeRegistryString(packId),
    culture: extractCulture(entry, packId, tags),
    biome: extractBiome(entry, packId, packDomain, tags),
    tags,
    slot: extractSlot(entry),
    roomKit: extractRoomKit(entry),
    sizeClass: classifySizeClass(boundsM),
    boundsM,
    voxelSizeM,
    hasFluidContainers,
    hasClothParts,
    worldBakeRoute: route,
    glbRelPath: route === WORLD_GLB_ROUTE ? `res://assets/catalog/${id}.glb` : '',
    metaRelPath: route === WORLD_GLB_ROUTE ? `res://assets/catalog/${id}.meta.json` : '',
  };
}

/**
 * Registers the LIFO zero-Three ESM shim chain so `loadAssetCatalog()` works cleanly
 * in both standard checkouts and isolated git worktrees without `node_modules`.
 */
export function ensureCatalogShimChain() {
  registerThreeShim();
  ensureCatalogLoaderHook();
}

/**
 * Loads ALL enabled asset packs via `loadAssetCatalog()` and builds the compact,
 * deterministic full-catalog metadata registry payload.
 */
export async function buildFullCatalogRegistry() {
  ensureCatalogShimChain();
  const { loadAssetCatalog } = await import('../engineering/lib/asset-catalog.mjs');
  const { descriptors } = await loadAssetCatalog();
  const recipes = readLandformRecipes();
  const findings = readQualityFindings();

  const seenIds = new Set();
  const entries = [];
  const categoryCountsRaw = {};

  for (const rawDesc of descriptors) {
    const desc = rawDesc?.pack ?? rawDesc;
    const packId = String(desc?.packId || '');
    const packDomain = String(desc?.domain || '');
    const packEntries = extractPackEntries(rawDesc);

    for (const rawEntry of packEntries) {
      if (!rawEntry || typeof rawEntry.id !== 'string' || !rawEntry.id.trim()) {
        continue;
      }
      const normalized = normalizeRegistryEntry(rawEntry, packId, packDomain, recipes.get(rawEntry.id), findings.get(rawEntry.id));
      if (seenIds.has(normalized.id)) {
        throw new Error(`Duplicate asset ID encountered in catalog registry: ${normalized.id}`);
      }
      seenIds.add(normalized.id);
      entries.push(normalized);
      categoryCountsRaw[normalized.category] =
        (categoryCountsRaw[normalized.category] || 0) + 1;
    }
  }

  for (const id of findings.keys()) {
    if (!seenIds.has(id)) throw new Error(`Quality finding references unknown asset: ${id}`);
  }
  for (const id of Object.keys(measurements.entries)) {
    if (!seenIds.has(id)) throw new Error(`Occupied bounds reference unknown asset: ${id}`);
  }
  entries.sort((a, b) => asciiCompare(a.id, b.id));

  const sortedCategories = Object.keys(categoryCountsRaw).sort(asciiCompare);
  const categoryCounts = {};
  for (const cat of sortedCategories) {
    categoryCounts[cat] = categoryCountsRaw[cat];
  }

  for (const reqCat of REQUIRED_CATEGORIES) {
    if (!categoryCounts[reqCat] || categoryCounts[reqCat] <= 0) {
      throw new Error(`Missing required category "${reqCat}" in full catalog registry`);
    }
  }

  const entriesCanonical = JSON.stringify(entries);
  const contentSha256 = crypto
    .createHash('sha256')
    .update(entriesCanonical, 'utf8')
    .digest('hex');

  return {
    schemaVersion: REGISTRY_SCHEMA_VERSION,
    packCount: descriptors.length,
    totalEntries: entries.length,
    categoryCount: sortedCategories.length,
    categories: sortedCategories,
    categoryCounts,
    contentSha256,
    entries,
  };
}

/**
 * Serializes the registry in a deterministic, git-diff-friendly compact format:
 * pretty header + one compact JSON object per entry line.
 */
export function serializeFullCatalogRegistry(registry) {
  const headerObj = {
    schemaVersion: registry.schemaVersion,
    packCount: registry.packCount,
    totalEntries: registry.totalEntries,
    categoryCount: registry.categoryCount,
    categories: registry.categories,
    categoryCounts: registry.categoryCounts,
    contentSha256: registry.contentSha256,
  };

  const lines = ['{'];
  const headerKeys = Object.keys(headerObj);
  for (const key of headerKeys) {
    const valJson = JSON.stringify(headerObj[key]);
    lines.push(`  ${JSON.stringify(key)}: ${valJson},`);
  }
  lines.push('  "entries": [');
  for (let i = 0; i < registry.entries.length; i += 1) {
    const comma = i + 1 < registry.entries.length ? ',' : '';
    lines.push(`    ${JSON.stringify(registry.entries[i])}${comma}`);
  }
  lines.push('  ]');
  lines.push('}');
  const text = `${lines.join('\n')}\n`;

  if (text.includes(' \u00b7 ')) {
    throw new Error('Registry output violated character hygiene: contains spaced middle dot');
  }
  if (/\p{Extended_Pictographic}/u.test(text)) {
    throw new Error('Registry output violated character hygiene: contains Unicode emoji');
  }
  const byteLength = Buffer.byteLength(text, 'utf8');
  if (byteLength >= MAX_REGISTRY_BYTES) {
    throw new Error(
      `Registry output (${byteLength} bytes) exceeds strict 2 MB ceiling (${MAX_REGISTRY_BYTES} bytes)`
    );
  }
  return text;
}

function writeFileAtomic(targetPath, content) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpPath, content, 'utf8');
  fs.renameSync(tmpPath, targetPath);
}

export async function writeFullCatalogRegistry(outPath = DEFAULT_REGISTRY_PATH) {
  const registry = await buildFullCatalogRegistry();
  const text = serializeFullCatalogRegistry(registry);
  const absOut = path.resolve(outPath);
  writeFileAtomic(absOut, text);
  return {
    outPath: absOut,
    bytes: Buffer.byteLength(text, 'utf8'),
    registry,
  };
}

function parseCliArgs(argv) {
  const args = {
    out: DEFAULT_REGISTRY_PATH,
    check: false,
    quiet: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--out') {
      args.out = argv[++i];
    } else if (tok === '--check') {
      args.check = true;
    } else if (tok === '--quiet') {
      args.quiet = true;
    } else {
      throw new Error(`Unknown CLI flag: ${tok}`);
    }
  }
  return args;
}

async function runCli() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.check) {
    const registry = await buildFullCatalogRegistry();
    const expected = serializeFullCatalogRegistry(registry);
    const absOut = path.resolve(args.out);
    if (!fs.existsSync(absOut)) {
      throw new Error(`Registry file missing at ${absOut}`);
    }
    const actual = fs.readFileSync(absOut, 'utf8');
    if (actual !== expected) {
      throw new Error(`Registry file out of sync with live catalog at ${absOut}`);
    }
    if (!args.quiet) {
      console.log(
        JSON.stringify(
          {
            ok: true,
            checked: true,
            outPath: absOut,
            bytes: Buffer.byteLength(actual, 'utf8'),
            packCount: registry.packCount,
            totalEntries: registry.totalEntries,
            categoryCount: registry.categoryCount,
            categoryCounts: registry.categoryCounts,
            contentSha256: registry.contentSha256,
          },
          null,
          2
        )
      );
    }
    return;
  }

  const { outPath, bytes, registry } = await writeFullCatalogRegistry(args.out);
  if (!args.quiet) {
    console.log(
      JSON.stringify(
        {
          ok: true,
          outPath,
          bytes,
          megabytes: +(bytes / (1024 * 1024)).toFixed(3),
          packCount: registry.packCount,
          totalEntries: registry.totalEntries,
          categoryCount: registry.categoryCount,
          categoryCounts: registry.categoryCounts,
          contentSha256: registry.contentSha256,
        },
        null,
        2
      )
    );
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runCli().catch((err) => {
    console.error('[build-full-catalog-registry] Fatal:', err);
    process.exitCode = 1;
  });
}
