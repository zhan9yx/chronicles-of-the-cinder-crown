#!/usr/bin/env node
/**
 * @file scripts/export/sync-wave-packs-into-world.mjs
 * Deterministic Pack Registry & World Biome Expansion Sync Tool.
 *
 * Scans Wave 2-10+ isolated content packs under src/content/packs/<domain>/<pack>/index.js,
 * validates every candidate descriptor with validateAssetPackDescriptor(), plans bit-preserving
 * additions to src/content/packs/manifest.json, and builds the deterministic SSOT expansion
 * index at godot/data/wave_expansion_biome_catalog_v1.json.
 *
 * Zero Three.js imports, zero external npm dependencies, zero spaced middle dots, zero emoji.
 *
 * CLI usage:
 *   node scripts/export/sync-wave-packs-into-world.mjs --audit [--only-git-tracked] [--strict] [--json]
 *   node scripts/export/sync-wave-packs-into-world.mjs --check [--only-git-tracked] [--manifest <file>] [--out <file>]
 *   node scripts/export/sync-wave-packs-into-world.mjs --write [--only-git-tracked] [--manifest <file>] [--out <file>]
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import {
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
  validateTextHygiene,
} from '../../src/contracts/validators.js';
import { validateManifest } from '../../src/content/packs/PackRegistry.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');
export const DEFAULT_PACKS_REL = 'src/content/packs';
export const DEFAULT_MANIFEST_REL = 'src/content/packs/manifest.json';
export const DEFAULT_BIOME_RULES_REL = 'godot/data/full_catalog_biome_rules.json';
export const DEFAULT_REGISTRY_REL = 'godot/data/full_catalog_registry.json';
export const DEFAULT_CATALOG_OUT_REL = 'godot/data/wave_expansion_biome_catalog_v1.json';
export const CATALOG_SCHEMA_VERSION = 1;
export const CATALOG_ID = 'wave_expansion_biome_catalog_v1';

const RESERVED_EXPORTS = new Set([
  'default',
  'pack',
  'ENTRIES',
  'entries',
  'ARMORY_SOCKET_SPECS',
  'VARIANT_MATRICES',
  'NINE_CANONICAL_POLITY_IDS',
  'PACK_POLITY_IDS',
  'PACK_BASE_CLASSES_USED',
]);

const SKIPPED_EXPORT_SUFFIX_RE = /(?:_BUILDERS|_SPECS|_LOADERS|_IDS|_MATRICES)$/;
const CONTEXT_NON_BIOME_EXPORT_RE = /(?:INTERIOR|ROOM|PROFESSION|ROLE|TIER|ENCOUNTER_CAMP)/i;
const CONTEXT_BIOME_EXPORT_RE = /(?:BIOME|FLORA|CRITTER|MONSTER|MEGAFAUNA|MOUNT|VESSEL|FARMLAND|MARKET_STALL|DEEPWELL)/i;

const SUB_BIOME_FIELDS = Object.freeze([
  'primarySubBiome',
  'subBiome',
  'subBiomes',
  'subBiomeIds',
  'sub_biomes',
  'targetSubBiomes',
  'biomeId',
  'biomeIds',
  'biomeTargets',
  'preferredBiomes',
  'biomes',
]);

const POLITY_FIELDS = Object.freeze([
  'polityId',
  'polityIds',
  'culturePolityId',
  'regionPolityId',
]);

const BELT_FIELDS = Object.freeze(['atlasBeltId', 'beltIds']);
const CAMP_TEMPLATE_FIELDS = Object.freeze(['recommendedCampTemplates', 'campTemplate']);
const ROLE_FIELDS = Object.freeze([
  'role',
  'lampRole',
  'markerRole',
  'mechanismRole',
  'shrineRole',
  'anchorRole',
  'centerpieceRole',
  'utilityRole',
  'campRole',
  'socialAnchorKind',
  'stationKind',
  'spawnRole',
]);
const TIER_FIELDS = Object.freeze(['tier', 'lairTier', 'arenaTier', 'carryTier']);
const REF_ARRAY_FIELDS = Object.freeze(['assetIds', 'landmarkIds', 'spawns', 'entries']);
const REF_STRING_FIELDS = Object.freeze(['assetId', 'id', 'targetId']);

function asciiCompare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function toPosixRel(fromDir, absPath) {
  return path.relative(fromDir, absPath).split(path.sep).join('/');
}

function readJsonIfExists(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function addStrings(targetSet, value) {
  if (isNonEmptyString(value)) {
    targetSet.add(value.trim());
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      if (isNonEmptyString(item)) {
        targetSet.add(item.trim());
      }
    }
  }
}

function collectFirstString(obj, fields) {
  if (!isPlainObject(obj)) return null;
  for (const field of fields) {
    const val = obj[field];
    if (isNonEmptyString(val)) return val.trim();
  }
  return null;
}

function collectFieldStrings(targetSet, obj, fields) {
  if (!isPlainObject(obj)) return;
  for (const field of fields) {
    if (field in obj) {
      addStrings(targetSet, obj[field]);
    }
  }
}

function sortedArray(iterable) {
  return Array.from(iterable).sort(asciiCompare);
}

function sortedObjectFromSets(mapObj) {
  const out = {};
  for (const key of Object.keys(mapObj).sort(asciiCompare)) {
    const values = sortedArray(mapObj[key]);
    if (values.length > 0) {
      out[key] = values;
    }
  }
  return out;
}

function ensureSet(mapObj, key) {
  if (!mapObj[key]) {
    mapObj[key] = new Set();
  }
  return mapObj[key];
}

function serializeJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function listCandidatePackFiles({ repoRoot, packsDir, onlyGitTracked }) {
  if (onlyGitTracked) {
    const raw = execFileSync('git', ['ls-files', '--', `${DEFAULT_PACKS_REL}/*/*/index.js`], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    return raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((relRepo) => path.resolve(repoRoot, relRepo))
      .filter((absPath) => fs.existsSync(absPath))
      .filter((absPath) => toPosixRel(packsDir, absPath).split('/').length === 3)
      .sort((a, b) => asciiCompare(toPosixRel(packsDir, a), toPosixRel(packsDir, b)));
  }

  const found = [];
  if (!fs.existsSync(packsDir) || !fs.statSync(packsDir).isDirectory()) {
    return found;
  }
  const domains = fs.readdirSync(packsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort(asciiCompare);

  for (const domainDir of domains) {
    const absDomain = path.join(packsDir, domainDir);
    const packDirs = fs.readdirSync(absDomain, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort(asciiCompare);

    for (const packDir of packDirs) {
      const candidate = path.join(absDomain, packDir, 'index.js');
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        found.push(candidate);
      }
    }
  }
  return found;
}

function extractPackDescriptor(mod) {
  if (!mod || typeof mod !== 'object') return null;
  if (isPlainObject(mod.pack)) return mod.pack;
  if (isPlainObject(mod.default)) return mod.default;
  return null;
}

function extractPolityIds(mod, descriptor) {
  if (Array.isArray(descriptor?.polityIds) && descriptor.polityIds.length > 0) {
    return sortedArray(new Set(descriptor.polityIds.filter(isNonEmptyString).map((s) => s.trim())));
  }
  const candidateKeys = ['PACK_POLITY_IDS', 'NINE_CANONICAL_POLITY_IDS'];
  for (const key of candidateKeys) {
    if (Array.isArray(mod?.[key]) && mod[key].length > 0) {
      return sortedArray(new Set(mod[key].filter(isNonEmptyString).map((s) => s.trim())));
    }
  }
  for (const [key, value] of Object.entries(mod || {})) {
    if (key.endsWith('_POLITY_IDS') && Array.isArray(value) && value.length > 0) {
      return sortedArray(new Set(value.filter(isNonEmptyString).map((s) => s.trim())));
    }
  }
  return [];
}

function collectReferencedEntryIds(value, entryIdSet, outSet = new Set(), seen = new WeakSet()) {
  if (isNonEmptyString(value)) {
    const trimmed = value.trim();
    if (entryIdSet.has(trimmed)) {
      outSet.add(trimmed);
    }
    return outSet;
  }
  if (!value || typeof value !== 'object') return outSet;
  if (seen.has(value)) return outSet;
  seen.add(value);

  if (Array.isArray(value)) {
    for (const item of value) {
      collectReferencedEntryIds(item, entryIdSet, outSet, seen);
    }
    return outSet;
  }

  for (const field of REF_STRING_FIELDS) {
    const val = value[field];
    if (isNonEmptyString(val) && entryIdSet.has(val.trim())) {
      outSet.add(val.trim());
    }
  }
  for (const field of REF_ARRAY_FIELDS) {
    if (Array.isArray(value[field])) {
      for (const item of value[field]) {
        collectReferencedEntryIds(item, entryIdSet, outSet, seen);
      }
    }
  }
  return outSet;
}

function isBiomeContextKey(exportName, contextKey, canonicalSubBiomeSet, biomeAliases) {
  if (!isNonEmptyString(contextKey)) return false;
  if (canonicalSubBiomeSet.has(contextKey)) return true;
  if (Object.prototype.hasOwnProperty.call(biomeAliases, contextKey)) return true;
  if (CONTEXT_NON_BIOME_EXPORT_RE.test(exportName)) return false;
  return CONTEXT_BIOME_EXPORT_RE.test(exportName);
}

function extractLinkTables(mod, entryIdSet, { canonicalSubBiomeSet, biomeAliases }) {
  const linkExports = [];
  const perEntry = {};

  function getOrCreateMeta(assetId) {
    if (!perEntry[assetId]) {
      perEntry[assetId] = {
        subBiomes: new Set(),
        primarySubBiome: null,
        polityIds: new Set(),
        beltIds: new Set(),
        region: null,
        role: null,
        tier: null,
        race: null,
        campTemplates: new Set(),
        linkSources: new Set(),
      };
    }
    return perEntry[assetId];
  }

  function applyRecordMeta(assetId, record, exportName) {
    if (!isPlainObject(record)) return;
    const meta = getOrCreateMeta(assetId);
    meta.linkSources.add(exportName);
    collectFieldStrings(meta.subBiomes, record, SUB_BIOME_FIELDS);
    if (!meta.primarySubBiome) {
      meta.primarySubBiome = collectFirstString(record, ['primarySubBiome', 'subBiome']);
    }
    collectFieldStrings(meta.polityIds, record, POLITY_FIELDS);
    collectFieldStrings(meta.beltIds, record, BELT_FIELDS);
    collectFieldStrings(meta.campTemplates, record, CAMP_TEMPLATE_FIELDS);
    if (!meta.region) {
      meta.region = collectFirstString(record, ['region', 'regionId']);
    }
    if (!meta.role) {
      meta.role = collectFirstString(record, ROLE_FIELDS);
    }
    if (!meta.tier && (isNonEmptyString(record.tier) || typeof record.tier === 'number')) {
      meta.tier = String(record.tier).trim();
    } else if (!meta.tier) {
      meta.tier = collectFirstString(record, TIER_FIELDS);
    }
    if (!meta.race) {
      meta.race = collectFirstString(record, ['race']);
    }
  }

  const exportNames = Object.keys(mod || {}).sort(asciiCompare);
  for (const exportName of exportNames) {
    if (RESERVED_EXPORTS.has(exportName)) continue;
    if (SKIPPED_EXPORT_SUFFIX_RE.test(exportName)) continue;
    const value = mod[exportName];
    if (!isPlainObject(value)) continue;
    const keys = Object.keys(value);
    if (keys.length === 0) continue;

    const entryKeyHits = keys.filter((k) => entryIdSet.has(k));
    if (entryKeyHits.length > 0) {
      linkExports.push(exportName);
      for (const assetId of entryKeyHits) {
        applyRecordMeta(assetId, value[assetId], exportName);
      }
      continue;
    }

    let matchedContext = false;
    for (const contextKey of keys.sort(asciiCompare)) {
      const rawVal = value[contextKey];
      const refs = collectReferencedEntryIds(rawVal, entryIdSet);
      if (refs.size === 0) continue;
      matchedContext = true;

      const treatKeyAsBiome = isBiomeContextKey(
        exportName,
        contextKey,
        canonicalSubBiomeSet,
        biomeAliases
      );

      for (const assetId of refs) {
        const meta = getOrCreateMeta(assetId);
        meta.linkSources.add(exportName);
        if (treatKeyAsBiome) {
          meta.subBiomes.add(contextKey);
        }
        if (isPlainObject(rawVal)) {
          applyRecordMeta(assetId, rawVal, exportName);
        } else if (Array.isArray(rawVal)) {
          for (const item of rawVal) {
            if (isPlainObject(item)) {
              const itemId = collectFirstString(item, ['assetId', 'id']);
              if (itemId === assetId) {
                applyRecordMeta(assetId, item, exportName);
              }
            }
          }
        }
      }
    }

    if (matchedContext) {
      linkExports.push(exportName);
    }
  }

  return { linkExports: sortedArray(new Set(linkExports)), perEntry };
}

function loadExistingManifest(manifestPath) {
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Manifest file not found: ${manifestPath}`);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const check = validateManifest(manifest);
  if (!check.ok) {
    const summary = check.errors.map((e) => `${e.path} (${e.code}): ${e.message}`).join('; ');
    throw new Error(`Invalid manifest at ${manifestPath}: ${summary}`);
  }
  return manifest;
}

