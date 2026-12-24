/**
 * @file src/dev/showcase/CatalogIndexClient.js
 * Client-side decoder and CacheStorage-backed fetcher for the compact,
 * content-hashed showcase catalog index emitted by `showcaseIndexesPlugin()`.
 * Hydrates 2,697+ lightweight catalog items in a few milliseconds with zero
 * eager imports of the 104+ Track C pack JS chunks.
 */

import {
  CAPABILITY_FLAGS,
  PREVIEW_CAPABILITY_SCHEMA_VERSION,
  capabilitiesFromFlags,
  formatPackDisplayName,
} from './PreviewCapabilities.js';
import { projectShowcaseWorldTags } from './ShowcaseWorldTags.js';

export const TIER_BY_CODE = Object.freeze(['v1_legacy', 'v2_sculpted', 'v3_mastercraft']);
export const CATALOG_INDEX_CACHE_PREFIX = 'showcase-catalog-index-';
export const CATALOG_INDEX_SCHEMA_VERSION = PREVIEW_CAPABILITY_SCHEMA_VERSION;

export function isNonStandardAsset(item) {
  if (!item || typeof item !== 'object') return false;
  return item.qualityStandard === false || item.nonStandard === true;
}

export function inspectCatalogIndexPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return Object.freeze({ ok: false, reason: 'invalid_payload', version: null, expectedVersion: CATALOG_INDEX_SCHEMA_VERSION });
  }
  if (payload.v !== CATALOG_INDEX_SCHEMA_VERSION) {
    return Object.freeze({
      ok: false,
      reason: 'stale_schema',
      version: payload.v ?? null,
      expectedVersion: CATALOG_INDEX_SCHEMA_VERSION,
    });
  }
  if (!Array.isArray(payload.packs) || !Array.isArray(payload.entries) || !Array.isArray(payload.systems)) {
    return Object.freeze({ ok: false, reason: 'invalid_payload', version: payload.v, expectedVersion: CATALOG_INDEX_SCHEMA_VERSION });
  }
  if (Object.hasOwn(payload, 'worldTags') && (!Array.isArray(payload.worldTags) ||
      payload.worldTagAudit?.total !== payload.entries.length || payload.entries.some((row) =>
        !Array.isArray(row) || !Number.isInteger(row[9]) || !payload.worldTags[row[9]],
      ))) {
    return Object.freeze({ ok: false, reason: 'invalid_world_tags', version: payload.v, expectedVersion: CATALOG_INDEX_SCHEMA_VERSION });
  }
  return Object.freeze({ ok: true, version: payload.v, expectedVersion: CATALOG_INDEX_SCHEMA_VERSION });
}

export function isCatalogIndexCurrent(payload) {
  return inspectCatalogIndexPayload(payload).ok;
}

export function readCatalogIndexMeta(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || typeof doc.querySelector !== 'function') return null;
  const url = doc.querySelector('meta[name="cc-catalog-index"]')?.getAttribute('content')?.trim() || '';
  if (!url) return null;
  const hash = doc.querySelector('meta[name="cc-catalog-hash"]')?.getAttribute('content')?.trim() || '';
  return { url, hash };
}

export function resolveCatalogIndexUrl(rawUrl, baseHref = null) {
  if (!rawUrl) return null;
  const base = baseHref || (typeof window !== 'undefined' ? window.location?.href : null);
  if (base) {
    try {
      return new URL(rawUrl, base).href;
    } catch {
      return rawUrl;
    }
  }
  return rawUrl;
}

/**
 * Decode a compact `showcase-catalog-index` JSON payload into lightweight
 * `AssetMuseumViewer` catalog records.
 *
 * Each item has `_hydrated: false` and `pack: null` until its owning pack JS
 * chunk is lazily loaded via `readDescriptor()`.
 *
 * @param {object} payload
 * @param {Array<object>} manifestEntries Filtered `packSources()` records (already narrowed by `?onlyPack=` if set)
 */
