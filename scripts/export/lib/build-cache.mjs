/**
 * @file scripts/export/lib/build-cache.mjs
 * Session 0 M4 Wave W403 Seat 403A: Content-Addressed Incremental Bake Cache.
 *
 * Computes deterministic cache keys incorporating all transitive dependencies,
 * semantic material table digest, transform, baker version, config, and platform.
 * Supports reverse-dependency closure invalidation and corrupt-cache detection/eviction.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export class BuildCacheError extends Error {
  constructor(code, message, detail = {}) {
    super(message);
    this.name = 'BuildCacheError';
    this.code = code;
    this.detail = detail;
  }
}

export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    if (typeof value === 'number' && !Number.isFinite(value)) return 'null';
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys
    .filter((k) => value[k] !== undefined)
    .map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`)
    .join(',')}}`;
}

export function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

/**
 * Returns sorted transitive dependency IDs for `assetId` from adjacency map `{ id -> string[] }`.
 */
export function computeTransitiveDeps(assetId, depGraph) {
  const visited = new Set();
  const stack = [...(depGraph[assetId] || [])];
  while (stack.length > 0) {
    const dep = stack.pop();
    if (visited.has(dep)) continue;
    visited.add(dep);
    for (const next of depGraph[dep] || []) {
      if (!visited.has(next)) stack.push(next);
    }
  }
  return [...visited].sort();
}

/**
 * Returns sorted reverse-dependency closure (all asset IDs that directly or transitively
 * depend on any ID in `changedIds`, including any changed asset IDs themselves).
 */
export function computeReverseClosure(changedIds, depGraph) {
  const reverseAdj = {};
  for (const [node, deps] of Object.entries(depGraph)) {
    for (const d of deps || []) {
      if (!reverseAdj[d]) reverseAdj[d] = [];
      reverseAdj[d].push(node);
    }
  }
  const affected = new Set();
  const queue = [...changedIds];
  while (queue.length > 0) {
    const cur = queue.shift();
    if (affected.has(cur)) continue;
    affected.add(cur);
    for (const parent of reverseAdj[cur] || []) {
      if (!affected.has(parent)) queue.push(parent);
    }
  }
  return [...affected].sort();
}

/**
 * Deterministic bake cache key combining:
 * assetId + sourceHash + all transitive dependencies + semantic table digest +
 * transform + bakerVersion + config + platform.
 */
export function computeCacheKey({
  assetId,
  sourceHash,
  transitiveDepHashes,
  semanticTableDigest,
  transform,
  bakerVersion,
  config,
  platform,
}) {
  const sortedDeps = Object.entries(transitiveDepHashes || {})
    .sort((a, b) => a[0].localeCompare(b[0]));
  return sha256Hex(
    canonicalJson({
      assetId,
      sourceHash,
      transitiveDeps: sortedDeps,
      semanticTableDigest,
      transform: transform || null,
      bakerVersion,
      config: config || {},
      platform,
    }),
  );
}

export class BuildCache {
  constructor(cacheDir) {
    this.cacheDir = cacheDir;
    this.hits = 0;
    this.misses = 0;
    this.corruptEvictions = 0;
    fs.mkdirSync(this.cacheDir, { recursive: true });
  }

  entryPath(assetId, key) {
    const safeId = String(assetId).replace(/[^a-zA-Z0-9._-]/g, '_');
    return path.join(this.cacheDir, `${safeId}.${key.slice(0, 16)}.json`);
  }

  lookup(assetId, key) {
    const filePath = this.entryPath(assetId, key);
    if (!fs.existsSync(filePath)) {
      this.misses += 1;
      return { hit: false, corrupt: false, entry: null };
    }
    try {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.key !== key || !parsed.payload || typeof parsed.payloadSha256 !== 'string') {
        throw new Error('malformed cache envelope');
      }
      const recomputed = sha256Hex(canonicalJson(parsed.payload));
      if (recomputed !== parsed.payloadSha256) {
        throw new Error('payload checksum mismatch');
      }
      this.hits += 1;
      return { hit: true, corrupt: false, entry: parsed };
    } catch (_err) {
      // Corrupt cache entry: evict and report miss so caller re-bakes cleanly
      try {
        fs.rmSync(filePath, { force: true });
      } catch (_rmErr) {
        // ignore cleanup error
      }
      this.corruptEvictions += 1;
      this.misses += 1;
      return { hit: false, corrupt: true, entry: null };
    }
  }

  store(assetId, key, payload) {
    const filePath = this.entryPath(assetId, key);
    const payloadSha256 = sha256Hex(canonicalJson(payload));
    const envelope = {
      assetId,
      key,
      payloadSha256,
      payload,
    };
    const tmpPath = `${filePath}.tmp.${process.pid}`;
    const serialized = `${JSON.stringify(envelope, null, 2)}\n`;
    fs.writeFileSync(tmpPath, serialized, 'utf8');
    // Verify temp file before atomic rename
    const verifyRaw = fs.readFileSync(tmpPath, 'utf8');
    if (sha256Hex(verifyRaw) !== sha256Hex(serialized)) {
      fs.rmSync(tmpPath, { force: true });
      throw new BuildCacheError('CACHE_WRITE_VERIFY_FAILED', `temp write verify failed for ${assetId}`);
    }
    fs.renameSync(tmpPath, filePath);
    return envelope;
  }

  stats() {
    return {
      hits: this.hits,
      misses: this.misses,
      corruptEvictions: this.corruptEvictions,
    };
  }
}