/**
 * Discovers content packs under src/content/packs/<domain>/<pack>/index.js,
 * dynamically imports each candidate safely, and validates descriptors via
 * validateAssetPackDescriptor().
 */
export async function discoverPacksOnDisk(options = {}) {
  const repoRoot = path.resolve(options.repoRoot || DEFAULT_REPO_ROOT);
  const packsDir = path.resolve(options.packsDir || path.join(repoRoot, DEFAULT_PACKS_REL));
  const manifestPath = path.resolve(options.manifestPath || path.join(repoRoot, DEFAULT_MANIFEST_REL));
  const onlyGitTracked = Boolean(options.onlyGitTracked);
  const strict = Boolean(options.strict);
  const includeRegistered = Boolean(options.includeRegistered);
  const forceIncludePackIds = options.forceIncludePackIds instanceof Set
    ? options.forceIncludePackIds
    : new Set(Array.isArray(options.forceIncludePackIds) ? options.forceIncludePackIds : []);

  const manifest = options.manifest ?? loadExistingManifest(manifestPath);
  const registeredPaths = new Set();
  const registeredPathToPackId = new Map();
  const registeredIds = new Set();
  for (const entry of manifest.packs) {
    if (isNonEmptyString(entry.modulePath)) {
      const normalized = `./${path.posix.normalize(entry.modulePath.replace(/^\.\//, ''))}`;
      registeredPaths.add(normalized);
      if (isNonEmptyString(entry.packId)) {
        registeredPathToPackId.set(normalized, entry.packId);
      }
    }
    if (isNonEmptyString(entry.packId)) {
      registeredIds.add(entry.packId);
    }
  }

  const candidateFiles = listCandidatePackFiles({ repoRoot, packsDir, onlyGitTracked });
  const packs = [];
  const importErrors = [];
  const validationErrors = [];
  const duplicatePackIds = [];
  const duplicateAssetIds = [];
  const seenPackIds = new Map();
  const seenAssetIds = new Map();
  let alreadyRegisteredCount = 0;

  for (const absPath of candidateFiles) {
    const relFromPacks = toPosixRel(packsDir, absPath);
    const modulePath = `./${relFromPacks}`;
    const relPath = toPosixRel(repoRoot, absPath);
    const isRegistered = registeredPaths.has(modulePath);
    const registeredPackId = registeredPathToPackId.get(modulePath) ?? null;

    if (isRegistered) {
      alreadyRegisteredCount += 1;
      const forceInclude = registeredPackId !== null && forceIncludePackIds.has(registeredPackId);
      if (!includeRegistered && !forceInclude) {
        continue;
      }
    }

    let mod;
    try {
      mod = await import(pathToFileURL(absPath).href);
    } catch (err) {
      const record = {
        modulePath,
        relPath,
        message: err instanceof Error ? err.message : String(err),
      };
      if (strict) {
        throw new Error(`Failed to import pack ${relPath}: ${record.message}`);
      }
      importErrors.push(record);
      continue;
    }

    const descriptor = extractPackDescriptor(mod);
    const validation = validateAssetPackDescriptor(descriptor);
    if (!validation.ok) {
      const record = {
        modulePath,
        relPath,
        packId: descriptor?.packId ?? mod?.PACK_ID ?? null,
        errorCount: validation.errors.length,
        sampleErrors: validation.errors.slice(0, 5),
      };
      if (strict) {
        const detail = record.sampleErrors.map((e) => `${e.path}:${e.code}`).join(', ');
        throw new Error(`Pack validation failed for ${relPath} (${record.packId}): ${detail}`);
      }
      validationErrors.push(record);
      continue;
    }

    const packId = isNonEmptyString(descriptor.packId) ? descriptor.packId : mod.PACK_ID;
    const packVersion = isNonEmptyString(descriptor.packVersion)
      ? descriptor.packVersion
      : (isNonEmptyString(mod.PACK_VERSION) ? mod.PACK_VERSION : '1.0.0');
    const domain = descriptor.domain;
    const baseClassesUsed = Array.isArray(descriptor.baseClassesUsed)
      ? [...descriptor.baseClassesUsed]
      : [];
    const polityIds = extractPolityIds(mod, descriptor);
    const entries = Array.isArray(descriptor.entries)
      ? descriptor.entries
      : (Array.isArray(mod.ENTRIES) ? mod.ENTRIES : (Array.isArray(mod.entries) ? mod.entries : []));

    if (!isRegistered && registeredIds.has(packId)) {
      duplicatePackIds.push({
        packId,
        modulePath,
        existingSource: 'manifest',
      });
      continue;
    }
    if (seenPackIds.has(packId)) {
      duplicatePackIds.push({
        packId,
        modulePath,
        existingSource: seenPackIds.get(packId),
      });
      continue;
    }
    seenPackIds.set(packId, modulePath);

    const entryIds = [];
    for (const entry of entries) {
      const assetId = entry.id ?? entry.assetId;
      if (!isNonEmptyString(assetId)) continue;
      entryIds.push(assetId);
      if (seenAssetIds.has(assetId)) {
        duplicateAssetIds.push({
          assetId,
          packId,
          firstPackId: seenAssetIds.get(assetId),
        });
      } else {
        seenAssetIds.set(assetId, packId);
      }
    }

    packs.push({
      packId,
      packVersion,
      domain,
      modulePath,
      relPath,
      absPath,
      baseClassesUsed,
      polityIds,
      registered: isRegistered,
      descriptor,
      moduleExports: mod,
      entries,
      entryIds,
    });
  }

  packs.sort((a, b) => asciiCompare(a.packId, b.packId));

  const totalDiscoveredEntries = packs.reduce((sum, p) => sum + p.entries.length, 0);

  return {
    repoRoot,
    packsDir,
    manifestPath,
    onlyGitTracked,
    strict,
    manifestPackCount: manifest.packs.length,
    candidateCount: candidateFiles.length,
    alreadyRegisteredCount,
    packs,
    importErrors,
    validationErrors,
    duplicatePackIds,
    duplicateAssetIds,
    totalDiscoveredEntries,
  };
}

