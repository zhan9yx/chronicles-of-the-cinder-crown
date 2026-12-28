/**
 * @file scripts/build/showcase-index.mjs
 * Build-time (and optional Vite dev-server) generator for lightweight showcase
 * metadata indexes:
 *   1. `showcase-catalog-index-<hash>.json` for `asset-viewer.html`
 *      (all enabled Track C packs + entries, pre-probed craft tiers, interned
 *       domain/category/tag tables, zero browser eager imports of 104+ packs).
 *   2. Compact portal metrics for `preview-portal.html` (`index.html`)
 *      (pack/domain/entry/v3/story/codex/bible counts without bundling markdown
 *       or world registry JSON).
 *   3. Compact chronicle index for `world-chronicle.html`
 *      (story & world-bible directory metadata + resolved codex term links +
 *       codex count, so every `.md` and the 301-card registry load on demand).
 *
 * Uses exact transitive relative-import SHA-256 caching under
 * `node_modules/.cache/cc-showcase-index` plus a bounded LPT work-stealing
 * `worker_threads` pool so cold builds overlap cleanly with Vite bundling and
 * incremental builds finish in tens of milliseconds while automatically picking
 * up any added/updated pack or entry on every run.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Worker } from 'node:worker_threads';
import { PackRegistry } from '../../src/content/packs/PackRegistry.js';
import { createWorldRegistry } from '../../src/domain/world/WorldRegistry.js';
import {
  CAPABILITY_FLAGS,
  PREVIEW_CAPABILITY_SCHEMA_VERSION,
  classifyEntryCapabilities,
} from '../../src/dev/showcase/PreviewCapabilities.js';
import { galleryQualityExclusions } from '../../src/dev/showcase/ShowcaseWorldTags.js';
import { extractPackIndexRecord } from './showcase-index-worker.mjs';
import { collectPackQualityIndex } from '../engineering/check-asset-quality-regression.mjs';
import { readQualityFindings } from '../export/world-bake/routes.mjs';
import {
  auditGalleryWorldTags,
  readGalleryWorldTags,
  WAVE_EXPANSION_CATALOG_PATH,
  WORLD_TAGS_PATH,
} from './gallery-world-tags.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKER_URL = new URL('./showcase-index-worker.mjs', import.meta.url);

export const SHOWCASE_INDEX_SCHEMA_VERSION = PREVIEW_CAPABILITY_SCHEMA_VERSION;
const CACHE_FORMAT_VERSION = `v${PREVIEW_CAPABILITY_SCHEMA_VERSION}`;
const MAX_CACHE_FILES = 400;
const INLINE_CHRONICLE_MAX_BYTES = 32 * 1024;
const APPENDIX_FILES = new Set(['INDEX.md', 'REGISTRY_AND_SESSION3.md']);

const IMPORT_SPEC_RE =
  /(?:\b(?:import|export)\s+(?:[^'"`;]{0,4000}?\s+from\s+)?|\bimport\s*\(\s*)(['"])(\.\.?\/[^'"]+)\1/g;

function sha256(bufOrStr) {
  return crypto.createHash('sha256').update(bufOrStr).digest('hex');
}

function escapeJsonForHtmlScript(json) {
  return String(json).replace(/</g, '\\u003c').replace(/-->/g, '--\\u003e');
}

function walkFilesRecursive(dir, suffix, out = []) {
  if (!fs.existsSync(dir)) return out;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFilesRecursive(abs, suffix, out);
    } else if (entry.isFile() && entry.name.endsWith(suffix)) {
      out.push(abs);
    }
  }
  return out;
}

function resolveRelativeModule(fromFile, specifier) {
  const baseDir = path.dirname(fromFile);
  const direct = path.resolve(baseDir, specifier);
  const candidates = [direct];
  if (!path.extname(direct)) {
    candidates.push(`${direct}.js`, `${direct}.mjs`, `${direct}.json`, path.join(direct, 'index.js'));
  }
  for (const cand of candidates) {
    try {
      if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
        return cand;
      }
    } catch {
      // Ignore transient filesystem errors.
    }
  }
  return null;
}

/**
 * Compute a deterministic content hash covering a pack's manifest metadata,
 * the worker extractor itself, and every transitively imported relative
 * `.js` / `.mjs` / `.json` module.
 */
