/**
 * @file src/dev/showcase/ShowcaseCacheManager.js
 * Versioned client storage, CacheStorage hygiene, and bounded GPU/Three.js LRU
 * preview cache with strict disposal for the Chronicles of the Cinder Crown
 * static showcase museum.
 */

import { ANNOTATION_STORAGE_KEY } from './AnnotationStore.js';

export const CACHE_SCHEMA_VERSION = '2';
export const STORAGE_PREFIX = `cc_showcase_v${CACHE_SCHEMA_VERSION}:`;
export const STORAGE_VERSION_KEY = 'cc_showcase_schema_version';
export const CACHE_STORAGE_PREFIX = 'cc-showcase-';
export const CACHE_STORAGE_CURRENT = `${CACHE_STORAGE_PREFIX}v${CACHE_SCHEMA_VERSION}`;
export const PROTECTED_STORAGE_KEYS = Object.freeze([
  STORAGE_VERSION_KEY,
  ANNOTATION_STORAGE_KEY,
]);

export function isProtectedStorageKey(key) {
  return PROTECTED_STORAGE_KEYS.includes(key);
}

function readPreservedAnnotationCount(storage) {
  if (!storage) return 0;
  try {
    const raw = storage.getItem(ANNOTATION_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.length;
    if (Array.isArray(parsed?.annotations)) return parsed.annotations.length;
    return 0;
  } catch {
    return 0;
  }
}

const DEFAULT_TTL_MS = 14 * 24 * 60 * 60 * 1000;
const MAX_RECENT_ASSETS = 10;

const TEXTURE_SLOTS = Object.freeze([
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'emissiveMap',
  'alphaMap',
  'aoMap',
  'bumpMap',
  'lightMap',
  'envMap',
]);

export function detectDeviceProfile() {
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      maxGpuEntries: 6,
      maxGpuBytes: 96 * 1024 * 1024,
      pixelRatioCap: 2,
      shadowMapSize: 2048,
    };
  }
  const coarsePointer = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
  const narrowViewport = window.innerWidth <= 768;
  const uaMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  const lowMemory = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4;
  const isMobile = coarsePointer || narrowViewport || uaMobile;

  if (isMobile || lowMemory) {
    return {
      isMobile: true,
      maxGpuEntries: 2,
      maxGpuBytes: 28 * 1024 * 1024,
      pixelRatioCap: 1.5,
      shadowMapSize: 1024,
    };
  }
  return {
    isMobile: false,
    maxGpuEntries: 6,
    maxGpuBytes: 96 * 1024 * 1024,
    pixelRatioCap: 2,
    shadowMapSize: 2048,
  };
}