/**
 * Builds a deterministic, bit-preserving sync plan that keeps all existing
 * manifest.json entries verbatim and appends valid unregistered packs sorted
 * alphabetically by packId.
 */
export async function buildManifestSyncPlan(options = {}) {
  const repoRoot = path.resolve(options.repoRoot || DEFAULT_REPO_ROOT);
  const manifestPath = path.resolve(options.manifestPath || path.join(repoRoot, DEFAULT_MANIFEST_REL));
  const existingManifest = options.manifest ?? loadExistingManifest(manifestPath);
  const discovery = options.discovery ?? await discoverPacksOnDisk({
    repoRoot,
    packsDir: options.packsDir,
    manifestPath,
    manifest: existingManifest,
    onlyGitTracked: options.onlyGitTracked,
    strict: options.strict,
    includeRegistered: false,
  });

  const existingPackIds = new Set(existingManifest.packs.map((p) => p.packId));
  const existingModulePaths = new Set(
    existingManifest.packs
      .filter((p) => isNonEmptyString(p.modulePath))
      .map((p) => `./${path.posix.normalize(p.modulePath.replace(/^\.\//, ''))}`)
  );

  const addedPacks = [];
  const skippedPackIds = [];

  for (const pack of discovery.packs) {
    if (existingPackIds.has(pack.packId) || existingModulePaths.has(pack.modulePath)) {
      skippedPackIds.push(pack.packId);
      continue;
    }
    const manifestEntry = {
      packId: pack.packId,
      domain: pack.domain,
      packVersion: pack.packVersion,
      modulePath: pack.modulePath,
      baseClassesUsed: [...pack.baseClassesUsed],
      ...(pack.polityIds.length > 0 ? { polityIds: [...pack.polityIds] } : {}),
      enabled: true,
    };
    addedPacks.push(manifestEntry);
    existingPackIds.add(pack.packId);
    existingModulePaths.add(pack.modulePath);
  }

  addedPacks.sort((a, b) => asciiCompare(a.packId, b.packId));

  const nextManifest = {
    ...existingManifest,
    packs: [...existingManifest.packs, ...addedPacks],
  };

  const validation = validateManifest(nextManifest);
  if (!validation.ok) {
    const summary = validation.errors.map((e) => `${e.path} (${e.code}): ${e.message}`).join('; ');
    throw new Error(`Synced manifest failed validation: ${summary}`);
  }

  return {
    manifestPath,
    existingPackCount: existingManifest.packs.length,
    addedPacks,
    skippedPackIds: sortedArray(skippedPackIds),
    nextManifest,
    manifestChanged: addedPacks.length > 0,
    validation,
    discovery,
  };
}

