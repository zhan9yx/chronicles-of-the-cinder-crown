/**
 * @file src/workers/FrameUploadQueue.js
 * Main-thread time-sliced GPU upload & BufferGeometry assembly queue (WP-01-06).
 *
 * Enforces:
 * - Default per-frame BufferGeometry upload & scene mount budget <= 1.5ms.
 * - Normal single-frame mesh submission target <= 3.0ms.
 * - Zero-copy hardware-normalized BufferAttribute binding (Float32 positions/uvs,
 *   normalized Int8 normals, normalized Uint8 colors & metalness, Uint32 indices).
 * - Strict epoch barrier: stale epoch results queued before a seed switch or dungeon
 *   transition are 100% dropped and any partially prepared geometries are disposed.
 */

import * as THREE from 'three';
import { validateChunkResult } from './ChunkBuildProtocol.js';

function defaultNow() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

/**
 * Wraps a pure-TypedArray mesh layer from ChunkResult into a ready-to-render THREE.BufferGeometry
 * using zero-copy hardware-normalized BufferAttributes.
 */
export function buildBufferGeometryFromLayer(layer, options = {}) {
  if (!layer || !(layer.positions instanceof Float32Array) || layer.positions.length === 0) {
    return null;
  }
  const vertexCount = (layer.positions.length / 3) | 0;
  if (vertexCount <= 0) return null;

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(layer.positions, 3));

  if (layer.normals instanceof Float32Array && layer.normals.length === vertexCount * 3) {
    geom.setAttribute('normal', new THREE.BufferAttribute(layer.normals, 3));
  } else if (layer.normals instanceof Int8Array && layer.normals.length === vertexCount * 3) {
    geom.setAttribute('normal', new THREE.BufferAttribute(layer.normals, 3, true));
  }

  if (layer.colors instanceof Float32Array && layer.colors.length === vertexCount * 3) {
    geom.setAttribute('color', new THREE.BufferAttribute(layer.colors, 3));
  } else if (layer.colors instanceof Uint8Array && layer.colors.length === vertexCount * 3) {
    geom.setAttribute('color', new THREE.BufferAttribute(layer.colors, 3, true));
  }

  if (layer.uvs instanceof Float32Array && layer.uvs.length === vertexCount * 2) {
    geom.setAttribute('uv', new THREE.BufferAttribute(layer.uvs, 2));
  } else if (!options.isWater) {
    geom.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(vertexCount * 2), 2));
  }

  if (options.isWater) {
    if (layer.waterDepths instanceof Float32Array && layer.waterDepths.length === vertexCount) {
      geom.setAttribute('aWaterDepth', new THREE.BufferAttribute(layer.waterDepths, 1));
    }
  } else if (layer.metals instanceof Uint8Array && layer.metals.length === vertexCount) {
    geom.setAttribute('aMetal', new THREE.BufferAttribute(layer.metals, 1, true));
  } else if (layer.metals instanceof Float32Array && layer.metals.length === vertexCount) {
    geom.setAttribute('aMetal', new THREE.BufferAttribute(layer.metals, 1));
  } else {
    geom.setAttribute('aMetal', new THREE.BufferAttribute(new Uint8Array(vertexCount), 1, true));
  }

  if ((layer.indices instanceof Uint32Array || layer.indices instanceof Uint16Array) && layer.indices.length > 0) {
    geom.setIndex(new THREE.BufferAttribute(layer.indices, 1));
  }

  if (layer.bounds instanceof Float32Array && layer.bounds.length >= 6) {
    const b = layer.bounds;
    const minV = new THREE.Vector3(b[0], b[1], b[2]);
    const maxV = new THREE.Vector3(b[3], b[4], b[5]);
    geom.boundingBox = new THREE.Box3(minV, maxV);
    const cx = (b[0] + b[3]) * 0.5;
    const cy = (b[1] + b[4]) * 0.5;
    const cz = (b[2] + b[5]) * 0.5;
    geom.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(cx, cy, cz),
      Math.hypot(b[3] - cx, b[4] - cy, b[5] - cz)
    );
  } else {
    geom.computeBoundingBox();
    geom.computeBoundingSphere();
  }

  return geom;
}

/**
 * Converts a pure-numeric ChunkResult into assembled Three.js BufferGeometries on the main thread.
 */
export function assembleChunkGeometries(chunkResult) {
  const solidGeometry =
    chunkResult.positions && chunkResult.positions.length > 0
      ? buildBufferGeometryFromLayer(
          {
            positions: chunkResult.positions,
            normals: chunkResult.normals,
            colors: chunkResult.colors,
            uvs: chunkResult.uvs,
            metals: chunkResult.metals,
            indices: chunkResult.indices,
            bounds: chunkResult.bounds,
          },
          { isEmissive: false, isWater: false }
        )
      : null;

  const emissiveGeometry = chunkResult.emissiveLayer
    ? buildBufferGeometryFromLayer(chunkResult.emissiveLayer, { isEmissive: true, isWater: false })
    : null;

  const subseaGeometry = chunkResult.subseaLayer
    ? buildBufferGeometryFromLayer(chunkResult.subseaLayer, { isEmissive: false, isWater: false })
    : null;

  const waterGeometry = chunkResult.waterLayer
    ? buildBufferGeometryFromLayer(chunkResult.waterLayer, { isEmissive: false, isWater: true })
    : null;

  return {
    solidGeometry,
    emissiveGeometry,
    subseaGeometry,
    waterGeometry,
  };
}

