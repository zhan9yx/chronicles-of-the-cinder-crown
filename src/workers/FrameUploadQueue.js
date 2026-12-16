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
import { BufferOwnership } from '../core/geometry/BufferOwnership.js';
import { validateChunkResult } from './ChunkBuildProtocol.js';
import { estimateChunkGeometryBytes } from './StreamingPolicy.js';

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
 * When `leaseOptions.bufferOwnership` is provided, geometries are acquired through it as owned leases.
 */
export function assembleChunkGeometries(chunkResult, leaseOptions = null) {
  const owner = leaseOptions && leaseOptions.bufferOwnership ? leaseOptions.bufferOwnership : null;
  const leasePrefix = leaseOptions && leaseOptions.leasePrefix ? leaseOptions.leasePrefix : chunkResult.key || 'chunk';
  const leases = [];
  const createOrLease = (layerName, layer, opts) => {
    if (!layer || !(layer.positions instanceof Float32Array) || layer.positions.length === 0) {
      return null;
    }
    if (!owner) {
      return buildBufferGeometryFromLayer(layer, opts);
    }
    const acquired = owner.acquire(`${leasePrefix}:${layerName}`, { layer, options: opts });
    leases.push(acquired);
    return acquired.geometry;
  };

  try {
    const solidGeometry =
      chunkResult.positions && chunkResult.positions.length > 0
        ? createOrLease(
            'solid',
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
      ? createOrLease('emissive', chunkResult.emissiveLayer, { isEmissive: true, isWater: false })
      : null;

    const subseaGeometry = chunkResult.subseaLayer
      ? createOrLease('subsea', chunkResult.subseaLayer, { isEmissive: false, isWater: false })
      : null;

    const waterGeometry = chunkResult.waterLayer
      ? createOrLease('water', chunkResult.waterLayer, { isEmissive: false, isWater: true })
      : null;

    const out = {
      solidGeometry,
      emissiveGeometry,
      subseaGeometry,
      waterGeometry,
    };
    if (owner) {
      out.leases = leases;
    }
    return out;
  } catch (err) {
    for (let i = 0; i < leases.length; i++) {
      try {
        leases[i].release();
      } catch {
        // Ignore rollback release error
      }
    }
    throw err;
  }
}

function releaseRawPrepared(prepared) {
  if (!prepared) return;
  if (Array.isArray(prepared.leases) && prepared.leases.length > 0) {
    for (let i = 0; i < prepared.leases.length; i++) {
      prepared.leases[i].release();
    }
    return;
  }
  if (prepared.solidGeometry) prepared.solidGeometry.dispose();
  if (prepared.emissiveGeometry) prepared.emissiveGeometry.dispose();
  if (prepared.subseaGeometry) prepared.subseaGeometry.dispose();
  if (prepared.waterGeometry) prepared.waterGeometry.dispose();
}

function disposePreparedGeometries(prepared) {
  if (!prepared) return;
  if (typeof prepared.release === 'function') {
    prepared.release();
    return;
  }
  releaseRawPrepared(prepared);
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
    this.maxPendingUploads =
      Number.isInteger(options.maxPendingUploads) && options.maxPendingUploads >= 0
        ? options.maxPendingUploads
        : Infinity;
    this.maxUploadBytesPerFrame =
      typeof options.maxUploadBytesPerFrame === 'number' &&
      Number.isFinite(options.maxUploadBytesPerFrame) &&
      options.maxUploadBytesPerFrame > 0
        ? options.maxUploadBytesPerFrame
        : Infinity;
    this.maxGpuBytes =
      typeof options.maxGpuBytes === 'number' &&
      Number.isFinite(options.maxGpuBytes) &&
      options.maxGpuBytes >= 0
        ? options.maxGpuBytes
        : Infinity;
    this.nowFn = typeof options.nowFn === 'function' ? options.nowFn : defaultNow;
    this.onMount = typeof options.onMount === 'function' ? options.onMount : null;
    this.onMemoryReject = typeof options.onMemoryReject === 'function' ? options.onMemoryReject : null;

    this._bufferScope = options.bufferScope || null;
    this._bufferOwnership = options.bufferOwnership || null;
    this._ownsBufferOwnership = false;
    this._detachScopeDispose = null;
    if (!this._bufferOwnership && this._bufferScope) {
      this._bufferOwnership = new BufferOwnership({
        scope: this._bufferScope,
        createGeometry: (row) => buildBufferGeometryFromLayer(row.layer, row.options),
      });
      this._ownsBufferOwnership = true;
    }
    if (this._bufferScope && typeof this._bufferScope.onDispose === 'function') {
      this._detachScopeDispose = this._bufferScope.onDispose(() => {
        this._handleScopeDisposed();
      });
    }

    this._epoch = Number.isInteger(options.initialEpoch) && options.initialEpoch >= 0 ? options.initialEpoch : 0;
    this._queue = [];
    this._byKey = new Map();
    this._dirtyOrder = false;
    this._leaseSeq = 0;
    this._activeLeases = new Map();
    this._activeLeaseByKey = new Map();
    this._leasedBytes = 0;
    this.disposed = false;

    this.stats = {
      enqueued: 0,
      rejectedQueueFull: 0,
      uploadedChunks: 0,
      uploadedBytesTotal: 0,
      lastFlushBytes: 0,
      maxFlushBytes: 0,
      droppedStaleChunks: 0,
      cancelledChunks: 0,
      budgetTruncations: 0,
      byteBudgetTruncations: 0,
      oversizedUploads: 0,
      memoryBudgetRejections: 0,
      peakLeasedGpuBytes: 0,
      releasedLeases: 0,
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

  get leasedGpuBytes() {
    return this._leasedBytes;
  }

  get activeLeaseCount() {
    return this._activeLeases.size;
  }

  _finalizeOwnedBufferOwnership() {
    if (this._ownsBufferOwnership && this._bufferOwnership) {
      this._bufferOwnership.dispose();
      this._bufferOwnership = null;
      this._ownsBufferOwnership = false;
    }
    if (this._detachScopeDispose) {
      this._detachScopeDispose();
      this._detachScopeDispose = null;
    }
  }

  _handleScopeDisposed() {
    for (const lease of this._activeLeases.values()) {
      lease.released = true;
    }
    this._activeLeases.clear();
    this._activeLeaseByKey.clear();
    this._leasedBytes = 0;
    this._queue.length = 0;
    this._byKey.clear();
    this._dirtyOrder = false;
    if (this._ownsBufferOwnership) {
      this._bufferOwnership = null;
      this._ownsBufferOwnership = false;
    }
    this._detachScopeDispose = null;
  }

  _attachLease(key, rawPrepared, fallbackBytes) {
    const measured = estimateChunkGeometryBytes(rawPrepared);
    const bytes = measured > 0 ? measured : fallbackBytes;
    if (this._leasedBytes + bytes > this.maxGpuBytes) {
      return { ok: false, bytes };
    }
    const id = ++this._leaseSeq;
    const lease = {
      id,
      key,
      bytes,
      released: false,
      release: () => {
        if (lease.released) return;
        lease.released = true;
        this._activeLeases.delete(id);
        if (this._activeLeaseByKey.get(key) === lease) {
          this._activeLeaseByKey.delete(key);
        }
        this._leasedBytes = Math.max(0, this._leasedBytes - lease.bytes);
        this.stats.releasedLeases += 1;
        releaseRawPrepared(rawPrepared);
        if (this.disposed && this._activeLeases.size === 0) {
          this._finalizeOwnedBufferOwnership();
        }
      },
    };
    this._activeLeases.set(id, lease);
    this._leasedBytes += bytes;
    if (this._leasedBytes > this.stats.peakLeasedGpuBytes) {
      this.stats.peakLeasedGpuBytes = this._leasedBytes;
    }
    rawPrepared.byteLength = bytes;
    rawPrepared.leaseId = id;
    rawPrepared.release = lease.release;
    return { ok: true, lease, bytes };
  }

  /**
   * Releases the tracked GPU geometry lease for a mounted chunk key ("cx,cz").
   */
  releaseChunk(key) {
    const lease = this._activeLeaseByKey.get(key);
    if (!lease) return false;
    lease.release();
    return true;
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
    if (this.disposed) {
      return { ok: false, accepted: false, reason: 'queue_disposed' };
    }
    if (this._bufferScope?.disposed) {
      return { ok: false, accepted: false, reason: 'scope_disposed' };
    }
    if (!chunkResult || typeof chunkResult !== 'object') {
      return { ok: false, accepted: false, reason: 'invalid_result' };
    }
    if (chunkResult.epoch !== this._epoch) {
      this.stats.droppedStaleChunks += 1;
      return { ok: false, accepted: false, reason: 'stale_epoch' };
    }
    const validation = validateChunkResult(chunkResult);
    if (!validation.ok) {
      const first = validation.errors[0];
      throw new TypeError(`[FrameUploadQueue] Invalid ChunkResult (${first.code} at ${first.path}): ${first.message}`);
    }

    const key = chunkResult.key;
    const byteLength = estimateChunkGeometryBytes(chunkResult);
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
      existing.byteLength = byteLength;
      existing.stage = 0;
      existing.prepared = null;
      existing.lease = null;
      existing.mountCallback = mountCallback || existing.mountCallback;
      this._dirtyOrder = true;
      return { ok: true, accepted: true, replaced: true, key };
    }

    if (this._queue.length >= this.maxPendingUploads) {
      this.stats.rejectedQueueFull += 1;
      return { ok: false, accepted: false, reason: 'queue_full', key };
    }

    const entry = {
      key,
      result: chunkResult,
      priority: effPriority,
      byteLength,
      stage: 0, // 0 = needs BufferGeometry assembly, 1 = needs scene Mesh mount
      prepared: null,
      lease: null,
      mountCallback,
    };
    this._queue.push(entry);
    this._byKey.set(key, entry);
    this._dirtyOrder = true;
    this.stats.enqueued += 1;
    return { ok: true, accepted: true, replaced: false, key };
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

    if (this.disposed || this._bufferScope?.disposed || this._queue.length === 0) {
      if (this._bufferScope?.disposed) {
        this._handleScopeDisposed();
      }
      this.stats.lastFlushMs = 0;
      this.stats.lastFlushBytes = 0;
      return {
        uploadedCount: 0,
        uploadedBytes: 0,
        mountedRecords: [],
        elapsedMs: 0,
        remainingCount: this._queue.length,
        truncatedByBudget: false,
        truncatedByBytes: false,
        truncatedByMemory: false,
        rejectedMemoryKeys: [],
        leasedGpuBytes: this._leasedBytes,
      };
    }

    this._ensureSorted();

    let uploadedCount = 0;
    let uploadedBytes = 0;
    let microStepsExecuted = 0;
    let truncatedByBudget = false;
    let truncatedByBytes = false;
    let truncatedByMemory = false;
    const rejectedMemoryKeys = [];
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

      if (uploadedCount > 0 && uploadedBytes + head.byteLength > this.maxUploadBytesPerFrame) {
        truncatedByBytes = true;
        truncatedByBudget = true;
        this.stats.byteBudgetTruncations += 1;
        break;
      }

      if (head.stage === 0) {
        if (head.byteLength > this.maxGpuBytes) {
          this._queue.shift();
          this._byKey.delete(head.key);
          this.stats.memoryBudgetRejections += 1;
          rejectedMemoryKeys.push(head.key);
          if (this.onMemoryReject) {
            this.onMemoryReject({
              key: head.key,
              epoch: head.result.epoch,
              byteLength: head.byteLength,
              maxGpuBytes: this.maxGpuBytes,
              leasedGpuBytes: this._leasedBytes,
              reason: 'chunk_exceeds_gpu_budget',
            });
          }
          continue;
        }
        if (this._leasedBytes + head.byteLength > this.maxGpuBytes) {
          truncatedByMemory = true;
          truncatedByBudget = true;
          this.stats.memoryBudgetRejections += 1;
          break;
        }

        const leaseOpts = this._bufferOwnership
          ? { bufferOwnership: this._bufferOwnership, leasePrefix: `${head.result.epoch}:${head.key}:${this._leaseSeq + 1}` }
          : null;
        const rawPrepared = assembleChunkGeometries(head.result, leaseOpts);
        const attached = this._attachLease(head.key, rawPrepared, head.byteLength);
        if (!attached.ok) {
          releaseRawPrepared(rawPrepared);
          this.stats.memoryBudgetRejections += 1;
          if (attached.bytes > this.maxGpuBytes) {
            this._queue.shift();
            this._byKey.delete(head.key);
            rejectedMemoryKeys.push(head.key);
            if (this.onMemoryReject) {
              this.onMemoryReject({
                key: head.key,
                epoch: head.result.epoch,
                byteLength: attached.bytes,
                maxGpuBytes: this.maxGpuBytes,
                leasedGpuBytes: this._leasedBytes,
                reason: 'chunk_exceeds_gpu_budget',
              });
            }
            continue;
          }
          truncatedByMemory = true;
          truncatedByBudget = true;
          break;
        }

        head.prepared = rawPrepared;
        head.lease = attached.lease;
        head.byteLength = attached.bytes;
        head.stage = 1;
        microStepsExecuted += 1;

        const elapsedAfterAssemble = this.nowFn() - startMs;
        if (elapsedAfterAssemble >= budgetMs) {
          truncatedByBudget = true;
          this.stats.budgetTruncations += 1;
          break;
        }
      }

      if (uploadedCount > 0 && uploadedBytes + head.byteLength > this.maxUploadBytesPerFrame) {
        truncatedByBytes = true;
        truncatedByBudget = true;
        this.stats.byteBudgetTruncations += 1;
        break;
      }

      this._queue.shift();
      this._byKey.delete(head.key);

      const cb = head.mountCallback || this.onMount;
      let mounted = null;
      if (typeof cb === 'function') {
        try {
          mounted = cb(head.result, head.prepared);
        } catch (err) {
          disposePreparedGeometries(head.prepared);
          throw err;
        }
        if (mounted === null) {
          disposePreparedGeometries(head.prepared);
        }
      } else {
        mounted = {
          key: head.key,
          epoch: head.result.epoch,
          geometries: head.prepared,
          result: head.result,
          byteLength: head.byteLength,
          release: head.prepared?.release || (() => {}),
        };
      }

      if (head.lease && !head.lease.released) {
        const priorLease = this._activeLeaseByKey.get(head.key);
        if (priorLease && priorLease !== head.lease) {
          priorLease.release();
        }
        this._activeLeaseByKey.set(head.key, head.lease);
      }

      uploadedCount += 1;
      uploadedBytes += head.byteLength;
      microStepsExecuted += 1;
      this.stats.uploadedChunks += 1;
      this.stats.uploadedBytesTotal += head.byteLength;
      mountedRecords.push(mounted);

      if (head.byteLength > this.maxUploadBytesPerFrame) {
        this.stats.oversizedUploads += 1;
        if (this._queue.length > 0) {
          truncatedByBytes = true;
          truncatedByBudget = true;
        }
        break;
      }
    }

    const totalElapsedMs = Math.max(0, this.nowFn() - startMs);
    this.stats.lastFlushMs = totalElapsedMs;
    if (totalElapsedMs > this.stats.maxFlushMs) {
      this.stats.maxFlushMs = totalElapsedMs;
    }
    this.stats.lastFlushBytes = uploadedBytes;
    if (uploadedBytes > this.stats.maxFlushBytes) {
      this.stats.maxFlushBytes = uploadedBytes;
    }

    return {
      uploadedCount,
      uploadedBytes,
      mountedRecords,
      elapsedMs: totalElapsedMs,
      remainingCount: this._queue.length,
      truncatedByBudget,
      truncatedByBytes,
      truncatedByMemory,
      rejectedMemoryKeys,
      leasedGpuBytes: this._leasedBytes,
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
      maxPendingUploads: this.maxPendingUploads,
      maxUploadsPerFrame: this.maxUploadsPerFrame,
      maxUploadBytesPerFrame: this.maxUploadBytesPerFrame,
      maxGpuBytes: this.maxGpuBytes,
      leasedGpuBytes: this._leasedBytes,
      activeLeases: this._activeLeases.size,
      frameBudgetMs: this.frameBudgetMs,
      hardFrameCapMs: this.hardFrameCapMs,
      disposed: this.disposed,
      ...this.stats,
    };
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.clear();
    this.onMount = null;
    this.onMemoryReject = null;
    if (this._activeLeases.size === 0) {
      this._finalizeOwnedBufferOwnership();
    }
  }
}