/**
 * Builds the deterministic SSOT world biome expansion catalog JSON matching
 * godot/data/wave_expansion_biome_catalog_v1.json.
 */
export async function buildBiomeExpansionCatalog(options = {}) {
  const repoRoot = path.resolve(options.repoRoot || DEFAULT_REPO_ROOT);
  const biomeRulesPath = path.resolve(
    options.biomeRulesPath || path.join(repoRoot, DEFAULT_BIOME_RULES_REL)
  );
  const registryPath = path.resolve(
    options.registryPath || path.join(repoRoot, DEFAULT_REGISTRY_REL)
  );
  const discovery = options.discovery ?? await discoverPacksOnDisk({
    repoRoot,
    packsDir: options.packsDir,
    manifestPath: options.manifestPath,
    onlyGitTracked: options.onlyGitTracked,
    strict: options.strict,
    includeRegistered: false,
  });

  const biomeRules = readJsonIfExists(biomeRulesPath);
  const canonicalSubBiomes = isPlainObject(biomeRules?.sub_biomes)
    ? Object.keys(biomeRules.sub_biomes).sort(asciiCompare)
    : [];
  const canonicalSubBiomeSet = new Set(canonicalSubBiomes);
  const biomeAliases = isPlainObject(biomeRules?.biome_aliases) ? biomeRules.biome_aliases : {};

  const fullCatalogRegistry = readJsonIfExists(registryPath);
  const registryEntryIds = new Set();
  if (isPlainObject(fullCatalogRegistry?.entries)) {
    for (const id of Object.keys(fullCatalogRegistry.entries)) {
      registryEntryIds.add(id);
    }
  }

  const bySubBiomeSets = {};
  const byPolitySets = {};
  const byDomainSets = {};
  const packsOut = {};
  const assetsOut = {};
  const registryCollisions = [];
  let linkTableCount = 0;

  const sortedPacks = [...discovery.packs].sort((a, b) => asciiCompare(a.packId, b.packId));

  for (const pack of sortedPacks) {
    const entryIdSet = new Set(pack.entryIds);
    const { linkExports, perEntry } = extractLinkTables(pack.moduleExports, entryIdSet, {
      canonicalSubBiomeSet,
      biomeAliases,
    });
    linkTableCount += linkExports.length;

    ensureSet(byDomainSets, pack.domain).add(pack.packId);
    const sortedAssetIds = sortedArray(entryIdSet);
    packsOut[pack.packId] = {
      packId: pack.packId,
      packVersion: pack.packVersion,
      domain: pack.domain,
      modulePath: pack.modulePath,
      baseClassesUsed: [...pack.baseClassesUsed],
      polityIds: [...pack.polityIds],
      assetCount: sortedAssetIds.length,
      assetIds: sortedAssetIds,
      linkExports,
    };

    const sortedEntries = [...pack.entries].sort((a, b) =>
      asciiCompare(String(a.id ?? a.assetId), String(b.id ?? b.assetId))
    );

    for (const entry of sortedEntries) {
      const assetId = String(entry.id ?? entry.assetId);
      if (registryEntryIds.has(assetId)) {
        registryCollisions.push({ assetId, packId: pack.packId });
      }

      const linked = perEntry[assetId] ?? null;
      const subBiomeSet = new Set(linked ? linked.subBiomes : []);
      addStrings(subBiomeSet, entry.biome);
      addStrings(subBiomeSet, entry.biomeIds);
      addStrings(subBiomeSet, entry.placement?.preferredBiomes);
      addStrings(subBiomeSet, entry.buildingMeta?.biomeIds);
      addStrings(subBiomeSet, entry.discoveryMeta?.biomeTags);

      const politySet = new Set(linked ? linked.polityIds : []);
      addStrings(politySet, entry.polityId);
      addStrings(politySet, entry.polityIds);
      addStrings(politySet, entry.placement?.polityId);
      addStrings(politySet, entry.equipmentMeta?.polityId);
      if (Array.isArray(entry.discoveryMeta?.cultureTags)) {
        addStrings(politySet, entry.discoveryMeta.cultureTags);
      }
      if (politySet.size === 0) {
        addStrings(politySet, pack.polityIds);
      }

      const beltIds = linked ? sortedArray(linked.beltIds) : [];
      const campTemplates = linked ? sortedArray(linked.campTemplates) : [];
      const linkSources = linked ? sortedArray(linked.linkSources) : [];
      const subBiomes = sortedArray(subBiomeSet);
      const polityIds = sortedArray(politySet);
      const primarySubBiome =
        linked?.primarySubBiome ||
        (subBiomes.find((b) => canonicalSubBiomeSet.has(b)) ?? subBiomes[0] ?? null);

      for (const biomeKey of subBiomes) {
        ensureSet(bySubBiomeSets, biomeKey).add(assetId);
      }
      for (const polityId of polityIds) {
        ensureSet(byPolitySets, polityId).add(assetId);
      }

      const tags = Array.isArray(entry.tags)
        ? sortedArray(new Set(entry.tags.filter(isNonEmptyString).map((t) => t.trim())))
        : [];
      const region =
        linked?.region ||
        (isNonEmptyString(entry.region) ? entry.region.trim() : null);
      const role =
        linked?.role ||
        (isNonEmptyString(entry.placement?.role) ? entry.placement.role.trim() : null);
      const tier =
        linked?.tier ||
        (isNonEmptyString(entry.tier) ? entry.tier.trim() : null) ||
        (typeof entry.tier === 'number' ? String(entry.tier) : null);
      const race =
        linked?.race ||
        (isNonEmptyString(entry.race) ? entry.race.trim() : null);
      const voxelSizeMeters =
        typeof entry.voxelSizeMeters === 'number'
          ? entry.voxelSizeMeters
          : (typeof entry.budget?.voxelSizeMeters === 'number' ? entry.budget.voxelSizeMeters : null);

      assetsOut[assetId] = {
        id: assetId,
        name: isNonEmptyString(entry.name) ? entry.name.trim() : assetId,
        nameEn: isNonEmptyString(entry.nameEn) ? entry.nameEn.trim() : assetId,
        packId: pack.packId,
        domain: pack.domain,
        category: entry.category,
        baseClass: entry.baseClass,
        ...(tier ? { tier } : {}),
        ...(race ? { race } : {}),
        ...(role ? { role } : {}),
        ...(region ? { region } : {}),
        ...(primarySubBiome ? { primarySubBiome } : {}),
        subBiomes,
        polityIds,
        ...(beltIds.length > 0 ? { beltIds } : {}),
        ...(campTemplates.length > 0 ? { campTemplates } : {}),
        tags,
        ...(voxelSizeMeters !== null ? { voxelSizeMeters } : {}),
        bounds: {
          min: {
            x: entry.bounds.min.x,
            y: entry.bounds.min.y,
            z: entry.bounds.min.z,
          },
          max: {
            x: entry.bounds.max.x,
            y: entry.bounds.max.y,
            z: entry.bounds.max.z,
          },
        },
        ...(linkSources.length > 0 ? { linkSources } : {}),
      };
    }
  }

  const bySubBiome = sortedObjectFromSets(bySubBiomeSets);
  const byPolity = sortedObjectFromSets(byPolitySets);
  const byDomain = sortedObjectFromSets(byDomainSets);
  const canonicalCovered = canonicalSubBiomes.filter((sb) => Array.isArray(bySubBiome[sb]) && bySubBiome[sb].length > 0);

  const catalog = {
    schemaVersion: CATALOG_SCHEMA_VERSION,
    catalogId: CATALOG_ID,
    contractVersion: CONTRACT_VERSION,
    canonicalSubBiomes,
    summary: {
      packCount: sortedPacks.length,
      assetCount: Object.keys(assetsOut).length,
      subBiomeCount: Object.keys(bySubBiome).length,
      canonicalSubBiomeCoverageCount: canonicalCovered.length,
      polityCount: Object.keys(byPolity).length,
      domainCount: Object.keys(byDomain).length,
      linkTableCount,
      registryCollisionCount: registryCollisions.length,
    },
    by_sub_biome: bySubBiome,
    by_polity: byPolity,
    by_domain: byDomain,
    packs: packsOut,
    assets: assetsOut,
    ...(registryCollisions.length > 0
      ? {
          registryCollisions: registryCollisions.sort((a, b) =>
            asciiCompare(`${a.packId}:${a.assetId}`, `${b.packId}:${b.assetId}`)
          ),
        }
      : {}),
  };

  const hygiene = validateTextHygiene(catalog, CATALOG_ID);
  if (!hygiene.ok) {
    const first = hygiene.errors[0];
    throw new Error(`Text hygiene violation in catalog at ${first.path}: ${first.message}`);
  }

  return catalog;
}

