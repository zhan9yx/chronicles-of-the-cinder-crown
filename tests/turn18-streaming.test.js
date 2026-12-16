/**
 * @file tests/turn18-streaming.test.js
 * WP-18D automated verification for budget-derived streaming policy, bounded
 * worker pool and upload queue limits, GPU buffer leases, same-seed sync vs
 * worker chunk equivalence, explicit fallback reasons, late stale-epoch
 * packet rejection, and UnifiedOpenWorldDirector streaming forwarding.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import {
  CHUNK_BASE_VOXEL_SIZE_M,
  CHUNK_COLUMN_COUNT,
  CHUNK_MSG,
  computeChunkResultChecksum,
  formatChunkKey,
  validateChunkResult,
} from '../src/workers/ChunkBuildProtocol.js';
import { attachChunkWorkerEndpoint } from '../src/workers/VoxelChunkWorker.js';
import { ChunkWorkerPool } from '../src/workers/ChunkWorkerPool.js';
import { FrameUploadQueue } from '../src/workers/FrameUploadQueue.js';
import {
  STREAMING_FALLBACK_REASONS,
  STREAMING_TIER_LIMITS,
  estimateChunkGeometryBytes,
  streamingOptions,
} from '../src/workers/StreamingPolicy.js';
import { RenderBudget } from '../src/engine/RenderBudget.js';
import { resolveShaderQualityConfig } from '../src/engine/ShaderQuality.js';
import { desktopProfiles } from '../src/core/asset_runtime/DesktopRenderBudgetManager.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { MacroWorldGraph } from '../src/world/MacroWorldGraph.js';
import {
  ChunkStreamer3D,
  NavGrid3D,
} from '../src/world/MicroVoxelDioramaBuilder.js';
import { UnifiedOpenWorldDirector } from '../src/world/UnifiedOpenWorldDirector.js';

const TEST_SEED = 'CINDER-7042-GORGE';
const ALT_SEED = 'CINDER-7042-ALT-EPOCH';

function makeTinyChunkResult({
  epoch = 0,
  seed = TEST_SEED,
  cx = 0,
  cz = 0,
  lod = 0,
  topVy = 4,
} = {}) {
  const key = formatChunkKey(cx, cz);
  const positions = new Float32Array([
    0, 1, 0,
    1, 1, 0,
    1, 1, 1,
    0, 1, 1,
  ]);
  const normals = new Int8Array([
    0, 127, 0,
    0, 127, 0,
    0, 127, 0,
    0, 127, 0,
  ]);
  const colors = new Uint8Array([
    120, 150, 110,
    120, 150, 110,
    120, 150, 110,
    120, 150, 110,
  ]);
  const uvs = new Float32Array([
    0, 0,
    1, 0,
    1, 1,
    0, 1,
  ]);
  const metals = new Uint8Array([0, 0, 0, 0]);
  const indices = new Uint32Array([0, 1, 2, 0, 2, 3]);
  const bounds = new Float32Array([0, 1, 0, 1, 1, 1]);

  const topVyGrid = new Int16Array(CHUNK_COLUMN_COUNT);
  const surfaceHeight = new Int16Array(CHUNK_COLUMN_COUNT);
  const renderedSurfaceY = new Float32Array(CHUNK_COLUMN_COUNT);
  const surfY = (topVy + 1) * CHUNK_BASE_VOXEL_SIZE_M;
  const surfCm = Math.round(surfY * 100);
  topVyGrid.fill(topVy);
  surfaceHeight.fill(surfCm);
  renderedSurfaceY.fill(surfY);

  const occupancy = new Uint8Array(CHUNK_COLUMN_COUNT >>> 3);
  occupancy[0] = 1;

  const payload = {
    epoch,
    key,
    cx,
    cz,
    lod,
    seed,
    priority: 100,
    generatorVersion: 1,
    voxelSize: CHUNK_BASE_VOXEL_SIZE_M,
    supportVoxelSize: CHUNK_BASE_VOXEL_SIZE_M,
    occupancySy: 1,
    positions,
    normals,
    colors,
    uvs,
    metals,
    indices,
    bounds,
    surfaceHeight,
    topVyGrid,
    renderedSurfaceY,
    occupancy,
    instanceTransforms: new Float32Array(0),
    emissiveLayer: null,
    subseaLayer: null,
    waterLayer: null,
    stats: { solidQuads: 1, emissiveQuads: 0 },
    checksum: '',
  };
  payload.checksum = computeChunkResultChecksum(payload);
  const check = validateChunkResult(payload);
  assert.equal(check.ok, true, `tiny chunk result must be valid: ${JSON.stringify(check.errors)}`);
  return payload;
}

function createFakeWorkerEndpoint({ onPostMessage = null } = {}) {
  const listeners = { message: new Set(), error: new Set() };
  const sent = [];
  let terminated = false;
  let throwNextPost = false;

  const endpoint = {
    sent,
    get terminated() {
      return terminated;
    },
    setThrowNextPost(flag = true) {
      throwNextPost = flag;
    },
    on(event, fn) {
      if (listeners[event]) listeners[event].add(fn);
    },
    removeAllListeners(event) {
      if (event && listeners[event]) {
        listeners[event].clear();
      } else {
        listeners.message.clear();
        listeners.error.clear();
      }
    },
    postMessage(msg) {
      if (terminated) throw new Error('Fake worker already terminated');
      if (throwNextPost) {
        throwNextPost = false;
        throw new Error('Injected postMessage failure');
      }
      sent.push(msg);
      if (typeof onPostMessage === 'function') {
        onPostMessage(msg, endpoint);
      }
    },
    emitMessage(msg) {
      for (const fn of Array.from(listeners.message)) fn(msg);
    },
    emitError(err) {
      for (const fn of Array.from(listeners.error)) fn(err);
    },
    terminate() {
      terminated = true;
      return 0;
    },
  };
  return endpoint;
}

function createProtocolWorkerEndpoint() {
  const hostEndpoint = createFakeWorkerEndpoint();
  const workerSide = {
    on(event, fn) {
      if (event === 'message') workerSide._onMsg = fn;
    },
    postMessage(msg) {
      hostEndpoint.emitMessage(msg);
    },
    close() {
      hostEndpoint.terminate();
    },
  };
  attachChunkWorkerEndpoint(workerSide);
  const origPost = hostEndpoint.postMessage.bind(hostEndpoint);
  hostEndpoint.pendingBuilds = [];
  hostEndpoint.postMessage = (msg) => {
    origPost(msg);
    if (msg.type === CHUNK_MSG.BUILD_CHUNK) {
      hostEndpoint.pendingBuilds.push(msg);
    } else if (workerSide._onMsg) {
      workerSide._onMsg(msg);
    }
  };
  hostEndpoint.flushNext = () => {
    const next = hostEndpoint.pendingBuilds.shift();
    if (next && workerSide._onMsg) workerSide._onMsg(next);
    return Boolean(next);
  };
  hostEndpoint.flushAll = () => {
    let count = 0;
    while (hostEndpoint.flushNext()) count += 1;
    return count;
  };
  return hostEndpoint;
}

function assertTypedArraysEqual(a, b, label) {
  assert.ok(a && b, `${label}: both TypedArrays must exist`);
  assert.equal(a.constructor, b.constructor, `${label}: constructor mismatch`);
  assert.equal(a.length, b.length, `${label}: length mismatch`);
  const ua = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
  const ub = new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
  assert.equal(Buffer.compare(ua, ub), 0, `${label}: byte content mismatch`);
}

function findEligibleWildernessChunk(streamer) {
  const candidates = [
    [6, 6], [-6, 6], [6, -6], [-6, -6],
    [8, 4], [-8, 4], [4, 8], [10, 10],
    [12, 5], [-12, 5], [14, -4], [15, 8],
    [20, 20], [-20, 20], [20, -20], [25, 12],
  ];
  for (const [cx, cz] of candidates) {
    const check = streamer.canBuildChunkInWorker(cx, cz, 0, { ignoreDisabled: true });
    if (check.equivalent) {
      const nextCheck = streamer.canBuildChunkInWorker(cx + 1, cz, 0, { ignoreDisabled: true });
      if (nextCheck.equivalent) return [cx, cz];
    }
  }
  throw new Error('Could not find an eligible wilderness chunk pair for equivalence test');
}

test('Turn 18D.1: streamingOptions enforces default-off, budget monotonicity, no tier upgrade, and strict rejections', () => {
  const def = streamingOptions();
  assert.equal(def.ok, true);
  assert.equal(def.enabled, false);
  assert.equal(def.useWorkers, false);
  assert.equal(def.reason, STREAMING_FALLBACK_REASONS.DISABLED_BY_DEFAULT);
  assert.equal(def.allowWholeMap, false);
  assert.equal(Object.isFrozen(def), true);

  const off = streamingOptions({ enabled: false, budget: 'high' });
  assert.equal(off.ok, true);
  assert.equal(off.useWorkers, false);
  assert.equal(off.reason, STREAMING_FALLBACK_REASONS.DISABLED);

  const low = streamingOptions({ enabled: true, budget: 'low', capabilities: { workers: true, hardwareConcurrency: 12 } });
  const std = streamingOptions({ enabled: true, budget: new RenderBudget({ tier: 'standard' }), capabilities: { workers: true, hardwareConcurrency: 12 } });
  const high = streamingOptions({ enabled: true, budget: 'high', capabilities: { workers: true, hardwareConcurrency: 12 } });

  assert.equal(low.ok && low.useWorkers, true);
  assert.equal(std.ok && std.useWorkers, true);
  assert.equal(high.ok && high.useWorkers, true);
  assert.equal(low.tier, 'low');
  assert.equal(std.tier, 'standard');
  assert.equal(high.tier, 'high');
  assert.ok(low.workerCount <= std.workerCount && std.workerCount <= high.workerCount);
  assert.ok(low.maxQueueDepth < std.maxQueueDepth && std.maxQueueDepth < high.maxQueueDepth);
  assert.ok(low.maxPendingUploads < std.maxPendingUploads && std.maxPendingUploads < high.maxPendingUploads);
  assert.ok(low.maxUploadBytesPerFrame < std.maxUploadBytesPerFrame && std.maxUploadBytesPerFrame < high.maxUploadBytesPerFrame);
  assert.ok(low.maxGpuBytes < std.maxGpuBytes && std.maxGpuBytes < high.maxGpuBytes);

  // Worker policy never upgrades past the tightest supplied budget layer.
  const mixed = streamingOptions({
    enabled: true,
    budget: {
      renderBudget: new RenderBudget({ tier: 'high' }),
      shaderQuality: resolveShaderQualityConfig('LOW'),
      desktopBudget: { caps: desktopProfiles.low },
      maxUploadBytesPerFrame: 64 * 1024 * 1024,
      maxQueueDepth: 999,
    },
    capabilities: { workers: true, hardwareConcurrency: 16 },
  });
  assert.equal(mixed.ok, true);
  assert.equal(mixed.tier, 'low');
  assert.equal(mixed.maxQueueDepth, STREAMING_TIER_LIMITS.low.maxQueueDepth);
  assert.equal(mixed.maxUploadBytesPerFrame, STREAMING_TIER_LIMITS.low.maxUploadBytesPerFrame);
  assert.ok(mixed.maxGpuBytes <= Math.floor(desktopProfiles.low.bytes * 0.5));
  assert.ok(mixed.clampedFields.includes('maxQueueDepth'));
  assert.ok(mixed.clampedFields.includes('maxUploadBytesPerFrame'));

  // Tighter overrides are preserved.
  const tight = streamingOptions({
    enabled: true,
    budget: { tier: 'standard', maxQueueDepth: 2, maxUploadBytesPerFrame: 2048, maxGpuBytes: 8192 },
    capabilities: { workers: true, hardwareConcurrency: 3 },
  });
  assert.equal(tight.workerCount, 1);
  assert.equal(tight.maxQueueDepth, 2);
  assert.equal(tight.maxUploadBytesPerFrame, 2048);
  assert.equal(tight.maxGpuBytes, 8192);

  // Capability fallback paths.
  const capOff = streamingOptions({ enabled: true, capabilities: { workers: false } });
  assert.equal(capOff.ok, true);
  assert.equal(capOff.useWorkers, false);
  assert.equal(capOff.reason, STREAMING_FALLBACK_REASONS.WORKERS_DISABLED_BY_CAPABILITY);

  const noBackend = streamingOptions({ enabled: true, capabilities: { webWorker: false, nodeWorkerThreads: false } });
  assert.equal(noBackend.ok, true);
  assert.equal(noBackend.useWorkers, false);
  assert.equal(noBackend.reason, STREAMING_FALLBACK_REASONS.WORKERS_UNAVAILABLE);

  const micro = streamingOptions({ enabled: true, capabilities: { webWorker: false, nodeWorkerThreads: false, microtaskFallback: true } });
  assert.equal(micro.ok, true);
  assert.equal(micro.useWorkers, true);
  assert.equal(micro.workerBackend, 'microtask');

  const sw = streamingOptions({ enabled: true, budget: 'high', capabilities: { workers: true, softwareRenderer: true, hardwareConcurrency: 8 } });
  assert.equal(sw.tier, 'low');
  assert.equal(sw.workerCount, 1);

  // Strict rejections return { ok: false, reason } and stay disabled.
  const dangerous = JSON.parse('{"enabled":true,"__proto__":{"polluted":true}}');
  const getterInput = {};
  Object.defineProperty(getterInput, 'enabled', { enumerable: true, get: () => true });

  const invalidCases = [
    [null, 'invalid_input'],
    [[], 'invalid_input'],
    [42, 'invalid_input'],
    [{ enabled: 'true' }, 'invalid_enabled'],
    [{ enabled: true, allowWholeMap: true }, 'whole_map_forbidden'],
    [{ enabled: true, lod: 1 }, STREAMING_FALLBACK_REASONS.UNSUPPORTED_LOD],
    [{ enabled: true, backend: 'invalid' }, 'invalid_backend'],
    [{ enabled: true, budget: 'extreme' }, 'invalid_budget_tier'],
    [{ enabled: true, budget: { maxQueueDepth: 0 } }, 'invalid_budget'],
    [{ enabled: true, budget: { maxUploadBytesPerFrame: Number.NaN } }, 'invalid_budget'],
    [{ enabled: true, budget: { worldCpuMaxMs: Number.POSITIVE_INFINITY } }, 'invalid_budget'],
    [{ enabled: true, capabilities: { hardwareConcurrency: 0 } }, 'invalid_capabilities'],
    [{ enabled: true, capabilities: { workers: 'yes' } }, 'invalid_capabilities'],
    [{ enabled: true, fn: () => {} }, 'non_pure_value'],
    [dangerous, 'dangerous_key'],
    [getterInput, 'invalid_accessor'],
  ];
  for (const [badInput, expectedReason] of invalidCases) {
    const res = streamingOptions(badInput);
    assert.equal(res.ok, false, `expected rejection for reason=${expectedReason}`);
    assert.equal(res.enabled, false);
    assert.equal(res.useWorkers, false);
    assert.equal(res.reason, expectedReason);
  }
});

test('Turn 18D.2: ChunkWorkerPool enforces queue depth, cancellation, error recovery, late stale drops, and disposal', async () => {
  const endpoints = [];
  const ready = [];
  const staleDrops = [];
  const pool = new ChunkWorkerPool({
    workerCount: 1,
    maxQueueDepth: 2,
    seed: TEST_SEED,
    initialEpoch: 0,
    workerFactory: () => {
      const ep = createFakeWorkerEndpoint();
      endpoints.push(ep);
      return ep;
    },
    onChunkReady: (res) => ready.push(`${res.epoch}:${res.key}`),
    onStaleDrop: (info) => staleDrops.push(info),
  });

  try {
    await pool.init();
    assert.equal(pool.activeBackend, 'custom');
    assert.equal(endpoints.length, 1);
    const ep = endpoints[0];

    // 1 in-flight + 2 queued = full; 4th is rejected without mutating queue state.
    const p0 = pool.submitChunk({ cx: 0, cz: 0, priority: 100 });
    const p1 = pool.submitChunk({ cx: 1, cz: 0, priority: 80 });
    const p2 = pool.submitChunk({ cx: 2, cz: 0, priority: 60 });
    assert.equal(pool.inFlightCount, 1);
    assert.equal(pool.pendingCount, 2);

    const pDup = pool.submitChunk({ cx: 1, cz: 0, priority: 90 });
    assert.equal(pool.pendingCount, 2, 'duplicate submit must coalesce without consuming a queue slot');

    const pOverflow = await pool.submitChunk({ cx: 3, cz: 0, priority: 50 });
    assert.equal(pOverflow.ok, false);
    assert.equal(pOverflow.status, 'cancelled');
    assert.equal(pOverflow.reason, 'queue_full');
    assert.equal(pool.pendingCount, 2);
    assert.equal(pool.inFlightCount, 1);

    // Cancel queued chunk 2,0.
    assert.equal(pool.cancelChunk('2,0'), true);
    const out2 = await p2;
    assert.equal(out2.ok, false);
    assert.equal(out2.reason, 'cancelled_chunk');
    assert.equal(pool.pendingCount, 1);

    // Cancel in-flight chunk 0,0 -> worker receives CANCEL_CHUNK; acknowledgement resolves as cancelled_chunk.
    const build0 = ep.sent.find((m) => m.type === CHUNK_MSG.BUILD_CHUNK && m.request.cx === 0);
    assert.ok(build0);
    assert.equal(pool.cancelChunk('0,0'), true);
    assert.ok(ep.sent.some((m) => m.type === CHUNK_MSG.CANCEL_CHUNK && m.key === '0,0'));
    ep.emitMessage({
      type: CHUNK_MSG.CHUNK_RESULT,
      taskId: build0.taskId,
      cancelled: true,
      epoch: 0,
      key: '0,0',
      result: null,
    });
    const out0 = await p0;
    assert.equal(out0.reason, 'cancelled_chunk');

    // Now 1,0 is in-flight; inject CHUNK_ERROR and verify both coalesced waiters reject and slot recovers.
    const build1 = ep.sent.find((m) => m.type === CHUNK_MSG.BUILD_CHUNK && m.request.cx === 1);
    assert.ok(build1);
    ep.emitMessage({ type: CHUNK_MSG.CHUNK_ERROR, taskId: build1.taskId, epoch: 0, key: '1,0', error: 'boom' });
    await assert.rejects(p1, /boom/);
    await assert.rejects(pDup, /boom/);
    assert.equal(pool.inFlightCount, 0);

    // Inject synchronous postMessage throw -> rejects and leaves slot usable.
    ep.setThrowNextPost(true);
    await assert.rejects(pool.submitChunk({ cx: 4, cz: 0 }), /Injected postMessage failure/);
    assert.equal(pool.inFlightCount, 0);

    // Bump epoch while a chunk is in-flight and another is queued.
    const pOldFlight = pool.submitChunk({ cx: 5, cz: 0, priority: 100 });
    const pOldQueued = pool.submitChunk({ cx: 6, cz: 0, priority: 50 });
    const buildOld = ep.sent.find((m) => m.type === CHUNK_MSG.BUILD_CHUNK && m.request.cx === 5);
    assert.ok(buildOld);

    const nextEpoch = pool.bumpEpoch(ALT_SEED);
    assert.equal(nextEpoch, 1);
    assert.ok(ep.sent.some((m) => m.type === CHUNK_MSG.CANCEL_EPOCH && m.epoch === 0));
    assert.equal((await pOldQueued).reason, 'stale_epoch');

    const pNew = pool.submitChunk({ cx: 5, cz: 0, priority: 100 });
    // Late epoch-0 packet arrives -> dropped, never passed to onChunkReady, and frees slot for epoch-1.
    ep.emitMessage({
      type: CHUNK_MSG.CHUNK_RESULT,
      taskId: buildOld.taskId,
      epoch: 0,
      key: '5,0',
      result: makeTinyChunkResult({ epoch: 0, seed: TEST_SEED, cx: 5, cz: 0 }),
    });
    assert.equal((await pOldFlight).reason, 'stale_epoch');
    assert.ok(staleDrops.some((d) => d.epoch === 0 && d.key === '5,0'));

    const buildNew = ep.sent.find((m) => m.type === CHUNK_MSG.BUILD_CHUNK && m.request.epoch === 1);
    assert.ok(buildNew);
    // Out-of-order bogus late message for old taskId must not disrupt active epoch-1 task.
    ep.emitMessage({
      type: CHUNK_MSG.CHUNK_RESULT,
      taskId: buildOld.taskId,
      epoch: 0,
      key: '5,0',
      result: makeTinyChunkResult({ epoch: 0, seed: TEST_SEED, cx: 5, cz: 0 }),
    });
    assert.equal(pool.inFlightCount, 1);

    // Deliver corrupt result (forbidden Three.js runtime object) -> rejected, slot released.
    ep.emitMessage({
      type: CHUNK_MSG.CHUNK_RESULT,
      taskId: buildNew.taskId,
      epoch: 1,
      key: '5,0',
      result: { ...makeTinyChunkResult({ epoch: 1, seed: ALT_SEED, cx: 5, cz: 0 }), bad: { isMesh: true } },
    });
    await assert.rejects(pNew, /Invalid Worker ChunkResult/);
    assert.equal(pool.inFlightCount, 0);

    // Valid epoch-1 completion.
    const pGood = pool.submitChunk({ cx: 7, cz: 0 });
    const buildGood = ep.sent.find((m) => m.type === CHUNK_MSG.BUILD_CHUNK && m.request.cx === 7);
    ep.emitMessage({
      type: CHUNK_MSG.CHUNK_RESULT,
      taskId: buildGood.taskId,
      epoch: 1,
      key: '7,0',
      result: makeTinyChunkResult({ epoch: 1, seed: ALT_SEED, cx: 7, cz: 0 }),
    });
    const outGood = await pGood;
    assert.equal(outGood.ok, true);
    assert.equal(outGood.status, 'completed');
    assert.deepEqual(ready, ['1:7,0']);

    // Hold one in-flight and one queued, then dispose -> all resolve pool_disposed & worker terminated.
    const pDisp1 = pool.submitChunk({ cx: 8, cz: 0 });
    const pDisp2 = pool.submitChunk({ cx: 9, cz: 0 });
    await pool.dispose();
    assert.equal((await pDisp1).reason, 'pool_disposed');
    assert.equal((await pDisp2).reason, 'pool_disposed');
    assert.equal(ep.terminated, true);
    assert.equal((await pool.submitChunk({ cx: 10, cz: 0 })).reason, 'pool_disposed');
  } finally {
    await pool.dispose();
  }
});

test('Turn 18D.3: FrameUploadQueue enforces queue cap, per-frame byte budget, epoch drop, and ResourceScope GPU leases', () => {
  const scope = new ResourceScope('turn18-upload-test');
  const cA = makeTinyChunkResult({ epoch: 1, cx: 0, cz: 0 });
  const cB = makeTinyChunkResult({ epoch: 1, cx: 1, cz: 0 });
  const cC = makeTinyChunkResult({ epoch: 1, cx: 2, cz: 0 });
  const chunkBytes = estimateChunkGeometryBytes(cA);
  assert.ok(chunkBytes > 0);

  const queue = new FrameUploadQueue({
    initialEpoch: 1,
    frameBudgetMs: 100,
    maxUploadsPerFrame: 8,
    maxPendingUploads: 2,
    maxUploadBytesPerFrame: Math.floor(chunkBytes * 1.5),
    maxGpuBytes: Math.floor(chunkBytes * 1.5),
    bufferScope: scope,
  });

  try {
    assert.equal(queue.enqueue(cA, 100).ok, true);
    assert.equal(queue.enqueue(cB, 90).ok, true);

    // Replacing existing key succeeds; adding a 3rd key is rejected with queue_full.
    assert.equal(queue.enqueue(cB, 95).replaced, true);
    const fullRes = queue.enqueue(cC, 80);
    assert.equal(fullRes.ok, false);
    assert.equal(fullRes.accepted, false);
    assert.equal(fullRes.reason, 'queue_full');
    assert.equal(queue.pendingCount, 2);

    // Stale epoch enqueue is rejected.
    const staleRes = queue.enqueue(makeTinyChunkResult({ epoch: 0, cx: 5, cz: 5 }), 1000);
    assert.equal(staleRes.ok, false);
    assert.equal(staleRes.reason, 'stale_epoch');

    // Frame 1 uploads cA and truncates before cB due to per-frame byte cap.
    const f1 = queue.flushFrame();
    assert.equal(f1.uploadedCount, 1);
    assert.equal(f1.uploadedBytes, chunkBytes);
    assert.equal(f1.truncatedByBytes, true);
    assert.equal(f1.truncatedByBudget, true);
    assert.equal(f1.remainingCount, 1);
    assert.equal(queue.leasedGpuBytes, chunkBytes);
    assert.equal(scope.getStats().activeHandles, 1);

    // Frame 2 still cannot fit cB inside maxGpuBytes while cA is leased.
    const f2 = queue.flushFrame();
    assert.equal(f2.uploadedCount, 0);
    assert.equal(f2.truncatedByMemory, true);
    assert.equal(f2.remainingCount, 1);

    // Release cA lease -> GPU bytes and scope handles drop to 0, then cB mounts cleanly.
    f1.mountedRecords[0].release();
    assert.equal(queue.leasedGpuBytes, 0);
    assert.equal(scope.getStats().activeHandles, 0);

    const f3 = queue.flushFrame();
    assert.equal(f3.uploadedCount, 1);
    assert.equal(f3.mountedRecords[0].key, '1,0');
    assert.equal(queue.leasedGpuBytes, chunkBytes);
    assert.equal(scope.getStats().activeHandles, 1);

    // Epoch bump purges queued items and rejects late epoch-1 enqueue.
    assert.equal(queue.enqueue(cC, 50).ok, true);
    assert.equal(queue.setEpoch(2), 1);
    assert.equal(queue.pendingCount, 0);
    assert.equal(queue.enqueue(cC, 50).reason, 'stale_epoch');

    // Oversized single chunk makes forward progress without deadlocking.
    const tinyCapQueue = new FrameUploadQueue({
      initialEpoch: 2,
      frameBudgetMs: 100,
      maxUploadBytesPerFrame: Math.max(1, Math.floor(chunkBytes * 0.5)),
      maxGpuBytes: chunkBytes * 4,
    });
    tinyCapQueue.enqueue(makeTinyChunkResult({ epoch: 2, cx: 0, cz: 0 }), 10);
    tinyCapQueue.enqueue(makeTinyChunkResult({ epoch: 2, cx: 1, cz: 0 }), 5);
    const overReport = tinyCapQueue.flushFrame();
    assert.equal(overReport.uploadedCount, 1);
    assert.equal(overReport.remainingCount, 1);
    assert.equal(tinyCapQueue.stats.oversizedUploads, 1);
    tinyCapQueue.dispose();

    // Disposing the scope releases all remaining leased geometries and clears queue lease tracking.
    scope.dispose();
    assert.equal(scope.disposed, true);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(queue.leasedGpuBytes, 0);
    assert.equal(queue.enqueue(makeTinyChunkResult({ epoch: 2, cx: 3, cz: 3 })).reason, 'scope_disposed');
  } finally {
    queue.dispose();
    if (!scope.disposed) scope.dispose();
  }
});

test('Turn 18D.4: Same-seed sync vs worker chunk parity (height, AO, surface, NavGrid) plus wonder/edge/exclusion/error fallbacks and late seed-switch drop', async () => {
  const graph = MacroWorldGraph.getShared(TEST_SEED);
  const syncScene = new THREE.Group();
  const workerScene = new THREE.Group();
  const scope = new ResourceScope('turn18-streamer-test');
  let protocolEndpoint = null;

  const syncStreamer = new ChunkStreamer3D(syncScene, graph, {
    renderRadius: 3,
    enableMicroFoliage: false,
    streaming: { enabled: false },
  });
  const workerStreamer = new ChunkStreamer3D(workerScene, graph, {
    renderRadius: 3,
    enableMicroFoliage: false,
    streaming: {
      enabled: true,
      budget: { tier: 'standard', maxQueueDepth: 8, maxSyncFallbacksPerFrame: 2 },
      capabilities: { workers: true, hardwareConcurrency: 2 },
      workerFactory: () => {
        protocolEndpoint = createProtocolWorkerEndpoint();
        return protocolEndpoint;
      },
      bufferScope: scope,
    },
  });

  try {
    assert.equal(syncStreamer.useWorkers, false);
    assert.equal(syncStreamer.workerPool, null);
    assert.equal(workerStreamer.useWorkers, true);
    assert.ok(workerStreamer.workerPool);
    assert.ok(workerStreamer.uploadQueue);
    await workerStreamer.workerPool.init();
    assert.ok(protocolEndpoint);

    const [cx, cz] = findEligibleWildernessChunk(workerStreamer);
    const key = formatChunkKey(cx, cz);
    const syncRec = syncStreamer.buildChunkNow(cx, cz);

    // Queue only the target chunk through the real async streaming pipeline.
    workerStreamer._primedInitial = true;
    workerStreamer._lastCenterCx = cx;
    workerStreamer._lastCenterCz = cz;
    workerStreamer.pendingSet.add(key);
    workerStreamer.pendingQueue.push({ cx, cz, key, distSq: 0 });
    workerStreamer.update((cx + 0.5) * 16, (cz + 0.5) * 16, 0.016);

    assert.equal(protocolEndpoint.pendingBuilds.length, 1);
    assert.equal(protocolEndpoint.pendingBuilds[0].request.cx, cx);
    assert.equal(protocolEndpoint.pendingBuilds[0].request.cz, cz);
    assert.equal(protocolEndpoint.flushAll(), 1);
    for (let f = 0; f < 6 && !workerStreamer.loadedChunks.has(key); f++) {
      workerStreamer.update((cx + 0.5) * 16, (cz + 0.5) * 16, 0.016);
    }

    const workerRec = workerStreamer.loadedChunks.get(key);
    assert.ok(workerRec, 'eligible wilderness chunk must mount from worker');
    assert.equal(workerRec.epoch, 0);
    assert.ok(scope.getStats().activeHandles >= 1);

    // 1. Height parity (all 4,096 columns).
    assertTypedArraysEqual(workerRec.supportData.topVyGrid, syncRec.supportData.topVyGrid, 'topVyGrid');
    assertTypedArraysEqual(workerRec.supportData.surfaceHeight, syncRec.supportData.surfaceHeight, 'surfaceHeight');
    assertTypedArraysEqual(workerRec.supportData.renderedSurfaceY, syncRec.supportData.renderedSurfaceY, 'renderedSurfaceY');

    // 2. Solid mesh geometry & baked AO parity (positions, AO-flipped indices, quantized normals and colors).
    const syncSolid = syncRec.group.children.find((c) => c.name === 'chunk_solid');
    const workerSolid = workerRec.group.children.find((c) => c.name === 'chunk_solid');
    assert.ok(syncSolid && workerSolid);
    const sPos = syncSolid.geometry.attributes.position.array;
    const wPos = workerSolid.geometry.attributes.position.array;
    assertTypedArraysEqual(wPos, sPos, 'solid positions');
    const sIdx = syncSolid.geometry.index.array;
    const wIdx = workerSolid.geometry.index.array;
    assert.equal(wIdx.length, sIdx.length, 'solid index length must match');
    for (let i = 0; i < sIdx.length; i++) {
      assert.equal(wIdx[i], sIdx[i], `solid index[${i}] AO diagonal mismatch`);
    }
    const sNrm = syncSolid.geometry.attributes.normal.array;
    const wNrm = workerSolid.geometry.attributes.normal.array;
    assert.equal(wNrm.length, sNrm.length);
    for (let i = 0; i < sNrm.length; i++) {
      assert.ok(Math.abs(wNrm[i] / 127 - sNrm[i]) <= 1e-6, `normal[${i}] mismatch`);
    }
    const sCol = syncSolid.geometry.attributes.color.array;
    const wCol = workerSolid.geometry.attributes.color.array;
    assert.equal(wCol.length, sCol.length);
    for (let i = 0; i < sCol.length; i++) {
      const expectedQuant = Math.max(0, Math.min(255, Math.round(sCol[i] * 255)));
      assert.equal(wCol[i], expectedQuant, `quantized AO color[${i}] mismatch`);
    }

    // 3. Surface span CSR parity.
    const sSpans = syncRec.supportData.surfaceSpans;
    const wSpans = workerRec.supportData.surfaceSpans;
    assertTypedArraysEqual(wSpans.offsets, sSpans.offsets, 'surfaceSpans.offsets');
    assertTypedArraysEqual(wSpans.topY, sSpans.topY, 'surfaceSpans.topY');
    assertTypedArraysEqual(wSpans.bottomY, sSpans.bottomY, 'surfaceSpans.bottomY');
    assertTypedArraysEqual(wSpans.flags, sSpans.flags, 'surfaceSpans.flags');
    assertTypedArraysEqual(wSpans.kindCodes, sSpans.kindCodes, 'surfaceSpans.kindCodes');
    assertTypedArraysEqual(wSpans.headroomM, sSpans.headroomM, 'surfaceSpans.headroomM');

    // 4. NavGrid3D walkable height parity across chunk samples.
    const syncNav = new NavGrid3D(graph, { surfaceRegistry: syncStreamer.getSurfaceRegistry() });
    const workerNav = new NavGrid3D(graph, { surfaceRegistry: workerStreamer.getSurfaceRegistry() });
    for (let lz = 1; lz < 16; lz += 3) {
      for (let lx = 1; lx < 16; lx += 3) {
        const wx = cx * 16 + lx + 0.125;
        const wz = cz * 16 + lz + 0.125;
        assert.equal(workerNav.getWalkableY(wx, wz), syncNav.getWalkableY(wx, wz), `NavGrid mismatch at (${wx},${wz})`);
      }
    }

    // 5. Unloading worker chunk releases its GPU buffer lease cleanly.
    workerStreamer.unloadChunk(key);
    assert.equal(workerStreamer.uploadQueue.leasedGpuBytes, 0);
    assert.equal(scope.getStats().activeHandles, 0);

    // 6. Explicit fallback reasons: structure props at (0,0), unsupported LOD, wonder chunk, wonder edge, exclusion zone.
    assert.equal(workerStreamer.canBuildChunkInWorker(0, 0, 0).reason, STREAMING_FALLBACK_REASONS.STRUCTURE_PROPS);
    assert.equal(workerStreamer.canBuildChunkInWorker(cx, cz, 1).reason, STREAMING_FALLBACK_REASONS.UNSUPPORTED_LOD);

    const wonderField = {
      plan: { id: 'test_wonder' },
      min: [cx * 16 + 2, 0, cz * 16 + 2],
      max: [(cx + 1) * 16, 12, (cz + 1) * 16 - 2],
      chunks: [key],
      column: () => null,
      forgetChunk: () => {},
    };
    workerStreamer.wonderWorld = {
      fields: new Map([['test_wonder', wonderField]]),
      atChunk: (qcx, qcz) => (qcx === cx && qcz === cz ? wonderField : undefined),
      setChunkLoaded: () => {},
    };
    assert.equal(workerStreamer.canBuildChunkInWorker(cx, cz, 0).reason, STREAMING_FALLBACK_REASONS.WONDER_CHUNK);
    assert.equal(workerStreamer.canBuildChunkInWorker(cx + 1, cz, 0).reason, STREAMING_FALLBACK_REASONS.WONDER_EDGE);

    const buildsBeforeWonder = protocolEndpoint.sent.filter((m) => m.type === CHUNK_MSG.BUILD_CHUNK).length;
    const edgeKey = formatChunkKey(cx + 1, cz);
    workerStreamer.pendingSet.add(key);
    workerStreamer.pendingQueue.push({ cx, cz, key, distSq: 0 });
    workerStreamer.pendingSet.add(edgeKey);
    workerStreamer.pendingQueue.push({ cx: cx + 1, cz, key: edgeKey, distSq: 1 });
    workerStreamer.update((cx + 0.5) * 16, (cz + 0.5) * 16, 0.016);

    const buildsAfterWonder1 = protocolEndpoint.sent.filter((m) => m.type === CHUNK_MSG.BUILD_CHUNK).length;
    assert.equal(buildsAfterWonder1, buildsBeforeWonder, 'wonder chunk must never dispatch to worker');
    assert.equal(workerStreamer.getSyncFallbackReason(key), STREAMING_FALLBACK_REASONS.WONDER_CHUNK);
    assert.equal(workerStreamer.loadedChunks.has(key), true);
    assert.equal(workerStreamer.loadedChunks.has(edgeKey), false, 'standard tier clamps maxSyncFallbacksPerFrame to 1');

    workerStreamer.update((cx + 0.5) * 16, (cz + 0.5) * 16, 0.016);
    const buildsAfterWonder2 = protocolEndpoint.sent.filter((m) => m.type === CHUNK_MSG.BUILD_CHUNK).length;
    assert.equal(buildsAfterWonder2, buildsBeforeWonder, 'wonder-edge chunk must never dispatch to worker');
    assert.equal(workerStreamer.getSyncFallbackReason(edgeKey), STREAMING_FALLBACK_REASONS.WONDER_EDGE);
    assert.equal(workerStreamer.loadedChunks.has(edgeKey), true);

    // Clear wonder, test custom exclusion zone fallback.
    workerStreamer.wonderWorld = null;
    workerStreamer.unloadChunk(key);
    workerStreamer.unloadChunk(edgeKey);
    workerStreamer.registerExclusionZone({
      id: 'turn18_custom_arena',
      minX: cx * 16 + 4,
      minZ: cz * 16 + 4,
      maxX: cx * 16 + 10,
      maxZ: cz * 16 + 10,
      pad: 0.5,
    });
    assert.equal(workerStreamer.canBuildChunkInWorker(cx, cz, 0).reason, STREAMING_FALLBACK_REASONS.EXCLUSION_ZONE_OVERLAP);
    workerStreamer.clearExclusionZones(true);
    assert.equal(workerStreamer.canBuildChunkInWorker(cx, cz, 0).equivalent, true);

    // 7. Worker error triggers sync fallback on next tick with reason pool_error.
    workerStreamer.pendingSet.add(key);
    workerStreamer.pendingQueue.push({ cx, cz, key, distSq: 0 });
    workerStreamer.update((cx + 0.5) * 16, (cz + 0.5) * 16, 0.016);
    const failingMsg = protocolEndpoint.pendingBuilds.shift();
    assert.ok(failingMsg);
    protocolEndpoint.emitMessage({
      type: CHUNK_MSG.CHUNK_ERROR,
      taskId: failingMsg.taskId,
      epoch: 0,
      key,
      error: 'simulated worker crash',
    });
    await Promise.resolve();
    await Promise.resolve();
    workerStreamer.update((cx + 0.5) * 16, (cz + 0.5) * 16, 0.016);
    assert.equal(workerStreamer.loadedChunks.has(key), true);
    assert.equal(workerStreamer.getSyncFallbackReason(key), STREAMING_FALLBACK_REASONS.POOL_ERROR);
    workerStreamer.unloadChunk(key);

    // 8. Seed switch while worker request is in-flight: late epoch-0 packet must not upload.
    workerStreamer.pendingSet.add(key);
    workerStreamer.pendingQueue.push({ cx, cz, key, distSq: 0 });
    workerStreamer.update((cx + 0.5) * 16, (cz + 0.5) * 16, 0.016);
    const staleMsg = protocolEndpoint.pendingBuilds.shift();
    assert.ok(staleMsg);

    const newEpoch = workerStreamer.setWorldSeed(ALT_SEED);
    assert.equal(newEpoch, 1);
    assert.equal(workerStreamer.loadedChunks.size, 0);

    // Late epoch-0 result arrives directly at endpoint after seed switch.
    protocolEndpoint.emitMessage({
      type: CHUNK_MSG.CHUNK_RESULT,
      taskId: staleMsg.taskId,
      epoch: 0,
      key,
      result: makeTinyChunkResult({ epoch: 0, seed: TEST_SEED, cx, cz }),
    });
    const flushAfterSwitch = workerStreamer.uploadQueue.flushFrame();
    assert.equal(flushAfterSwitch.uploadedCount, 0);
    assert.equal(workerStreamer.loadedChunks.has(key), false);
    assert.ok(workerStreamer.workerPool.stats.droppedStaleResults >= 1);

    // Disabled streamer updateAsync stays synchronous without spawning a worker pool.
    syncStreamer._primedInitial = true;
    syncStreamer._lastCenterCx = cx;
    syncStreamer._lastCenterCz = cz;
    syncStreamer.renderRadius = 1;
    syncStreamer.unloadRadius = 2;
    const disabledReport = syncStreamer.updateAsync({ x: (cx + 0.5) * 16, z: (cz + 0.5) * 16 }, 0.016);
    assert.equal(disabledReport.fallbackSync, true);
    assert.equal(disabledReport.reason, STREAMING_FALLBACK_REASONS.DISABLED);
    assert.equal(syncStreamer.workerPool, null);
  } finally {
    await syncStreamer.dispose();
    await workerStreamer.dispose();
    if (protocolEndpoint) {
      assert.equal(protocolEndpoint.terminated, true);
    }
    scope.dispose();
  }
});

test('Turn 18D.5: UnifiedOpenWorldDirector forwards options.streaming, stays disabled by default, and enters safely when disabled or invalid', async () => {
  const defaultDirector = new UnifiedOpenWorldDirector({
    scene: new THREE.Scene(),
    seed: TEST_SEED,
    primeInitialChunks: false,
    strictRenderRadius: true,
    renderRadius: 1,
  });
  try {
    assert.equal(defaultDirector.chunkStreamer.useWorkers, false);
    assert.equal(defaultDirector.chunkStreamer.workerPool, null);
  } finally {
    await defaultDirector.dispose();
  }

  const disabledDirector = new UnifiedOpenWorldDirector({
    scene: new THREE.Scene(),
    seed: TEST_SEED,
    primeInitialChunks: false,
    strictRenderRadius: true,
    renderRadius: 1,
    streaming: { enabled: false },
  });
  try {
    assert.equal(disabledDirector.chunkStreamer.useWorkers, false);
    assert.equal(disabledDirector.streamingPolicy.reason, STREAMING_FALLBACK_REASONS.DISABLED);
    const rec = disabledDirector.chunkStreamer.buildChunkNow(0, 0);
    assert.ok(rec, 'world must remain enterable synchronously when workers are disabled');
  } finally {
    await disabledDirector.dispose();
  }

  const fakeWorkers = [];
  const scope = new ResourceScope('turn18-director-scope');
  const enabledDirector = new UnifiedOpenWorldDirector({
    scene: new THREE.Scene(),
    seed: TEST_SEED,
    primeInitialChunks: false,
    strictRenderRadius: true,
    renderRadius: 1,
    resourceScope: scope,
    renderer3d: {
      renderBudget: new RenderBudget({ tier: 'high' }),
      shaderQualityTier: 'LOW',
    },
    streaming: {
      enabled: true,
      capabilities: { workers: true, hardwareConcurrency: 8 },
      workerFactory: () => {
        const ep = createFakeWorkerEndpoint();
        fakeWorkers.push(ep);
        return ep;
      },
    },
  });
  try {
    assert.equal(enabledDirector.chunkStreamer.useWorkers, true);
    assert.equal(enabledDirector.streamingPolicy.tier, 'low');
    assert.equal(enabledDirector.chunkStreamer.workerPool.workerCount, 1);
    assert.equal(enabledDirector.chunkStreamer.workerPool.maxQueueDepth, STREAMING_TIER_LIMITS.low.maxQueueDepth);
    assert.equal(
      enabledDirector.chunkStreamer.uploadQueue.maxUploadBytesPerFrame,
      STREAMING_TIER_LIMITS.low.maxUploadBytesPerFrame
    );
    await enabledDirector.chunkStreamer.workerPool.init();
    assert.equal(fakeWorkers.length, 1);
  } finally {
    await enabledDirector.dispose();
    await new Promise((r) => setTimeout(r, 0));
    if (fakeWorkers[0]) assert.equal(fakeWorkers[0].terminated, true);
    scope.dispose();
  }

  const invalidDirector = new UnifiedOpenWorldDirector({
    scene: new THREE.Scene(),
    seed: TEST_SEED,
    primeInitialChunks: false,
    strictRenderRadius: true,
    renderRadius: 1,
    streaming: { enabled: true, budget: 'not_a_tier' },
  });
  try {
    assert.equal(invalidDirector.streamingPolicy.ok, false);
    assert.equal(invalidDirector.streamingPolicy.reason, 'invalid_budget_tier');
    assert.equal(invalidDirector.chunkStreamer.useWorkers, false);
    assert.equal(invalidDirector.chunkStreamer.workerPool, null);
  } finally {
    await invalidDirector.dispose();
  }
});