function disposePreparedGeometries(prepared) {
  if (!prepared) return;
  if (prepared.solidGeometry) prepared.solidGeometry.dispose();
  if (prepared.emissiveGeometry) prepared.emissiveGeometry.dispose();
  if (prepared.subseaGeometry) prepared.subseaGeometry.dispose();
  if (prepared.waterGeometry) prepared.waterGeometry.dispose();
}

export class FrameUploadQueue {
  /**
   * @param {object} [options]
   * @param {number} [options.frameBudgetMs=1.5]
   * @param {number} [options.hardFrameCapMs=3.0]
   * @param {number} [options.maxUploadsPerFrame=8]
   * @param {number} [options.initialEpoch=0]
   * @param {() => number} [options.nowFn]
   * @param {(chunkResult: object, geometries: object) => unknown} [options.onMount]
   */
  constructor(options = {}) {
    this.frameBudgetMs = Math.max(0.1, Number(options.frameBudgetMs ?? 1.5));
    this.hardFrameCapMs = Math.max(this.frameBudgetMs, Number(options.hardFrameCapMs ?? 3.0));
    this.maxUploadsPerFrame = Math.max(1, Math.trunc(options.maxUploadsPerFrame ?? 8));
    this.nowFn = typeof options.nowFn === 'function' ? options.nowFn : defaultNow;
    this.onMount = typeof options.onMount === 'function' ? options.onMount : null;

    this._epoch = Number.isInteger(options.initialEpoch) && options.initialEpoch >= 0 ? options.initialEpoch : 0;
    this._queue = [];
    this._byKey = new Map();
    this._dirtyOrder = false;

    this.stats = {
      enqueued: 0,
      uploadedChunks: 0,
      droppedStaleChunks: 0,
      cancelledChunks: 0,
      budgetTruncations: 0,
      totalFlushCalls: 0,
      lastFlushMs: 0,
      maxFlushMs: 0,
    };
  }

  get epoch() {
    return this._epoch;
  }

  get pendingCount() {
    return this._queue.length;
  }

  /**
   * Updates the active world epoch and immediately purges + disposes any queued stale items.
   */
  setEpoch(nextEpoch) {
    if (!Number.isInteger(nextEpoch) || nextEpoch < 0) {
      throw new RangeError(`FrameUploadQueue.setEpoch expected integer >= 0, received ${nextEpoch}`);
    }
    this._epoch = nextEpoch;
    let dropped = 0;
    const kept = [];
    this._byKey.clear();

    for (let i = 0; i < this._queue.length; i++) {
      const entry = this._queue[i];
      if (entry.result.epoch !== nextEpoch) {
        disposePreparedGeometries(entry.prepared);
        dropped += 1;
      } else {
        kept.push(entry);
        this._byKey.set(entry.key, entry);
      }
    }

    this._queue = kept;
    this.stats.droppedStaleChunks += dropped;
    return dropped;
  }

  /**
   * Enqueues a completed pure-numeric ChunkResult for budgeted main-thread GPU assembly.
   */
  enqueue(chunkResult, priority = 0, mountCallback = null) {
    if (!chunkResult || typeof chunkResult !== 'object') {
      return { accepted: false, reason: 'invalid_result' };
    }
    if (chunkResult.epoch !== this._epoch) {
      this.stats.droppedStaleChunks += 1;
      return { accepted: false, reason: 'stale_epoch' };
    }
    const validation = validateChunkResult(chunkResult);
    if (!validation.ok) {
      const first = validation.errors[0];
      throw new TypeError(`[FrameUploadQueue] Invalid ChunkResult (${first.code} at ${first.path}): ${first.message}`);
    }

    const key = chunkResult.key;
    const effPriority = Number.isFinite(priority)
      ? Number(priority)
      : Number.isFinite(chunkResult.priority)
        ? Number(chunkResult.priority)
        : 0;

    const existing = this._byKey.get(key);
    if (existing) {
      disposePreparedGeometries(existing.prepared);
      existing.result = chunkResult;
      existing.priority = effPriority;
      existing.stage = 0;
      existing.prepared = null;
      existing.mountCallback = mountCallback || existing.mountCallback;
      this._dirtyOrder = true;
      return { accepted: true, replaced: true, key };
    }

    const entry = {
      key,
      result: chunkResult,
      priority: effPriority,
      stage: 0, // 0 = needs BufferGeometry assembly, 1 = needs scene Mesh mount
      prepared: null,
      mountCallback,
    };
    this._queue.push(entry);
    this._byKey.set(key, entry);
    this._dirtyOrder = true;
    this.stats.enqueued += 1;
    return { accepted: true, replaced: false, key };
  }