/**
 * Applies a manifest sync plan and optional biome expansion catalog to disk.
 * When dryRun is true, computes exact diffs without writing any files.
 */
export function applySyncPlan(plan, options = {}) {
  const manifestPlan = plan?.manifestPlan ?? plan;
  const catalog = options.catalog ?? plan?.catalog ?? null;
  const manifestPath = path.resolve(
    options.manifestPath || manifestPlan?.manifestPath || path.join(DEFAULT_REPO_ROOT, DEFAULT_MANIFEST_REL)
  );
  const catalogPath = options.catalogPath
    ? path.resolve(options.catalogPath)
    : (plan?.catalogPath
        ? path.resolve(plan.catalogPath)
        : path.join(DEFAULT_REPO_ROOT, DEFAULT_CATALOG_OUT_REL));
  const dryRun = Boolean(options.dryRun);

  if (!manifestPlan?.nextManifest) {
    throw new Error('applySyncPlan requires a sync plan containing nextManifest');
  }

  const nextManifestText = serializeJson(manifestPlan.nextManifest);
  const prevManifestText = fs.existsSync(manifestPath) ? fs.readFileSync(manifestPath, 'utf8') : null;
  const manifestChanged = prevManifestText !== nextManifestText;

  let catalogChanged = false;
  let nextCatalogText = null;
  if (catalog !== null) {
    nextCatalogText = serializeJson(catalog);
    const prevCatalogText = fs.existsSync(catalogPath) ? fs.readFileSync(catalogPath, 'utf8') : null;
    catalogChanged = prevCatalogText !== nextCatalogText;
  }

  let manifestWritten = false;
  let catalogWritten = false;

  if (!dryRun) {
    if (manifestChanged) {
      fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
      fs.writeFileSync(manifestPath, nextManifestText, 'utf8');
      manifestWritten = true;
    }
    if (nextCatalogText !== null && catalogChanged) {
      fs.mkdirSync(path.dirname(catalogPath), { recursive: true });
      fs.writeFileSync(catalogPath, nextCatalogText, 'utf8');
      catalogWritten = true;
    }
  }

  return {
    manifestPath,
    catalogPath: nextCatalogText !== null ? catalogPath : null,
    manifestChanged,
    catalogChanged,
    manifestWritten,
    catalogWritten,
    dryRun,
  };
}