export function decodeCatalogIndex(payload, manifestEntries = []) {
  if (!isCatalogIndexCurrent(payload)) {
    return null;
  }

  const domains = Array.isArray(payload.domains) ? payload.domains : [];
  const categories = Array.isArray(payload.categories) ? payload.categories : [];
  const tagTable = Array.isArray(payload.tags) ? payload.tags : [];
  const systems = payload.systems;
  const rawPacks = payload.packs;
  const rawEntries = payload.entries;
  let worldTagTable;
  try {
    worldTagTable = payload.worldTags?.map(projectShowcaseWorldTags) ?? [];
  } catch {
    return null;
  }
  const nonStandardSet =
    Array.isArray(payload.nonStandard) && payload.nonStandard.length > 0
      ? new Set(payload.nonStandard)
      : null;

  const manifestByPackId = new Map();
  for (let i = 0; i < manifestEntries.length; i += 1) {
    const rec = manifestEntries[i];
    if (rec?.packId) manifestByPackId.set(rec.packId, rec);
  }
  const hasManifestFilter = manifestEntries.length > 0;

  // Map raw pack index -> resolved pack descriptor (or null when excluded by onlyPack).
  const packMetaByIdx = new Array(rawPacks.length);
  const matchedPackIds = new Set();
  for (let i = 0; i < rawPacks.length; i += 1) {
    const row = rawPacks[i];
    if (!Array.isArray(row) || row.length < 2) continue;
    const packId = String(row[0] || '');
    const domain = String(domains[row[1]] || '');
    const manifestRec = manifestByPackId.get(packId) || null;
    if (hasManifestFilter && !manifestRec) {
      packMetaByIdx[i] = null;
      continue;
    }
    matchedPackIds.add(packId);
    packMetaByIdx[i] = {
      packId,
      packDisplayName: formatPackDisplayName(packId),
      domain: manifestRec?.domain || domain,
      manifestRec,
    };
  }

  const items = [];
  let v1Count = 0;
  let v2Count = 0;
  let v3Count = 0;
  let liveWeatherCount = 0;
  let dualVariantCount = 0;
  let hiddenReplacementCount = 0;
  let visibleEntryCount = 0;
  let nonStandardCount = 0;
  let standardCount = 0;

  for (let i = 0; i < rawEntries.length; i += 1) {
    const tuple = rawEntries[i];
    if (!Array.isArray(tuple) || tuple.length < 7) continue;
    const packMeta = packMetaByIdx[tuple[0]];
    if (!packMeta) continue;

    const id = String(tuple[1] || '');
    const name = tuple[2] ? String(tuple[2]) : id;
    const nameEn = tuple[3] ? String(tuple[3]) : '';
    const catIdx = tuple[4];
    const category = catIdx >= 0 && catIdx < categories.length ? String(categories[catIdx]) : '';
    const tierCode = tuple[5] === 2 ? 2 : tuple[5] === 1 ? 1 : 0;
    const craftTier = TIER_BY_CODE[tierCode];
    const flags = Number(tuple[6]) | 0;
    const hasBakedAO = (flags & CAPABILITY_FLAGS.HAS_BAKED_AO) !== 0;
    const hasBuildVisual = (flags & CAPABILITY_FLAGS.HAS_BUILD_VISUAL) !== 0;
    const sysIdx = tuple.length >= 9 && Number.isInteger(tuple[8]) ? tuple[8] : -1;
    const replacementSystem = sysIdx >= 0 && sysIdx < systems.length ? String(systems[sysIdx]) : null;
    const cap = capabilitiesFromFlags(flags, replacementSystem);

    if (tierCode === 2) v3Count += 1;
    else if (tierCode === 1) v2Count += 1;
    else v1Count += 1;

    if (cap.hasLiveWeather) liveWeatherCount += 1;
    if (cap.hasDualVariant) dualVariantCount += 1;
    if (cap.hiddenByDefault) hiddenReplacementCount += 1;
    else visibleEntryCount += 1;

    const nonStandard = Boolean(nonStandardSet && nonStandardSet.has(i));
    const qualityStandard = !nonStandard;
    if (nonStandard) nonStandardCount += 1;
    else standardCount += 1;

    const rawTagIds = tuple[7];
    let tags = [];
    let tagsText = '';
    if (Array.isArray(rawTagIds) && rawTagIds.length > 0) {
      tags = new Array(rawTagIds.length);
      for (let t = 0; t < rawTagIds.length; t += 1) {
        tags[t] = String(tagTable[rawTagIds[t]] || '');
      }
      tagsText = tags.join(' ');
    }

    const searchText = `${name} ${nameEn} ${id} ${packMeta.packId} ${packMeta.packDisplayName} ${category} ${tagsText}`.toLowerCase();

    items.push({
      packId: packMeta.packId,
      packDisplayName: packMeta.packDisplayName,
      domain: packMeta.domain,
      worldTags: worldTagTable[tuple[9]] ?? null,
      pack: null,
      manifestRec: packMeta.manifestRec,
      entry: {
        id,
        name,
        nameEn,
        category,
        craftTier,
        hasBakedAO,
        tags,
        _isIndexStub: true,
        _hasBuildVisual: hasBuildVisual,
        hasDualVariant: cap.hasDualVariant,
      },
      craftTier,
      hasBakedAO,
      hasBuildVisual,
      capabilityFlags: cap.flags,
      capabilities: cap.list,
      replacementSystem: cap.replacementSystem,
      hasLiveWeather: cap.hasLiveWeather,
      hasDualVariant: cap.hasDualVariant,
      hiddenByDefault: cap.hiddenByDefault,
      qualityStandard,
      nonStandard,
      searchText,
      _hydrated: false,
    });
  }

  return {
    items,
    schemaVersion: payload.v,
    hasWorldTags: Array.isArray(payload.worldTags),
    probed: Boolean(payload.probed),
    matchedPackCount: matchedPackIds.size,
    tierCounts: { v1_legacy: v1Count, v2_sculpted: v2Count, v3_mastercraft: v3Count },
    visibilityCounts: {
      visible: visibleEntryCount,
      liveWeather: liveWeatherCount,
      hiddenReplacement: hiddenReplacementCount,
    },
    qualityCounts: {
      standard: standardCount,
      nonStandard: nonStandardCount,
    },
    dualVariantCount,
  };
}