export function computePackContentSignature(root, rec, fileInfoCache, generatorHash) {
  const absEntry = path.resolve(root, 'src/content/packs', rec.modulePath);
  const visited = new Set();
  const queue = [absEntry];
  let totalBytes = 0;

  while (queue.length > 0) {
    const current = queue.pop();
    if (!current || visited.has(current)) continue;
    visited.add(current);

    let info = fileInfoCache.get(current);
    if (!info) {
      let buf;
      try {
        buf = fs.readFileSync(current);
      } catch {
        info = { hash: 'missing', bytes: 0, deps: [] };
        fileInfoCache.set(current, info);
        continue;
      }
      const ext = path.extname(current).toLowerCase();
      const deps = [];
      if (ext === '.js' || ext === '.mjs') {
        const text = buf.toString('utf8');
        IMPORT_SPEC_RE.lastIndex = 0;
        let match;
        while ((match = IMPORT_SPEC_RE.exec(text)) !== null) {
          const resolved = resolveRelativeModule(current, match[2]);
          if (resolved) deps.push(resolved);
        }
      }
      info = { hash: sha256(buf), bytes: buf.byteLength, deps };
      fileInfoCache.set(current, info);
    }

    totalBytes += info.bytes;
    for (const dep of info.deps) {
      if (!visited.has(dep)) queue.push(dep);
    }
  }

  const sortedPaths = Array.from(visited).sort();
  const hasher = crypto.createHash('sha256');
  hasher.update(CACHE_FORMAT_VERSION);
  hasher.update('\0');
  hasher.update(generatorHash);
  hasher.update('\0');
  hasher.update(
    JSON.stringify({
      packId: rec.packId,
      domain: rec.domain,
      modulePath: rec.modulePath,
      packVersion: rec.packVersion,
      craftTier: rec.craftTier ?? null,
    })
  );
  for (const absPath of sortedPaths) {
    const rel = path.relative(root, absPath).split(path.sep).join('/');
    hasher.update('\0');
    hasher.update(rel);
    hasher.update(':');
    hasher.update(fileInfoCache.get(absPath)?.hash || 'missing');
  }
  return { hash: hasher.digest('hex'), totalBytes };
}

function readCachedPack(cacheDir, packId, hash) {
  if (!cacheDir) return null;
  try {
    const filePath = path.join(cacheDir, `${packId}.${hash.slice(0, 16)}.json`);
    if (!fs.existsSync(filePath)) return null;
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (parsed && parsed.v === SHOWCASE_INDEX_SCHEMA_VERSION && parsed.hash === hash && parsed.data) {
      return parsed.data;
    }
  } catch {
    // Ignore corrupt cache entries.
  }
  return null;
}

function writeCachedPack(cacheDir, packId, hash, data) {
  if (!cacheDir) return;
  try {
    fs.mkdirSync(cacheDir, { recursive: true });
    const filePath = path.join(cacheDir, `${packId}.${hash.slice(0, 16)}.json`);
    const tmpPath = `${filePath}.${process.pid}.${Math.random().toString(36).slice(2, 7)}.tmp`;
    fs.writeFileSync(
      tmpPath,
      JSON.stringify({ v: SHOWCASE_INDEX_SCHEMA_VERSION, hash, data }),
      'utf8'
    );
    fs.renameSync(tmpPath, filePath);
  } catch {
    // Cache is strictly optional; ignore read-only or quota failures.
  }
}

function pruneDiskCache(cacheDir) {
  if (!cacheDir) return;
  try {
    if (!fs.existsSync(cacheDir)) return;
    const files = fs
      .readdirSync(cacheDir)
      .filter((name) => name.endsWith('.json'))
      .map((name) => {
        const abs = path.join(cacheDir, name);
        const st = fs.statSync(abs);
        return { abs, mtimeMs: st.mtimeMs };
      });
    if (files.length <= MAX_CACHE_FILES) return;
    files.sort((a, b) => b.mtimeMs - a.mtimeMs);
    for (const stale of files.slice(MAX_CACHE_FILES)) {
      fs.unlinkSync(stale.abs);
    }
  } catch {
    // Best-effort cleanup only.
  }
}