function buildAuditReport({ discovery, manifestPlan, catalog, manifestPath, catalogPath }) {
  const prevCatalogText = fs.existsSync(catalogPath) ? fs.readFileSync(catalogPath, 'utf8') : null;
  const nextCatalogText = serializeJson(catalog);
  const prevManifestText = fs.existsSync(manifestPath) ? fs.readFileSync(manifestPath, 'utf8') : null;
  const nextManifestText = serializeJson(manifestPlan.nextManifest);

  return {
    mode: 'audit',
    onlyGitTracked: discovery.onlyGitTracked,
    strict: discovery.strict,
    manifestPath,
    catalogPath,
    manifestPackCount: discovery.manifestPackCount,
    candidatePacksOnDisk: discovery.candidateCount,
    alreadyRegisteredPacks: discovery.alreadyRegisteredCount,
    validUnregisteredPacks: discovery.packs.length,
    totalDiscoveredEntries: discovery.totalDiscoveredEntries,
    importErrorCount: discovery.importErrors.length,
    validationErrorCount: discovery.validationErrors.length,
    duplicatePackIdCount: discovery.duplicatePackIds.length,
    duplicateAssetIdCount: discovery.duplicateAssetIds.length,
    manifestStale: prevManifestText !== nextManifestText,
    catalogStale: prevCatalogText !== nextCatalogText,
    catalogSummary: catalog.summary,
    importErrors: discovery.importErrors,
    validationErrors: discovery.validationErrors,
    duplicatePackIds: discovery.duplicatePackIds,
    duplicateAssetIds: discovery.duplicateAssetIds,
    registryCollisions: catalog.registryCollisions ?? [],
    packsToAdd: manifestPlan.addedPacks.map((p) => ({
      packId: p.packId,
      domain: p.domain,
      modulePath: p.modulePath,
    })),
  };
}

