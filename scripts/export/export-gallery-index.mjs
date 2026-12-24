/**
 * @file scripts/export/export-gallery-index.mjs
 * Seat 404A: Emits lightweight gallery index, on-demand per-item detail JSON,
 * root-relative URLs, SHA-256 integrity table, and strict 404 route resolution.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { galleryQualityExclusions } from '../../src/dev/showcase/ShowcaseWorldTags.js';
import { readGalleryWorldTags } from '../build/gallery-world-tags.mjs';
import { readQualityFindings } from './world-bake/routes.mjs';
import {
  DEFAULT_WEB_BUDGET,
  sha256Hex,
  isRootRelativeUrl,
  resolveGalleryUrl,
  selectWebAsset,
  computeTrafficBudget,
} from './lib/web-lod.mjs';

export const GALLERY_SCHEMA_VERSION = '404a.v1';
const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));

export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => canonicalJson(v)).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
}

/**
 * Deterministic sample desktop baked catalog used by tests and self-checks.
 */
export function buildSampleDesktopCatalog() {
  return [
    {
      id: 'la01_watchtower',
      displayNames: { 'zh-CN': '烬望守望塔', 'en-US': 'Ember Watchtower' },
      chineseKey: '烬望守望塔',
      category: 'building',
      variants: ['default', 'winter_snow'],
      parts: ['stone_base', 'timber_deck', 'beacon_brazier', 'front_door_hinge'],
      actions: ['idle', 'beacon_ignite', 'door_open'],
      sockets: ['sock_front_door', 'sock_roof_beacon'],
      metaUrl: 'meta/la01_watchtower.meta.json',
      metaHash: sha256Hex('meta:la01_watchtower:v1'),
      lods: {
        lod0: {
          glbUrl: 'baked/la01_watchtower.lod0.glb',
          contentHash: sha256Hex('glb:la01_watchtower:lod0'),
          bytes: 2800000,
          triangles: 145000,
        },
        lod1: {
          glbUrl: 'baked/la01_watchtower.lod1.glb',
          contentHash: sha256Hex('glb:la01_watchtower:lod1'),
          bytes: 420000,
          triangles: 24000,
        },
      },
    },
    {
      id: 'cr02_cinder_stag',
      displayNames: { 'zh-CN': '烬角鹿', 'en-US': 'Cinder Stag' },
      chineseKey: '烬角鹿',
      category: 'creature',
      variants: ['default', 'ash_mane'],
      parts: ['body_core', 'antler_crown', 'foreleg_l', 'foreleg_r'],
      actions: ['idle', 'trot', 'charge', 'roar'],
      sockets: ['sock_saddle', 'sock_antler_glow'],
      metaUrl: 'meta/cr02_cinder_stag.meta.json',
      metaHash: sha256Hex('meta:cr02_cinder_stag:v1'),
      lods: {
        // Only heavy LOD0 baked -> forces web-derived GLB with parentHash
        lod0: {
          glbUrl: 'baked/cr02_cinder_stag.lod0.glb',
          contentHash: sha256Hex('glb:cr02_cinder_stag:lod0'),
          bytes: 3200000,
          triangles: 180000,
        },
      },
    },
    {
      id: 'pr03_hearth_kettle',
      displayNames: { 'zh-CN': '铁炉铜壶', 'en-US': 'Hearth Copper Kettle' },
      chineseKey: '铁炉铜壶',
      category: 'prop',
      variants: ['default'],
      parts: ['kettle_body', 'spout', 'lid_hinge'],
      actions: ['idle', 'pour'],
      sockets: ['sock_handle', 'sock_spout'],
      metaUrl: 'meta/pr03_hearth_kettle.meta.json',
      metaHash: sha256Hex('meta:pr03_hearth_kettle:v1'),
      lods: {
        lod0: {
          glbUrl: 'baked/pr03_hearth_kettle.lod0.glb',
          contentHash: sha256Hex('glb:pr03_hearth_kettle:lod0'),
          bytes: 190000,
          triangles: 12000,
        },
        lod1: {
          glbUrl: 'baked/pr03_hearth_kettle.lod1.glb',
          contentHash: sha256Hex('glb:pr03_hearth_kettle:lod1'),
          bytes: 64000,
          triangles: 3800,
        },
      },
    },
  ];
}

/**
 * Blueprint §3.5 404A entry point:
 * emit_gallery(root, locale, budget, options)
 * Generates lightweight index, on-demand details, root-relative URLs,
 * SHA-256 content hashes, integrity table, and separate traffic metering.
 */