/**
 * Fetch and decode the prebuilt catalog index if `<meta name="cc-catalog-index">`
 * is present. Uses `ShowcaseCacheManager.fetchCachedJson` when provided so repeat
 * visits read directly from CacheStorage and stale hashed indexes are purged.
 */
export async function loadPrebuiltCatalogIndex({
  manifestEntries = [],
  cache = null,
  doc = typeof document !== 'undefined' ? document : null,
  baseHref = null,
} = {}) {
  const meta = readCatalogIndexMeta(doc);
  if (!meta) return null;
  const resolvedUrl = resolveCatalogIndexUrl(meta.url, baseHref);
  if (!resolvedUrl) return null;

  const isHashed = Boolean(meta.hash) && resolvedUrl.includes(CATALOG_INDEX_CACHE_PREFIX);
  let payload = null;
  let usedCache = false;
  if (isHashed && cache && typeof cache.fetchCachedJson === 'function') {
    usedCache = true;
    payload = await cache.fetchCachedJson(resolvedUrl, {
      prunePrefix: CATALOG_INDEX_CACHE_PREFIX,
      fetchOptions: { credentials: 'same-origin' },
    });
  } else {
    const resp = await fetch(resolvedUrl, { credentials: 'same-origin' });
    if (!resp.ok) {
      throw new Error(`Failed to fetch showcase catalog index (${resp.status})`);
    }
    payload = await resp.json();
  }

  let revalidated = false;
  let decoded = decodeCatalogIndex(payload, manifestEntries);
  if (!decoded && usedCache) {
    if (typeof cache.pruneCacheEntriesByPrefix === 'function') {
      await cache.pruneCacheEntriesByPrefix(CATALOG_INDEX_CACHE_PREFIX);
    }
    const freshResp = await fetch(resolvedUrl, { credentials: 'same-origin', cache: 'no-store' });
    if (freshResp.ok) {
      payload = await freshResp.json();
      decoded = decodeCatalogIndex(payload, manifestEntries);
      revalidated = Boolean(decoded);
    }
  }
  if (!decoded) return null;
  return {
    ...decoded,
    url: resolvedUrl,
    hash: meta.hash || '',
    revalidated,
  };
}