  /**
   * Cancels a specific pending chunk upload by key ("cx,cz") and disposes prepared geometries.
   */
  cancelChunk(key) {
    const entry = this._byKey.get(key);
    if (!entry) return false;
    disposePreparedGeometries(entry.prepared);
    this._byKey.delete(key);
    const idx = this._queue.indexOf(entry);
    if (idx >= 0) this._queue.splice(idx, 1);
    this.stats.cancelledChunks += 1;
    return true;
  }

  /**
   * Re-prioritizes pending uploads using a scorer `(cx, cz, entry) => number`.
   */
  reprioritize(scoreFn) {
    if (typeof scoreFn !== 'function' || this._queue.length <= 1) return;
    for (let i = 0; i < this._queue.length; i++) {
      const entry = this._queue[i];
      entry.priority = Number(scoreFn(entry.result.cx, entry.result.cz, entry)) || 0;
    }
    this._dirtyOrder = true;
  }

  _ensureSorted() {
    if (!this._dirtyOrder || this._queue.length <= 1) {
      this._dirtyOrder = false;
      return;
    }
    this._queue.sort((a, b) => b.priority - a.priority);
    this._dirtyOrder = false;
  }

  /**
   * Processes pending BufferGeometry creation and scene mounting within `budgetMs` (default 1.5ms).
   * Guarantees forward progress (at least 1 micro-stage per non-empty flush) while truncating
   * remaining items cleanly across subsequent frames.
   */
  flushFrame(budgetOverrideMs = undefined) {
    const budgetMs =
      budgetOverrideMs !== undefined && Number.isFinite(budgetOverrideMs)
        ? Math.max(0.05, Number(budgetOverrideMs))
        : this.frameBudgetMs;

    const startMs = this.nowFn();
    this.stats.totalFlushCalls += 1;

    if (this._queue.length === 0) {
      this.stats.lastFlushMs = 0;
      return {
        uploadedCount: 0,
        mountedRecords: [],
        elapsedMs: 0,
        remainingCount: 0,
        truncatedByBudget: false,
      };
    }

    this._ensureSorted();

    let uploadedCount = 0;
    let microStepsExecuted = 0;
    let truncatedByBudget = false;
    const mountedRecords = [];

    while (this._queue.length > 0 && uploadedCount < this.maxUploadsPerFrame) {
      if (microStepsExecuted > 0) {
        const elapsedSoFar = this.nowFn() - startMs;
        if (elapsedSoFar >= budgetMs) {
          truncatedByBudget = true;
          this.stats.budgetTruncations += 1;
          break;
        }
      }

      const head = this._queue[0];

      // Secondary epoch safety check right before GPU upload / mount
      if (head.result.epoch !== this._epoch) {
        disposePreparedGeometries(head.prepared);
        this._queue.shift();
        this._byKey.delete(head.key);
        this.stats.droppedStaleChunks += 1;
        continue;
      }

      if (head.stage === 0) {
        head.prepared = assembleChunkGeometries(head.result);
        head.stage = 1;
        microStepsExecuted += 1;

        const elapsedAfterAssemble = this.nowFn() - startMs;
        if (elapsedAfterAssemble >= budgetMs) {
          truncatedByBudget = true;
          this.stats.budgetTruncations += 1;
          break;
        }
      }

      this._queue.shift();
      this._byKey.delete(head.key);

      const cb = head.mountCallback || this.onMount;
      let mounted = null;
      if (typeof cb === 'function') {
        mounted = cb(head.result, head.prepared);
      } else {
        mounted = {
          key: head.key,
          epoch: head.result.epoch,
          geometries: head.prepared,
          result: head.result,
        };
      }

      uploadedCount += 1;
      microStepsExecuted += 1;
      this.stats.uploadedChunks += 1;
      mountedRecords.push(mounted);
    }

    const totalElapsedMs = Math.max(0, this.nowFn() - startMs);
    this.stats.lastFlushMs = totalElapsedMs;
    if (totalElapsedMs > this.stats.maxFlushMs) {
      this.stats.maxFlushMs = totalElapsedMs;
    }

    return {
      uploadedCount,
      mountedRecords,
      elapsedMs: totalElapsedMs,
      remainingCount: this._queue.length,
      truncatedByBudget,
    };
  }

  clear() {
    for (let i = 0; i < this._queue.length; i++) {
      disposePreparedGeometries(this._queue[i].prepared);
    }
    this._queue.length = 0;
    this._byKey.clear();
    this._dirtyOrder = false;
  }

  getStats() {
    return {
      epoch: this._epoch,
      pendingCount: this._queue.length,
      frameBudgetMs: this.frameBudgetMs,
      hardFrameCapMs: this.hardFrameCapMs,
      ...this.stats,
    };
  }

  dispose() {
    this.clear();
    this.onMount = null;
  }
}