export function emit_gallery(root = '.', locale = 'zh-CN', budget = DEFAULT_WEB_BUDGET, options = {}) {
  const catalog = Array.isArray(options.catalog) ? options.catalog : buildSampleDesktopCatalog();
  const pageSize = Math.max(1, Number(options.pageSize || 24));
  const writeToDisk = Boolean(options.writeToDisk);
  const worldTagsById = options.worldTagsById ?? readGalleryWorldTags(REPO_ROOT);
  const nonStandardIds = galleryQualityExclusions(worldTagsById, readQualityFindings().keys());

  const indexEntries = [];
  const details = {};
  const integrityFiles = {};
  const aliasToId = {};

  for (const entry of catalog) {
    const webAsset = selectWebAsset(entry, budget);
    const title = entry.displayNames?.[locale] || entry.displayNames?.['zh-CN'] || entry.id;
    const worldTags = worldTagsById.get(entry.id) ?? null;
    const nonStandard = entry.nonStandard === true || entry.qualityStandard === false || nonStandardIds.has(entry.id);
    const detailUrl = `details/${entry.id}.json`;
    if (!isRootRelativeUrl(detailUrl)) {
      throw new Error(`Invalid detailUrl: ${detailUrl}`);
    }

    const detailPayload = {
      schemaVersion: GALLERY_SCHEMA_VERSION,
      id: entry.id,
      locale,
      title,
      chineseKey: entry.chineseKey || entry.displayNames?.['zh-CN'] || entry.id,
      category: worldTags?.category ?? (entry.category || 'asset'),
      ...(worldTags && { worldTags }),
      ...(nonStandard && { nonStandard }),
      variants: Array.isArray(entry.variants) && entry.variants.length > 0 ? [...entry.variants] : ['default'],
      parts: Array.isArray(entry.parts) ? [...entry.parts] : [],
      actions: Array.isArray(entry.actions) ? [...entry.actions] : [],
      sockets: Array.isArray(entry.sockets) ? [...entry.sockets] : [],
      glb: {
        url: webAsset.glbUrl,
        tier: webAsset.tier,
        sharedWithDesktop: webAsset.sharedWithDesktop,
        derived: webAsset.derived,
        parentHash: webAsset.parentHash,
        contentHash: webAsset.contentHash,
        bytes: webAsset.bytes,
        triangles: webAsset.triangles,
      },
      meta: {
        url: webAsset.metaUrl,
        contentHash: webAsset.metaHash,
      },
    };

    const detailJson = canonicalJson(detailPayload);
    const detailHash = sha256Hex(detailJson);
    const detailBytes = Buffer.byteLength(detailJson, 'utf8');

    details[detailUrl] = detailPayload;
    integrityFiles[detailUrl] = { hash: detailHash, bytes: detailBytes, parentHash: null };
    integrityFiles[webAsset.glbUrl] = {
      hash: webAsset.contentHash,
      bytes: webAsset.bytes,
      parentHash: webAsset.parentHash,
    };
    integrityFiles[webAsset.metaUrl] = {
      hash: webAsset.metaHash,
      bytes: Number(entry.metaBytes || 512),
      parentHash: null,
    };

    indexEntries.push({
      id: entry.id,
      title,
      chineseKey: detailPayload.chineseKey,
      category: detailPayload.category,
      ...(worldTags && { worldTags }),
      ...(nonStandard && { nonStandard }),
      variants: detailPayload.variants,
      detailUrl,
      detailHash,
      detailBytes,
      glbUrl: webAsset.glbUrl,
      glbHash: webAsset.contentHash,
      glbBytes: webAsset.bytes,
      sharedWithDesktop: webAsset.sharedWithDesktop,
      derived: webAsset.derived,
      parentHash: webAsset.parentHash,
    });

    aliasToId[entry.id] = entry.id;
    if (detailPayload.chineseKey) {
      aliasToId[detailPayload.chineseKey] = entry.id;
    }
  }

  const totalPages = Math.max(1, Math.ceil(indexEntries.length / pageSize));
  const indexUrl = `index.${locale}.json`;
  const indexPayload = {
    schemaVersion: GALLERY_SCHEMA_VERSION,
    locale,
    rootRelBase: './',
    pageSize,
    totalPages,
    totalEntries: indexEntries.length,
    eagerPackImportForbidden: true,
    entries: indexEntries,
    aliasToId,
  };

  const indexJson = canonicalJson(indexPayload);
  const indexHash = sha256Hex(indexJson);
  const indexBytes = Buffer.byteLength(indexJson, 'utf8');
  integrityFiles[indexUrl] = { hash: indexHash, bytes: indexBytes, parentHash: null };

  const rootHash = sha256Hex(canonicalJson(integrityFiles));
  const integrity = {
    schemaVersion: GALLERY_SCHEMA_VERSION,
    algorithm: 'sha256',
    rootHash,
    indexUrl,
    files: integrityFiles,
  };

  // First item traffic = first entry detail JSON + its GLB + its meta (metered separately from indexBytes!)
  const firstEntry = indexEntries[0] || null;
  const firstItemBytes = firstEntry
    ? firstEntry.detailBytes + firstEntry.glbBytes + (integrityFiles[details[firstEntry.detailUrl].meta.url]?.bytes || 0)
    : 0;
  const traffic = computeTrafficBudget(indexBytes, firstItemBytes, budget);

  if (writeToDisk && root) {
    const absRoot = path.resolve(root);
    fs.mkdirSync(path.join(absRoot, 'details'), { recursive: true });
    fs.writeFileSync(path.join(absRoot, indexUrl), indexJson, 'utf8');
    fs.writeFileSync(path.join(absRoot, 'integrity.json'), canonicalJson(integrity), 'utf8');
    for (const [relUrl, payload] of Object.entries(details)) {
      fs.writeFileSync(path.join(absRoot, relUrl), canonicalJson(payload), 'utf8');
    }
  }

  return {
    schemaVersion: GALLERY_SCHEMA_VERSION,
    root: String(root),
    locale,
    indexUrl,
    indexHash,
    index: indexPayload,
    details,
    integrity,
    traffic,
  };
}