function printHumanSummary(report, mode, applyResult) {
  console.log(
    `[sync-wave-packs] mode=${mode} trackedOnly=${report.onlyGitTracked} ` +
      `manifest=${report.manifestPackCount} alreadyRegistered=${report.alreadyRegisteredPacks} ` +
      `validNew=${report.validUnregisteredPacks} entries=${report.totalDiscoveredEntries}`
  );
  console.log(
    `[sync-wave-packs] coverage: subBiomes=${report.catalogSummary.subBiomeCount} ` +
      `(${report.catalogSummary.canonicalSubBiomeCoverageCount}/12 canonical) ` +
      `polities=${report.catalogSummary.polityCount} domains=${report.catalogSummary.domainCount} ` +
      `linkTables=${report.catalogSummary.linkTableCount}`
  );
  console.log(
    `[sync-wave-packs] health: importErrors=${report.importErrorCount} ` +
      `validationErrors=${report.validationErrorCount} dupPacks=${report.duplicatePackIdCount} ` +
      `dupAssets=${report.duplicateAssetIdCount} registryCollisions=${report.registryCollisions.length}`
  );
  if (report.validationErrors.length > 0) {
    console.log('[sync-wave-packs] skipped invalid packs:');
    for (const item of report.validationErrors) {
      const codes = item.sampleErrors.map((e) => `${e.path}:${e.code}`).join(', ');
      console.log(`  - ${item.relPath} (${item.packId ?? 'no_pack_id'}): ${codes}`);
    }
  }
  if (report.importErrors.length > 0) {
    console.log('[sync-wave-packs] import errors:');
    for (const item of report.importErrors) {
      console.log(`  - ${item.relPath}: ${item.message}`);
    }
  }
  if (applyResult) {
    console.log(
      `[sync-wave-packs] manifestChanged=${applyResult.manifestChanged} written=${applyResult.manifestWritten} ` +
        `catalogChanged=${applyResult.catalogChanged} written=${applyResult.catalogWritten}`
    );
  } else {
    console.log(
      `[sync-wave-packs] stale: manifest=${report.manifestStale} catalog=${report.catalogStale}`
    );
  }
}