export function formatBytes(bytes) {
  const n = Math.max(0, Number(bytes) || 0);
  if (n < 1024) return `${Math.round(n)} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function getSafeStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const probeKey = `${STORAGE_PREFIX}__probe__`;
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return window.localStorage;
  } catch {
    return null;
  }
}

function disposeMaterialDeep(material, seenMats, seenTextures) {
  if (!material) return;
  if (Array.isArray(material)) {
    for (const item of material) disposeMaterialDeep(item, seenMats, seenTextures);
    return;
  }
  if (seenMats) {
    if (seenMats.has(material)) return;
    seenMats.add(material);
  }
  for (const slot of TEXTURE_SLOTS) {
    const tex = material[slot];
    if (tex && typeof tex.dispose === 'function') {
      if (seenTextures && seenTextures.has(tex)) continue;
      seenTextures?.add(tex);
      try {
        tex.dispose();
      } catch {
        // Ignore already-disposed textures.
      }
    }
  }
  if (typeof material.dispose === 'function') {
    try {
      material.dispose();
    } catch {
      // Ignore already-disposed materials.
    }
  }
}

function measureGeometryBytes(geo, seenGeos) {
  if (!geo || (seenGeos && seenGeos.has(geo))) return 0;
  seenGeos?.add(geo);
  let bytes = 0;
  const attrs = geo.attributes || {};
  for (const attr of Object.values(attrs)) {
    if (attr?.array?.byteLength) {
      bytes += attr.array.byteLength;
    }
  }
  if (geo.index?.array?.byteLength) {
    bytes += geo.index.array.byteLength;
  }
  return bytes;
}

function measureMaterialTextureBytes(material, seenMats, seenTextures) {
  if (!material) return 0;
  if (Array.isArray(material)) {
    let total = 0;
    for (const item of material) total += measureMaterialTextureBytes(item, seenMats, seenTextures);
    return total;
  }
  if (seenMats.has(material)) return 0;
  seenMats.add(material);
  let bytes = 0;
  for (const slot of TEXTURE_SLOTS) {
    const tex = material[slot];
    if (!tex || seenTextures.has(tex)) continue;
    seenTextures.add(tex);
    const img = tex.image;
    const w = Number(img?.width) || 0;
    const h = Number(img?.height) || 0;
    if (w > 0 && h > 0) bytes += w * h * 4;
  }
  return bytes;
}

export function estimateConvertedBytes(converted) {
  if (!converted) return 0;
  let bytes = 0;
  const seenGeos = new Set();
  const seenMats = new Set();
  const seenTextures = new Set();

  const geos = Array.isArray(converted.geometries) ? converted.geometries : [];
  for (const geo of geos) {
    bytes += measureGeometryBytes(geo, seenGeos);
  }

  if (converted.group && typeof converted.group.traverse === 'function') {
    try {
      converted.group.traverse((node) => {
        if (!node) return;
        if (node.geometry) bytes += measureGeometryBytes(node.geometry, seenGeos);
        if (node.isInstancedMesh) {
          if (node.instanceMatrix?.array?.byteLength) bytes += node.instanceMatrix.array.byteLength;
          if (node.instanceColor?.array?.byteLength) bytes += node.instanceColor.array.byteLength;
        }
        if (node.material) bytes += measureMaterialTextureBytes(node.material, seenMats, seenTextures);
      });
    } catch {
      // Defensive sizing only.
    }
  }

  if (bytes === 0 && converted.stats?.totalVertices) {
    bytes = converted.stats.totalVertices * 44;
  }
  return bytes;
}

export function deepDisposeGpuEntry(record) {
  if (!record || record._disposed) return;
  record._disposed = true;

  const { converted, builtHandle, renderTarget } = record;
  try {
    if (converted?.group?.parent) {
      converted.group.parent.remove(converted.group);
    }
  } catch {
    // Detach best-effort.
  }

  try {
    converted?.dispose?.();
  } catch {
    // Continue defensive traversal.
  }

  const shouldTraverseMeshes = !builtHandle?.nativePreview;
  if (shouldTraverseMeshes && converted?.group && typeof converted.group.traverse === 'function') {
    const seenGeos = new Set();
    const seenMats = new Set();
    const seenTextures = new Set();
    try {
      converted.group.traverse((node) => {
        if (!node) return;
        if (node.isInstancedMesh && typeof node.dispose === 'function') {
          try {
            node.dispose();
          } catch {
            // Ignore already-disposed instanced buffers.
          }
        }
        if (node.geometry && !seenGeos.has(node.geometry) && typeof node.geometry.dispose === 'function') {
          seenGeos.add(node.geometry);
          node.geometry.dispose();
        }
        if (node.material) {
          disposeMaterialDeep(node.material, seenMats, seenTextures);
        }
      });
    } catch {
      // Defensive cleanup only.
    }
  }

  try {
    renderTarget?.dispose?.();
  } catch {
    // Ignore already-disposed render targets.
  }

  try {
    builtHandle?.dispose?.();
  } catch {
    // Ignore handle cleanup failure.
  }

  record.converted = null;
  record.builtHandle = null;
  record.renderTarget = null;
}

export class ShowcaseCacheManager {
  constructor(options = {}) {
    this.profile = options.profile || detectDeviceProfile();
    this.storage = options.storage !== undefined ? options.storage : getSafeStorage();
    this.gpuCache = new Map();
    this.activeGpuKey = null;
    this._listeners = new Set();
    this._stats = {
      gpuHits: 0,
      gpuMisses: 0,
      gpuEvictions: 0,
      lastClearedAt: null,
    };

    this.pruneStaleVersions();
  }

  subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  _emitChange() {
    if (this._listeners.size === 0) return;
    const snapshot = this.getSnapshot();
    for (const fn of this._listeners) {
      try {
        fn(snapshot);
      } catch {
        // Isolate subscriber errors.
      }
    }
  }

  pruneStaleVersions() {
    let removedKeys = 0;
    if (this.storage) {
      try {
        const prevVersion = this.storage.getItem(STORAGE_VERSION_KEY);
        const now = Date.now();
        const keysToDelete = [];

        for (let i = 0; i < this.storage.length; i += 1) {
          const key = this.storage.key(i);
          if (!key || !key.startsWith('cc_showcase_')) continue;
          if (isProtectedStorageKey(key)) continue;
          if (!key.startsWith(STORAGE_PREFIX)) {
            keysToDelete.push(key);
            continue;
          }
          if (prevVersion && prevVersion !== CACHE_SCHEMA_VERSION) {
            keysToDelete.push(key);
            continue;
          }
          try {
            const parsed = JSON.parse(this.storage.getItem(key) || 'null');
            if (parsed && typeof parsed.expiresAt === 'number' && parsed.expiresAt < now) {
              keysToDelete.push(key);
            }
          } catch {
            keysToDelete.push(key);
          }
        }

        for (const key of keysToDelete) {
          this.storage.removeItem(key);
          removedKeys += 1;
        }
        this.storage.setItem(STORAGE_VERSION_KEY, CACHE_SCHEMA_VERSION);
      } catch {
        // Storage quota or private mode.
      }
    }

    this._pruneStaleCacheStorage().catch(() => {});
    return removedKeys;
  }

  async _pruneStaleCacheStorage() {
    if (typeof globalThis === 'undefined' || !('caches' in globalThis)) return 0;
    try {
      const names = await globalThis.caches.keys();
      let deleted = 0;
      for (const name of names) {
        if (name.startsWith(CACHE_STORAGE_PREFIX) && name !== CACHE_STORAGE_CURRENT) {
          if (await globalThis.caches.delete(name)) deleted += 1;
        }
      }
      return deleted;
    } catch {
      return 0;
    }
  }

  async _openCurrentCache() {
    if (typeof globalThis === 'undefined' || !('caches' in globalThis)) return null;
    try {
      return await globalThis.caches.open(CACHE_STORAGE_CURRENT);
    } catch {
      return null;
    }
  }

  async pruneCacheEntriesByPrefix(prefix, keepUrl = null) {
    if (!prefix) return 0;
    const bucket = await this._openCurrentCache();
    if (!bucket) return 0;
    try {
      const keys = await bucket.keys();
      let deleted = 0;
      for (const req of keys) {
        const reqUrl = String(req?.url || '');
        if (!reqUrl.includes(prefix)) continue;
        if (keepUrl && reqUrl === keepUrl) continue;
        if (await bucket.delete(req)) deleted += 1;
      }
      return deleted;
    } catch {
      return 0;
    }
  }

  /**
   * Cache-first fetch helper for immutable/content-hashed static assets (such as
   * `showcase-catalog-index-<hash>.json`). Automatically deletes older entries
   * matching `prunePrefix` so iPhone Safari storage quota never accumulates stale
   * revisions across GitHub Pages deploys (where HTTP max-age is only 10 min).
   */
  async fetchCachedResponse(url, { prunePrefix = '', fetchOptions = undefined } = {}) {
    const targetUrl = String(url || '');
    const bucket = await this._openCurrentCache();
    if (bucket) {
      try {
        const hit = await bucket.match(targetUrl);
        if (hit && hit.ok) {
          return hit;
        }
      } catch {
        // Ignore match error and fall back to network.
      }
    }

    const resp = await fetch(targetUrl, fetchOptions);
    if (!resp.ok) {
      throw new Error(`Failed to fetch cached asset (${resp.status}): ${targetUrl}`);
    }

    if (bucket && typeof resp.clone === 'function') {
      const toStore = resp.clone();
      bucket
        .put(targetUrl, toStore)
        .then(() => {
          if (prunePrefix) {
            return this.pruneCacheEntriesByPrefix(prunePrefix, targetUrl);
          }
          return 0;
        })
        .catch(() => {
          // Ignore quota or opaque-response errors.
        });
    }
    return resp;
  }

  async fetchCachedJson(url, options = {}) {
    const resp = await this.fetchCachedResponse(url, options);
    return resp.json();
  }

  async fetchCachedArrayBuffer(url, options = {}) {
    const resp = await this.fetchCachedResponse(url, options);
    return resp.arrayBuffer();
  }

  getState(key, fallback = null) {
    if (!this.storage) return fallback;
    try {
      const raw = this.storage.getItem(`${STORAGE_PREFIX}${key}`);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;
      if (typeof parsed.expiresAt === 'number' && parsed.expiresAt < Date.now()) {
        this.storage.removeItem(`${STORAGE_PREFIX}${key}`);
        return fallback;
      }
      return parsed.value !== undefined ? parsed.value : fallback;
    } catch {
      return fallback;
    }
  }

  setState(key, value, ttlMs = DEFAULT_TTL_MS) {
    if (!this.storage) return false;
    try {
      const payload = {
        v: CACHE_SCHEMA_VERSION,
        updatedAt: Date.now(),
        expiresAt: Date.now() + Math.max(60_000, ttlMs),
        value,
      };
      this.storage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(payload));
      this._emitChange();
      return true;
    } catch {
      return false;
    }
  }

  removeState(key) {
    if (!this.storage) return;
    try {
      this.storage.removeItem(`${STORAGE_PREFIX}${key}`);
      this._emitChange();
    } catch {
      // Ignore removal errors.
    }
  }

  recordRecentAsset(meta) {
    if (!meta?.id) return;
    const prev = this.getRecentAssets();
    const entry = {
      id: String(meta.id),
      name: String(meta.name || meta.id),
      packId: String(meta.packId || ''),
      domain: String(meta.domain || ''),
      viewedAt: Date.now(),
    };
    const next = [entry, ...prev.filter((item) => item.id !== entry.id)].slice(0, MAX_RECENT_ASSETS);
    this.setState('recent_assets', next);
  }

  getRecentAssets() {
    const list = this.getState('recent_assets', []);
    return Array.isArray(list) ? list : [];
  }

  saveFilterPrefs(pageKey, prefs) {
    this.setState(`prefs:${pageKey}`, prefs);
  }

  getFilterPrefs(pageKey, fallback = null) {
    return this.getState(`prefs:${pageKey}`, fallback);
  }

  saveReadingProgress(storyKey, progress) {
    if (!storyKey) return;
    const all = this.getState('reading_progress', {});
    const next = {
      ...(all && typeof all === 'object' ? all : {}),
      [storyKey]: {
        scrollRatio: Math.max(0, Math.min(1, Number(progress?.scrollRatio) || 0)),
        headingId: String(progress?.headingId || ''),
        updatedAt: Date.now(),
      },
    };
    this.setState('reading_progress', next);
  }

  getReadingProgress(storyKey) {
    const all = this.getState('reading_progress', {});
    if (!all || typeof all !== 'object') return null;
    return all[storyKey] || null;
  }

  saveCatalogSummary(summary) {
    if (!summary || typeof summary !== 'object') return;
    this.setState('catalog_summary', {
      packCount: Number(summary.packCount) || 0,
      entryCount: Number(summary.entryCount) || 0,
      v3Count: Number(summary.v3Count) || 0,
      updatedAt: Date.now(),
    });
  }

  getCatalogSummary() {
    return this.getState('catalog_summary', null);
  }

  // --- Bounded GPU / Three.js LRU Preview Cache ---

  getGpuEntry(key) {
    if (!key || !this.gpuCache.has(key)) {
      this._stats.gpuMisses += 1;
      return null;
    }
    const record = this.gpuCache.get(key);
    this.gpuCache.delete(key);
    record.lastUsedAt = Date.now();
    this.gpuCache.set(key, record);
    this.activeGpuKey = key;
    this._stats.gpuHits += 1;
    this._emitChange();
    return record;
  }

  putGpuEntry(key, payload) {
    if (!key || !payload) return;
    if (this.gpuCache.has(key)) {
      const existing = this.gpuCache.get(key);
      if (existing !== payload) {
        deepDisposeGpuEntry(existing);
      }
      this.gpuCache.delete(key);
    }

    const approxBytes =
      typeof payload.approxBytes === 'number'
        ? payload.approxBytes
        : estimateConvertedBytes(payload.converted);

    const record = {
      ...payload,
      key,
      approxBytes,
      lastUsedAt: Date.now(),
      _disposed: false,
    };

    this.gpuCache.set(key, record);
    this.activeGpuKey = key;
    this._enforceGpuBudget();
    this._emitChange();
  }

  setActiveGpuKey(key) {
    this.activeGpuKey = key || null;
  }

  _totalGpuBytes() {
    let total = 0;
    for (const rec of this.gpuCache.values()) {
      total += rec.approxBytes || 0;
    }
    return total;
  }

  _enforceGpuBudget() {
    const maxEntries = Math.max(1, this.profile.maxGpuEntries);
    const maxBytes = Math.max(8 * 1024 * 1024, this.profile.maxGpuBytes);

    for (const [key, rec] of this.gpuCache.entries()) {
      const overCount = this.gpuCache.size > maxEntries;
      const overBytes = this._totalGpuBytes() > maxBytes && this.gpuCache.size > 1;
      if (!overCount && !overBytes) break;
      if (key === this.activeGpuKey) continue;

      this.gpuCache.delete(key);
      deepDisposeGpuEntry(rec);
      this._stats.gpuEvictions += 1;
    }
  }

  evictInactiveGpu() {
    let freedCount = 0;
    let freedBytes = 0;
    for (const [key, rec] of Array.from(this.gpuCache.entries())) {
      if (key === this.activeGpuKey) continue;
      freedCount += 1;
      freedBytes += rec.approxBytes || 0;
      this.gpuCache.delete(key);
      deepDisposeGpuEntry(rec);
      this._stats.gpuEvictions += 1;
    }
    if (freedCount > 0) this._emitChange();
    return { gpuEntriesFreed: freedCount, estimatedBytesFreed: freedBytes };
  }

  evictAllGpu() {
    let freedCount = 0;
    let freedBytes = 0;
    for (const rec of this.gpuCache.values()) {
      freedCount += 1;
      freedBytes += rec.approxBytes || 0;
      deepDisposeGpuEntry(rec);
    }
    this.gpuCache.clear();
    this.activeGpuKey = null;
    if (freedCount > 0) {
      this._stats.gpuEvictions += freedCount;
      this._emitChange();
    }
    return { gpuEntriesFreed: freedCount, estimatedBytesFreed: freedBytes };
  }

  bindLifecycleHandlers({ canvas, onContextLost, onContextRestored, onEvictInactive, onPageHide } = {}) {
    const cleanups = [];

    if (canvas && typeof canvas.addEventListener === 'function') {
      const handleLost = (event) => {
        if (event && typeof event.preventDefault === 'function') {
          event.preventDefault();
        }
        const freed = this.evictAllGpu();
        onContextLost?.(freed);
      };
      const handleRestored = () => {
        onContextRestored?.();
      };
      canvas.addEventListener('webglcontextlost', handleLost, false);
      canvas.addEventListener('webglcontextrestored', handleRestored, false);
      cleanups.push(() => canvas.removeEventListener('webglcontextlost', handleLost, false));
      cleanups.push(() => canvas.removeEventListener('webglcontextrestored', handleRestored, false));
    }

    if (typeof document !== 'undefined') {
      const handleVisibility = () => {
        if (!document.hidden) return;
        const freed = this.evictInactiveGpu();
        if (freed.gpuEntriesFreed > 0) {
          onEvictInactive?.(freed);
        }
      };
      document.addEventListener('visibilitychange', handleVisibility);
      cleanups.push(() => document.removeEventListener('visibilitychange', handleVisibility));
    }

    if (typeof window !== 'undefined') {
      const handlePageHide = () => {
        const freed = this.evictAllGpu();
        onPageHide?.(freed);
      };
      window.addEventListener('pagehide', handlePageHide);
      cleanups.push(() => window.removeEventListener('pagehide', handlePageHide));
    }

    return () => {
      for (const fn of cleanups) fn();
    };
  }

  getStorageStats() {
    let count = 0;
    let bytes = 0;
    if (this.storage) {
      try {
        for (let i = 0; i < this.storage.length; i += 1) {
          const key = this.storage.key(i);
          if (!key || !key.startsWith('cc_showcase_')) continue;
          if (isProtectedStorageKey(key)) continue;
          count += 1;
          const val = this.storage.getItem(key) || '';
          bytes += (key.length + val.length) * 2;
        }
      } catch {
        // Ignore inspection failure.
      }
    }
    return { count, bytes };
  }

  getSnapshot() {
    const storageStats = this.getStorageStats();
    return {
      schemaVersion: CACHE_SCHEMA_VERSION,
      isMobile: this.profile.isMobile,
      gpuCount: this.gpuCache.size,
      gpuLimit: this.profile.maxGpuEntries,
      gpuBytes: this._totalGpuBytes(),
      gpuHits: this._stats.gpuHits,
      gpuMisses: this._stats.gpuMisses,
      gpuEvictions: this._stats.gpuEvictions,
      storageCount: storageStats.count,
      storageBytes: storageStats.bytes,
      lastClearedAt: this._stats.lastClearedAt,
    };
  }

  async clearAll({ renderer = null, preserveActiveGpu = false, onAfterClear = null } = {}) {
    const gpuResult = preserveActiveGpu ? this.evictInactiveGpu() : this.evictAllGpu();

    if (renderer?.renderLists && typeof renderer.renderLists.dispose === 'function') {
      try {
        renderer.renderLists.dispose();
      } catch {
        // Ignore renderer renderList cleanup errors.
      }
    }

    let storageKeysCleared = 0;
    let storageBytesCleared = 0;
    if (this.storage) {
      try {
        const keys = [];
        for (let i = 0; i < this.storage.length; i += 1) {
          const key = this.storage.key(i);
          if (key && key.startsWith('cc_showcase_') && !isProtectedStorageKey(key)) {
            keys.push(key);
          }
        }
        for (const key of keys) {
          const val = this.storage.getItem(key) || '';
          storageBytesCleared += (key.length + val.length) * 2;
          this.storage.removeItem(key);
          storageKeysCleared += 1;
        }
        this.storage.setItem(STORAGE_VERSION_KEY, CACHE_SCHEMA_VERSION);
      } catch {
        // Ignore storage clear errors.
      }
    }

    let cacheBucketsCleared = 0;
    if (typeof globalThis !== 'undefined' && 'caches' in globalThis) {
      try {
        const names = await globalThis.caches.keys();
        for (const name of names) {
          if (name.startsWith(CACHE_STORAGE_PREFIX)) {
            if (await globalThis.caches.delete(name)) {
              cacheBucketsCleared += 1;
            }
          }
        }
      } catch {
        // CacheStorage unavailable.
      }
    }

    const preservedAnnotationsCount = readPreservedAnnotationCount(this.storage);
    this._stats.lastClearedAt = Date.now();
    const result = {
      gpuEntriesFreed: gpuResult.gpuEntriesFreed,
      estimatedBytesFreed: gpuResult.estimatedBytesFreed + storageBytesCleared,
      storageKeysCleared,
      cacheBucketsCleared,
      preservedAnnotationsCount,
    };

    onAfterClear?.(result);
    this._emitChange();

    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      try {
        window.dispatchEvent(new CustomEvent('showcase-cache-cleared', { detail: result }));
      } catch {
        // Ignore CustomEvent failure in constrained runtimes.
      }
    }

    return result;
  }
}

let sharedInstance = null;

export function getShowcaseCacheManager() {
  if (!sharedInstance) {
    sharedInstance = new ShowcaseCacheManager();
  }
  return sharedInstance;
}