async function runWorkerPool(jobs, { workerCount, probeLegacy }) {
  const results = new Map();
  if (jobs.length === 0) return results;

  // For a single pack (or explicit workerCount <= 1), avoid thread startup cost.
  if (jobs.length === 1 || workerCount <= 1) {
    for (const job of jobs) {
      const data = await extractPackIndexRecord(job.record, { probeLegacy });
      results.set(job.jobId, data);
    }
    return results;
  }

  let nextIdx = 0;
  let completed = 0;
  let settled = false;
  const activeCount = Math.min(workerCount, jobs.length);
  const workers = [];

  return new Promise((resolve, reject) => {
    const shutdownAll = () => {
      for (const w of workers) {
        try {
          w.postMessage({ type: 'shutdown' });
          w.terminate().catch(() => {});
        } catch {
          // Ignore already-terminated worker.
        }
      }
    };

    const fail = (err) => {
      if (settled) return;
      settled = true;
      shutdownAll();
      reject(err);
    };

    const dispatch = (worker) => {
      if (settled) return;
      if (nextIdx >= jobs.length) {
        try {
          worker.postMessage({ type: 'shutdown' });
        } catch {
          // Ignore.
        }
        return;
      }
      const job = jobs[nextIdx];
      nextIdx += 1;
      worker.postMessage({ type: 'extract', jobId: job.jobId, record: job.record });
    };

    for (let i = 0; i < activeCount; i += 1) {
      const worker = new Worker(WORKER_URL, {
        workerData: { probeLegacy },
      });
      workers.push(worker);

      worker.on('message', (msg) => {
        if (settled || !msg) return;
        if (msg.type === 'ok') {
          results.set(msg.jobId, msg.result);
          completed += 1;
          if (completed === jobs.length) {
            settled = true;
            shutdownAll();
            resolve(results);
            return;
          }
          dispatch(worker);
        } else if (msg.type === 'error') {
          fail(new Error(`Failed to index pack job #${msg.jobId}: ${msg.error}`));
        }
      });

      worker.on('error', fail);
      worker.on('exit', (code) => {
        if (!settled && completed < jobs.length && code !== 0) {
          fail(new Error(`Showcase index worker exited unexpectedly with code ${code}`));
        }
      });

      dispatch(worker);
    }
  });
}

/**
 * Encode extracted per-pack descriptors into a compact, deterministic JSON
 * structure with interned `domains`, `categories`, and `tags` lookup tables.
 */