async function main() {
  const { values } = parseArgs({
    options: {
      audit: { type: 'boolean', default: false },
      check: { type: 'boolean', default: false },
      write: { type: 'boolean', default: false },
      'only-git-tracked': { type: 'boolean', default: false },
      strict: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
      root: { type: 'string', default: DEFAULT_REPO_ROOT },
      manifest: { type: 'string' },
      out: { type: 'string' },
      'biome-rules': { type: 'string' },
      registry: { type: 'string' },
    },
  });

  const repoRoot = path.resolve(values.root);
  const manifestPath = path.resolve(values.manifest || path.join(repoRoot, DEFAULT_MANIFEST_REL));
  const catalogPath = path.resolve(values.out || path.join(repoRoot, DEFAULT_CATALOG_OUT_REL));
  const biomeRulesPath = path.resolve(
    values['biome-rules'] || path.join(repoRoot, DEFAULT_BIOME_RULES_REL)
  );
  const registryPath = path.resolve(values.registry || path.join(repoRoot, DEFAULT_REGISTRY_REL));
  const onlyGitTracked = Boolean(values['only-git-tracked']);
  const strict = Boolean(values.strict);

  const mode = values.write ? 'write' : (values.check ? 'check' : 'audit');
  const existingCatalog = readJsonIfExists(catalogPath);
  const forceIncludePackIds = isPlainObject(existingCatalog?.packs)
    ? new Set(Object.keys(existingCatalog.packs))
    : new Set();

  const discovery = await discoverPacksOnDisk({
    repoRoot,
    manifestPath,
    onlyGitTracked,
    strict,
    includeRegistered: false,
    forceIncludePackIds,
  });
  const manifestPlan = await buildManifestSyncPlan({
    repoRoot,
    manifestPath,
    discovery,
    onlyGitTracked,
    strict,
  });
  const catalog = await buildBiomeExpansionCatalog({
    repoRoot,
    biomeRulesPath,
    registryPath,
    discovery,
    onlyGitTracked,
    strict,
  });

  const report = buildAuditReport({
    discovery,
    manifestPlan,
    catalog,
    manifestPath,
    catalogPath,
  });

  let applyResult = null;
  if (mode === 'write') {
    applyResult = applySyncPlan(
      { manifestPlan, catalog, catalogPath },
      { manifestPath, catalogPath, dryRun: false }
    );
  }

  if (values.json) {
    process.stdout.write(`${JSON.stringify({ ...report, mode, applyResult }, null, 2)}\n`);
  } else {
    printHumanSummary(report, mode, applyResult);
  }

  if (mode === 'check' && (report.manifestStale || report.catalogStale)) {
    process.exitCode = 1;
  } else if (
    strict &&
    (report.importErrorCount > 0 ||
      report.validationErrorCount > 0 ||
      report.duplicatePackIdCount > 0 ||
      report.duplicateAssetIdCount > 0)
  ) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(`[sync-wave-packs] ERROR: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  });
}