export const emitGallery = emit_gallery;

/**
 * Strict gallery route resolver:
 * Missing page, missing entry, or unknown variant MUST return 404 with
 * redirectTarget = null (NEVER silently redirect to another item or page).
 */
export function resolveGalleryRoute(galleryBundle, request = {}, options = {}) {
  const basePath = options.basePath ?? './';
  const index = galleryBundle?.index;
  const details = galleryBundle?.details || {};

  if (!index || !Array.isArray(index.entries)) {
    return { ok: false, status: 404, reason: 'missing_index', redirectTarget: null };
  }

  if (request.page !== undefined) {
    const page = Number(request.page);
    if (!Number.isInteger(page) || page < 1 || page > index.totalPages) {
      return {
        ok: false,
        status: 404,
        reason: 'missing_page',
        requestedPage: request.page,
        totalPages: index.totalPages,
        redirectTarget: null,
      };
    }
    const start = (page - 1) * index.pageSize;
    const pageEntries = index.entries.slice(start, start + index.pageSize);
    return {
      ok: true,
      status: 200,
      page,
      totalPages: index.totalPages,
      entries: pageEntries,
      indexResolvedUrl: resolveGalleryUrl(galleryBundle.indexUrl, basePath),
    };
  }

  const rawKey = String(request.id ?? request.key ?? '');
  const canonicalId = index.aliasToId?.[rawKey] || rawKey;
  const entry = index.entries.find((e) => e.id === canonicalId);
  if (!entry) {
    return {
      ok: false,
      status: 404,
      reason: 'missing_entry',
      requestedKey: rawKey,
      redirectTarget: null,
    };
  }

  const requestedVariant = request.variant ?? null;
  if (requestedVariant !== null && !entry.variants.includes(requestedVariant)) {
    return {
      ok: false,
      status: 404,
      reason: 'unknown_variant',
      entryId: entry.id,
      requestedVariant,
      availableVariants: [...entry.variants],
      redirectTarget: null,
    };
  }

  const detail = details[entry.detailUrl];
  if (!detail) {
    return {
      ok: false,
      status: 404,
      reason: 'missing_detail_payload',
      entryId: entry.id,
      redirectTarget: null,
    };
  }

  return {
    ok: true,
    status: 200,
    entryId: entry.id,
    variant: requestedVariant || entry.variants[0],
    detailUrl: resolveGalleryUrl(entry.detailUrl, basePath),
    glbUrl: resolveGalleryUrl(detail.glb.url, basePath),
    metaUrl: resolveGalleryUrl(detail.meta.url, basePath),
    detail,
  };
}

/**
 * Compute deterministic content-hash cache invalidation diff between two integrity tables.
 */
export function invalidateGalleryCache(prevIntegrity, nextIntegrity) {
  const prevFiles = prevIntegrity?.files || {};
  const nextFiles = nextIntegrity?.files || {};
  const invalidatedPaths = [];
  const unchangedPaths = [];
  const addedPaths = [];
  const removedPaths = [];

  for (const [relPath, nextMeta] of Object.entries(nextFiles)) {
    if (!Object.prototype.hasOwnProperty.call(prevFiles, relPath)) {
      addedPaths.push(relPath);
    } else if (prevFiles[relPath].hash !== nextMeta.hash) {
      invalidatedPaths.push(relPath);
    } else {
      unchangedPaths.push(relPath);
    }
  }
  for (const relPath of Object.keys(prevFiles)) {
    if (!Object.prototype.hasOwnProperty.call(nextFiles, relPath)) {
      removedPaths.push(relPath);
    }
  }

  invalidatedPaths.sort();
  unchangedPaths.sort();
  addedPaths.sort();
  removedPaths.sort();

  return {
    rootHashChanged: prevIntegrity?.rootHash !== nextIntegrity?.rootHash,
    invalidatedPaths,
    unchangedPaths,
    addedPaths,
    removedPaths,
  };
}