export function encodeCatalogIndex(packRecords, {
  probed = true, nonStandardIds = null, worldTagsById = null, allowWorldTagSubset = false,
} = {}) {
  const domains = [];
  const domainIdxByName = new Map();
  const categories = [];
  const catIdxByName = new Map();
  const tags = [];
  const tagIdxByName = new Map();
  const systems = [];
  const sysIdxByName = new Map();
  const worldTags = [];
  const worldTagIdxByJson = new Map();
  const worldTagAudit = worldTagsById && auditGalleryWorldTags(
    packRecords.flatMap(pack => (pack.entries || []).map(entry => entry.id)),
    worldTagsById,
    { allowSubset: allowWorldTagSubset },
  );

  const intern = (list, map, value) => {
    const key = String(value || '');
    if (!key) return -1;
    let idx = map.get(key);
    if (idx === undefined) {
      idx = list.length;
      list.push(key);
      map.set(key, idx);
    }
    return idx;
  };

  const packs = [];
  const entries = [];
  const nonStandard = [];
  const nonStandardSet = nonStandardIds instanceof Set ? nonStandardIds : null;
  let v3Count = 0;
  let v2Count = 0;
  let v1Count = 0;
  let liveWeatherCount = 0;
  let hiddenReplacementCount = 0;
  let visibleEntryCount = 0;

  for (let pIdx = 0; pIdx < packRecords.length; pIdx += 1) {
    const pack = packRecords[pIdx];
    const domainIdx = intern(domains, domainIdxByName, pack.domain);
    const list = Array.isArray(pack.entries) ? pack.entries : [];
    packs.push([pack.packId, domainIdx, list.length]);

    for (let i = 0; i < list.length; i += 1) {
      const row = list[i];
      const catIdx = intern(categories, catIdxByName, row.category);
      const tier = row.tier === 2 ? 2 : row.tier === 1 ? 1 : 0;
      if (tier === 2) v3Count += 1;
      else if (tier === 1) v2Count += 1;
      else v1Count += 1;

      let capFlags;
      let repSystem;
      if (typeof row.capabilityFlags === 'number' && Number.isFinite(row.capabilityFlags)) {
        capFlags = row.capabilityFlags | 0;
        repSystem = typeof row.replacementSystem === 'string' && row.replacementSystem.length > 0
          ? row.replacementSystem
          : null;
      } else {
        const cap = classifyEntryCapabilities(pack.packId, row, { hasBakedAO: Boolean(row.hasBakedAO) });
        capFlags = cap.flags;
        repSystem = cap.replacementSystem;
      }
      const flags = (capFlags & ~3) | (row.hasBakedAO ? 1 : 0) | (row.hasBuildVisual ? 2 : 0);
      if ((flags & CAPABILITY_FLAGS.LIVE_WEATHER) !== 0) liveWeatherCount += 1;
      if ((flags & CAPABILITY_FLAGS.HIDDEN_REPLACEMENT) !== 0) hiddenReplacementCount += 1;
      else visibleEntryCount += 1;

      const sysIdx = repSystem ? intern(systems, sysIdxByName, repSystem) : -1;
      const tagIds = Array.isArray(row.tags) && row.tags.length > 0
        ? row.tags.map((t) => intern(tags, tagIdxByName, t)).filter((idx) => idx >= 0)
        : 0;
      const tuple = [pIdx, row.id, row.name || '', row.nameEn || '', catIdx, tier, flags];
      if (worldTagsById) {
        const worldTag = worldTagsById.get(row.id);
        const worldTagJson = JSON.stringify(worldTag);
        let worldTagIdx = worldTagIdxByJson.get(worldTagJson);
        if (worldTagIdx === undefined) {
          worldTagIdx = worldTags.length;
          worldTagIdxByJson.set(worldTagJson, worldTagIdx);
          worldTags.push(worldTag);
        }
        tuple.push(tagIds, sysIdx, worldTagIdx);
      } else if (tagIds !== 0 || sysIdx >= 0) {
        tuple.push(tagIds !== 0 ? tagIds : 0);
        if (sysIdx >= 0) tuple.push(sysIdx);
      }
      if (
        row.qualityStandard === false ||
        row.nonStandard === true ||
        (nonStandardSet !== null && nonStandardSet.has(row.id))
      ) {
        nonStandard.push(entries.length);
      }
      entries.push(tuple);
    }
  }

  const payload = {
    v: SHOWCASE_INDEX_SCHEMA_VERSION,
    probed: Boolean(probed),
    packCount: packs.length,
    entryCount: entries.length,
    tiers: [v1Count, v2Count, v3Count],
    visibility: [visibleEntryCount, liveWeatherCount, hiddenReplacementCount],
    domains,
    categories,
    tags,
    systems,
    packs,
    entries,
  };
  if (worldTagAudit) {
    payload.worldTags = worldTags;
    payload.worldTagAudit = worldTagAudit;
  }
  if (nonStandard.length > 0) {
    payload.nonStandard = nonStandard;
  }
  const json = JSON.stringify(payload);
  const hash = sha256(json).slice(0, 12);
  return {
    payload,
    json,
    hash,
    stats: {
      packCount: packs.length,
      entryCount: entries.length,
      visibleEntryCount,
      liveWeatherCount,
      hiddenReplacementCount,
      nonStandardCount: nonStandard.length,
      v1Count,
      v2Count,
      v3Count,
      domainCount: domains.length,
    },
  };
}

/**
 * Load all enabled Track C packs from `root` and build the compact catalog index.
 */
export async function buildCatalogIndex({
  root = process.cwd(),
  cacheDir = undefined,
  workerCount = undefined,
  probeLegacy = true,
  onlyPack = null,
} = {}) {
  const startedAt = performance.now();
  const absRoot = path.resolve(root);
  const worldTagsById = readGalleryWorldTags(absRoot, { includeWaveExpansion: true });
  const manifestPath = path.join(absRoot, 'src/content/packs/manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const baseUrl = pathToFileURL(path.join(absRoot, 'src/content/packs/PackRegistry.js')).href;
  const registry = new PackRegistry({ manifest, baseUrl });

  let records = registry.listAll().filter((r) => r.enabled !== false);
  if (onlyPack) {
    records = records.filter((r) => r.packId === onlyPack);
  }
  const rawCraftByPackId = new Map(
    (manifest.packs || []).map((p) => [p.packId, p.craftTier ?? null])
  );

  const effectiveCacheDir =
    cacheDir === null
      ? null
      : cacheDir || path.join(absRoot, 'node_modules/.cache/cc-showcase-index');

  const hashOptionalFile = (absPath) => {
    try {
      return sha256(fs.readFileSync(absPath));
    } catch {
      return 'missing';
    }
  };
  const workerHash = hashOptionalFile(path.join(__dirname, 'showcase-index-worker.mjs'));
  const capHash = hashOptionalFile(path.join(absRoot, 'src/dev/showcase/PreviewCapabilities.js'));
  const policyHash = hashOptionalFile(path.join(absRoot, 'src/core/asset_runtime/WorldAssetPolicy.js'));
  const thermalHash = hashOptionalFile(path.join(absRoot, 'src/domain/dining/ThermalStatus.js'));
  const generatorHash = sha256(
    `${CACHE_FORMAT_VERSION}:${SHOWCASE_INDEX_SCHEMA_VERSION}:${probeLegacy}:${workerHash}:${capHash}:${policyHash}:${thermalHash}`
  );
  const fileInfoCache = new Map();

  const resolvedPacks = new Array(records.length);
  const pendingJobs = [];
  let cacheHits = 0;

  for (let i = 0; i < records.length; i += 1) {
    const rec = {
      packId: records[i].packId,
      domain: records[i].domain,
      packVersion: records[i].packVersion,
      modulePath: records[i].modulePath,
      resolvedUrl: records[i].resolvedUrl,
      enabled: records[i].enabled,
      craftTier: rawCraftByPackId.get(records[i].packId) ?? null,
    };
    const sig = computePackContentSignature(absRoot, rec, fileInfoCache, generatorHash);
    const cached = readCachedPack(effectiveCacheDir, rec.packId, sig.hash);
    if (cached) {
      resolvedPacks[i] = cached;
      cacheHits += 1;
    } else {
      pendingJobs.push({
        jobId: i,
        record: rec,
        hash: sig.hash,
        totalBytes: sig.totalBytes,
      });
    }
  }

  // LPT scheduling: start largest packs first so slow top-level builders never trail.
  pendingJobs.sort((a, b) => b.totalBytes - a.totalBytes || a.jobId - b.jobId);

  const cpus = typeof os.availableParallelism === 'function' ? os.availableParallelism() : 4;
  const effectiveWorkers =
    typeof workerCount === 'number' && workerCount >= 1
      ? workerCount
      : Math.min(5, Math.max(2, cpus - 2));

  const extracted = await runWorkerPool(pendingJobs, {
    workerCount: effectiveWorkers,
    probeLegacy,
  });

  for (const job of pendingJobs) {
    const data = extracted.get(job.jobId);
    resolvedPacks[job.jobId] = data;
    writeCachedPack(effectiveCacheDir, job.record.packId, job.hash, data);
  }
  if (pendingJobs.length > 0) {
    pruneDiskCache(effectiveCacheDir);
  }

  const qualityIndex = collectPackQualityIndex(absRoot, {
    onlyPackIds: onlyPack ? new Set([onlyPack]) : null,
  });
  const worldQualityIds = readQualityFindings(path.join(absRoot, 'data/asset_standards/quality_findings.v1.json')).keys();
  const nonStandardIds = galleryQualityExclusions(worldTagsById, [...qualityIndex.nonStandardIds, ...worldQualityIds]);
  const encoded = encodeCatalogIndex(resolvedPacks, {
    probed: probeLegacy,
    nonStandardIds,
    worldTagsById,
    allowWorldTagSubset: Boolean(onlyPack),
  });
  const durationMs = Math.round(performance.now() - startedAt);
  return {
    ...encoded,
    cacheHits,
    cacheMisses: pendingJobs.length,
    durationMs,
  };
}

function extractMarkdownTitle(raw, fallback) {
  const match = String(raw || '').match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

function countMarkdownSections(raw) {
  return (String(raw || '').match(/^##\s+/gm) || []).length;
}

function bibleOrderWeight(doc) {
  if (doc.baseName === '00_CORE_WORLD_LORE.md') return 0;
  const m = doc.baseName.match(/^(\d+)_/);
  if (m) return Number(m[1]) + (doc.isRegion ? 1 : 20);
  return doc.isAppendix ? 100 : 50;
}

function loadFreshWorldRegistry(root) {
  const readJson = (rel) =>
    JSON.parse(fs.readFileSync(path.join(root, 'src/content/world_registry', rel), 'utf8'));
  const layers = {
    common: readJson('00_foundation/common.json'),
    terrain: readJson('10_habitats/terrain.json'),
    species: readJson('20_ecology/species.json'),
    materials: readJson('30_goods/materials.json'),
    supplies: readJson('30_goods/supplies.json'),
    places: readJson('40_local/places.json'),
    quests: readJson('40_local/quests.json'),
  };
  return createWorldRegistry(layers);
}

/**
 * Build compact metadata for `world-chronicle.html` and `preview-portal.html`
 * straight from disk without bundling markdown prose or the 301-card registry.
 */
export function buildChronicleAndPortalIndexes({ root = process.cwd(), catalogStats = null } = {}) {
  const absRoot = path.resolve(root);
  const worldRegistry = loadFreshWorldRegistry(absRoot);
  const allCards = worldRegistry.all();
  const assetBoundCount = allCards.filter(
    (card) => Array.isArray(card.asset) && card.asset.length === 2
  ).length;

  const storiesDir = path.join(absRoot, 'docs/quest_stories');
  const storyFiles = walkFilesRecursive(storiesDir, '.md');
  let storySectionTotal = 0;

  const stories = storyFiles.map((absFile) => {
    const raw = fs.readFileSync(absFile, 'utf8');
    const rel = path.relative(storiesDir, absFile).split(path.sep).join('/');
    const segments = rel.split('/');
    const fileName = segments.pop() || rel;
    const regionGroup = segments.join(' / ') || '未分组';
    const baseName = fileName.replace(/\.md$/i, '');
    const id = rel.replace(/\.md$/i, '');
    const title = extractMarkdownTitle(raw, baseName);
    const charCount = raw.replace(/^#.*$/gm, '').replace(/\s+/g, '').length;
    storySectionTotal += countMarkdownSections(raw);

    const worldJsonPath = absFile.replace(/\.md$/i, '.world.json');
    let resolvedTerms = null;
    if (fs.existsSync(worldJsonPath)) {
      try {
        const meta = JSON.parse(fs.readFileSync(worldJsonPath, 'utf8'));
        const terms = Array.isArray(meta?.terms) ? meta.terms : [];
        if (terms.length > 0) {
          const map = {};
          for (const term of terms) {
            const matched = worldRegistry.get(term);
            if (matched?.id) map[term] = matched.id;
          }
          if (Object.keys(map).length > 0) resolvedTerms = map;
        }
      } catch {
        // Ignore malformed sidecar JSON here; eng:world validates it separately.
      }
    }

    const row = { id, rel, regionGroup, fileName, title, charCount };
    if (resolvedTerms) row.resolvedTerms = resolvedTerms;
    return row;
  });

  // Match showcasePortalApp's deterministic path-sorted first story title.
  const latestStoryTitle = stories[0]?.title || '';
  stories.sort((a, b) => a.id.localeCompare(b.id, 'zh-CN'));

  const bibleDir = path.join(absRoot, 'docs/world_bible');
  const bibleFiles = walkFilesRecursive(bibleDir, '.md');
  const bibleDocs = bibleFiles.map((absFile) => {
    const raw = fs.readFileSync(absFile, 'utf8');
    const rel = path.relative(bibleDir, absFile).split(path.sep).join('/');
    const baseName = rel.split('/').pop() || rel;
    const isAppendix = APPENDIX_FILES.has(baseName);
    const isRegion = rel.startsWith('regions/');
    const fullTitle = extractMarkdownTitle(raw, baseName.replace(/\.md$/i, ''));
    const title = fullTitle.replace(/^地区设定：/, '').replace(/^《烬冠之门》/, '');
    return { id: rel, rel, baseName, isAppendix, isRegion, title, fullTitle };
  });
  bibleDocs.sort((a, b) => bibleOrderWeight(a) - bibleOrderWeight(b) || a.rel.localeCompare(b.rel));

  const worldBibleCount = bibleDocs.filter((d) => !d.isAppendix).length;

  let packCount = catalogStats?.packCount ?? 0;
  let domainCount = catalogStats?.domainCount ?? 0;
  const entryCount = catalogStats?.entryCount ?? 0;
  const v3Count = catalogStats?.v3Count ?? 0;
  if (!catalogStats) {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(absRoot, 'src/content/packs/manifest.json'), 'utf8')
    );
    const enabled = (manifest.packs || []).filter((p) => p.enabled !== false);
    packCount = enabled.length;
    domainCount = new Set(enabled.map((p) => p.domain).filter(Boolean)).size;
  }

  const portalMetrics = {
    v: SHOWCASE_INDEX_SCHEMA_VERSION,
    packCount,
    domainCount,
    entryCount,
    v3Count,
    storyCount: stories.length,
    storySectionTotal,
    latestStoryTitle,
    codexCount: allCards.length,
    assetBoundCount,
    worldBibleCount,
  };
  const portalJson = JSON.stringify(portalMetrics);

  const chroniclePayload = {
    v: SHOWCASE_INDEX_SCHEMA_VERSION,
    codexCount: allCards.length,
    stories,
    bibleDocs,
  };
  const chronicleJson = JSON.stringify(chroniclePayload);
  const chronicleHash = sha256(chronicleJson).slice(0, 12);

  return {
    portalMetrics,
    portalJson,
    chroniclePayload,
    chronicleJson,
    chronicleHash,
  };
}

function injectIntoHead(html, snippet) {
  if (!snippet) return html;
  const closeHeadIdx = html.indexOf('</head>');
  if (closeHeadIdx < 0) return `${snippet}\n${html}`;
  return `${html.slice(0, closeHeadIdx)}  ${snippet}\n${html.slice(closeHeadIdx)}`;
}

/**
 * Vite plugin emitting content-hashed showcase index JSON and injecting
 * discovery tags into the built showcase HTML entrypoints.
 */
export function showcaseIndexesPlugin(options = {}) {
  let root = process.cwd();
  let isBuild = false;
  let pendingCatalogPromise = null;
  let devCatalogPromise = null;

  const getDevCatalog = () => {
    if (!devCatalogPromise) {
      devCatalogPromise = buildCatalogIndex({ root, ...options }).catch((err) => {
        devCatalogPromise = null;
        throw err;
      });
    }
    return devCatalogPromise;
  };

  return {
    name: 'cinder-crown-showcase-indexes',
    enforce: 'post',
    configResolved(config) {
      root = config.root || process.cwd();
      isBuild = config.command === 'build';
    },
    buildStart() {
      if (!isBuild) return;
      // Start worker-pool extraction immediately so it overlaps with Rollup/Vite.
      // Capture rejections into a tagged result so an earlier build error cannot
      // emit an unhandledRejection before generateBundle runs.
      pendingCatalogPromise = buildCatalogIndex({ root, ...options }).then(
        (value) => ({ ok: true, value }),
        (error) => ({ ok: false, error })
      );
    },
    async generateBundle(_, bundle) {
      if (!isBuild) return;
      const hasAssetViewer = bundle['asset-viewer.html']?.type === 'asset';
      const hasPortal = bundle['preview-portal.html']?.type === 'asset';
      const hasChronicle = bundle['world-chronicle.html']?.type === 'asset';
      if (!hasAssetViewer && !hasPortal && !hasChronicle) return;

      let catalog;
      if (pendingCatalogPromise) {
        const settled = await pendingCatalogPromise;
        pendingCatalogPromise = null;
        if (!settled.ok) throw settled.error;
        catalog = settled.value;
      } else {
        catalog = await buildCatalogIndex({ root, ...options });
      }

      const catalogFileName = `assets/showcase-catalog-index-${catalog.hash}.json`;
      this.emitFile({
        type: 'asset',
        fileName: catalogFileName,
        source: catalog.json,
      });

      const catalogHref = `./${catalogFileName}`;
      if (hasAssetViewer) {
        const htmlAsset = bundle['asset-viewer.html'];
        let dioramaHash = '';
        try {
          const dioramaManifestPath = path.join(root, 'public/art/gallery-diorama.json');
          if (fs.existsSync(dioramaManifestPath)) {
            const dm = JSON.parse(fs.readFileSync(dioramaManifestPath, 'utf8'));
            if (typeof dm?.sha256 === 'string' && dm.sha256.length >= 12) {
              dioramaHash = dm.sha256.slice(0, 12);
            }
          }
        } catch {
          // Optional version hint only.
        }
        const tags = [
          `<meta name="cc-catalog-index" content="${catalogHref}" />`,
          `<meta name="cc-catalog-hash" content="${catalog.hash}" />`,
          `<link rel="preload" href="${catalogHref}" as="fetch" crossorigin="anonymous" />`,
        ];
        if (dioramaHash) {
          tags.push(`<meta name="cc-diorama-hash" content="${dioramaHash}" />`);
        }
        htmlAsset.source = injectIntoHead(String(htmlAsset.source), tags.join('\n  '));
      }

      const { portalJson, chronicleJson, chronicleHash } = buildChronicleAndPortalIndexes({
        root,
        catalogStats: catalog.stats,
      });

      if (hasPortal) {
        const htmlAsset = bundle['preview-portal.html'];
        const scriptTag = `<script id="cc-portal-metrics" type="application/json">${escapeJsonForHtmlScript(portalJson)}</script>`;
        htmlAsset.source = injectIntoHead(String(htmlAsset.source), scriptTag);
      }

      if (hasChronicle) {
        const htmlAsset = bundle['world-chronicle.html'];
        if (Buffer.byteLength(chronicleJson, 'utf8') <= INLINE_CHRONICLE_MAX_BYTES) {
          const scriptTag = `<script id="cc-chronicle-index" type="application/json">${escapeJsonForHtmlScript(chronicleJson)}</script>`;
          htmlAsset.source = injectIntoHead(String(htmlAsset.source), scriptTag);
        } else {
          const chronicleFileName = `assets/showcase-chronicle-index-${chronicleHash}.json`;
          this.emitFile({
            type: 'asset',
            fileName: chronicleFileName,
            source: chronicleJson,
          });
          const chronicleHref = `./${chronicleFileName}`;
          const headTags = [
            `<meta name="cc-chronicle-index" content="${chronicleHref}" />`,
            `<meta name="cc-chronicle-hash" content="${chronicleHash}" />`,
            `<link rel="preload" href="${chronicleHref}" as="fetch" crossorigin="anonymous" />`,
          ].join('\n  ');
          htmlAsset.source = injectIntoHead(String(htmlAsset.source), headTags);
        }
      }

      const { reviewed, pending } = catalog.payload.worldTagAudit;
      console.log(
        `[showcase-index] catalog ${catalog.stats.packCount} packs / ${catalog.stats.entryCount} entries ` +
          `(${(Buffer.byteLength(catalog.json, 'utf8') / 1024).toFixed(1)} KB, hash ${catalog.hash}, ` +
          `cache ${catalog.cacheHits} hit / ${catalog.cacheMisses} miss, ${catalog.durationMs} ms, ` +
          `world tags ${reviewed} reviewed / ${pending} pending)`
      );
    },
    configureServer(server) {
      const invalidatePacks = (changedPath) => {
        const posix = String(changedPath || '').split(path.sep).join('/');
        if (
          posix.includes('/src/content/packs/') ||
          posix.endsWith('/src/dev/showcase/PreviewCapabilities.js') ||
          posix.endsWith('/src/core/asset_runtime/WorldAssetPolicy.js') ||
          posix.endsWith('/src/domain/dining/ThermalStatus.js') ||
          posix.endsWith(`/${WORLD_TAGS_PATH}`) ||
          posix.endsWith(`/${WAVE_EXPANSION_CATALOG_PATH}`) ||
          posix.endsWith('/data/asset_standards/quality_findings.v1.json') ||
          posix.endsWith('/scripts/engineering/check-asset-quality-regression.mjs')
        ) {
          devCatalogPromise = null;
        }
      };
      server.watcher.on('change', invalidatePacks);
      server.watcher.on('add', invalidatePacks);
      server.watcher.on('unlink', invalidatePacks);

      server.middlewares.use('/__showcase/catalog-index.json', async (_req, res, next) => {
        try {
          const catalog = await getDevCatalog();
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(catalog.json);
        } catch (err) {
          next(err);
        }
      });
    },
    transformIndexHtml(html, ctx) {
      if (isBuild) return html;
      const fileName = path.basename(ctx?.filename || '');
      if (fileName === 'asset-viewer.html') {
        return injectIntoHead(
          html,
          '<meta name="cc-catalog-index" content="./__showcase/catalog-index.json" />'
        );
      }
      if (fileName === 'preview-portal.html') {
        const { portalJson } = buildChronicleAndPortalIndexes({ root });
        return injectIntoHead(
          html,
          `<script id="cc-portal-metrics" type="application/json">${escapeJsonForHtmlScript(portalJson)}</script>`
        );
      }
      if (fileName === 'world-chronicle.html') {
        const { chronicleJson } = buildChronicleAndPortalIndexes({ root });
        return injectIntoHead(
          html,
          `<script id="cc-chronicle-index" type="application/json">${escapeJsonForHtmlScript(chronicleJson)}</script>`
        );
      }
      return html;
    },
  };
}
