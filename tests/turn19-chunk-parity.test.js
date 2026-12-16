/**
 * @file tests/turn19-chunk-parity.test.js
 * WP-19A regression and parity tests for chunk worker equivalence,
 * micro-foliage sync fallback (classification and mount guard),
 * stale-epoch / duplicate-upload / expired-lease rejections,
 * surface / quantized-color / exclusion-zone / micro-foliage parity,
 * and double-release safety.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import {
  CONTRACT_VERSION,
  CHUNK_MSG,
  DEFAULT_CHUNK_GENERATOR_VERSION,
  EMISSIVE_COLOR_QUANT_SCALE,
  SOLID_COLOR_QUANT_SCALE,
  formatChunkKey,
  validateChunkResult,
} from '../src/workers/ChunkBuildProtocol.js';
import { attachChunkWorkerEndpoint } from '../src/workers/VoxelChunkWorker.js';
import { FrameUploadQueue, assembleChunkGeometries } from '../src/workers/FrameUploadQueue.js';
import {
  STREAMING_FALLBACK_REASONS,
  classifyChunkWorkerEquivalence,
  estimateChunkGeometryBytes,
  streamingOptions,
} from '../src/workers/StreamingPolicy.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { MacroWorldGraph } from '../src/world/MacroWorldGraph.js';
import {
  ChunkStreamer3D,
  NavGrid3D,
  buildPureChunkPayload,
} from '../src/world/MicroVoxelDioramaBuilder.js';

const TEST_SEED = 'CINDER-7042-GORGE';
const ALT_SEED = 'CINDER-7042-ALT-EPOCH';
const HALF_LSB_EPS = 0.5 / 255 + 1e-6;

function createProtocolWorkerEndpoint() {
  const listeners = { message: new Set(), error: new Set() };
  let terminated = false;
  const hostEndpoint = {
    sent: [],
    pendingBuilds: [],
    get terminated() {
      return terminated;
    },
    on(event, fn) {
      if (listeners[event]) listeners[event].add(fn);
    },
    removeAllListeners(event) {
      if (event && listeners[event]) listeners[event].clear();
      else {
        listeners.message.clear();
        listeners.error.clear();
      }
    },
    emitMessage(msg) {
      for (const fn of Array.from(listeners.message)) fn(msg);
    },
    terminate() {
      terminated = true;
      return 0;
    },
  };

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

  hostEndpoint.postMessage = (msg) => {
    if (terminated) throw new Error('Worker endpoint terminated');
    hostEndpoint.sent.push(msg);
    if (msg.type === CHUNK_MSG.BUILD_CHUNK) {
      hostEndpoint.pendingBuilds.push(msg);
    } else if (workerSide._onMsg) {
      workerSide._onMsg(msg);
    }
  };
  hostEndpoint.flushAll = () => {
    let count = 0;
    while (hostEndpoint.pendingBuilds.length > 0) {
      const next = hostEndpoint.pendingBuilds.shift();
      if (workerSide._onMsg) workerSide._onMsg(next);
      count += 1;
    }
    return count;
  };
  return hostEndpoint;
}

function assertTypedArraysEqual(actual, expected, label) {
  assert.ok(actual && expected, `${label}: both TypedArrays must exist`);
  assert.equal(actual.constructor, expected.constructor, `${label}: constructor mismatch`);
  assert.equal(actual.length, expected.length, `${label}: length mismatch`);
  const ua = new Uint8Array(actual.buffer, actual.byteOffset, actual.byteLength);
  const ub = new Uint8Array(expected.buffer, expected.byteOffset, expected.byteLength);
  assert.equal(Buffer.compare(ua, ub), 0, `${label}: byte content mismatch`);
}

function assertLayerColorQuantParity(workerMesh, syncMesh, label, maxAllowedErr = HALF_LSB_EPS) {
  if (!syncMesh && !workerMesh) return { maxErr: 0, clamped: 0 };
  assert.ok(syncMesh && workerMesh, `${label}: presence mismatch`);
  assertTypedArraysEqual(
    workerMesh.geometry.attributes.position.array,
    syncMesh.geometry.attributes.position.array,
    `${label}.positions`
  );
  const sIdx = syncMesh.geometry.index.array;
  const wIdx = workerMesh.geometry.index.array;
  assert.equal(wIdx.length, sIdx.length, `${label}.index length mismatch`);
  for (let i = 0; i < sIdx.length; i++) {
    assert.equal(wIdx[i], sIdx[i], `${label}.index[${i}] mismatch`);
  }
  const sCol = syncMesh.geometry.attributes.color.array;
  const wColAttr = workerMesh.geometry.attributes.color;
  const wCol = wColAttr.array;
  assert.equal(wCol.length, sCol.length, `${label}.color length mismatch`);
  assert.equal(wColAttr.normalized, true, `${label}.color must be hardware-normalized Uint8`);
  let maxErr = 0;
  let clamped = 0;
  for (let i = 0; i < sCol.length; i++) {
    const expectedByte = Math.max(0, Math.min(255, Math.round(sCol[i] * 255)));
    assert.equal(wCol[i], expectedByte, `${label}.color byte[${i}] mismatch`);
    if (sCol[i] > 1.0) clamped += 1;
    const err = Math.abs(wCol[i] / 255 - sCol[i]);
    if (err > maxErr) maxErr = err;
  }
  assert.ok(maxErr <= maxAllowedErr, `${label}.color maxErr=${maxErr} exceeded ${maxAllowedErr}`);
  return { maxErr, clamped };
}

function assertSurfaceParity(workerRec, syncRec, graph, workerStreamer, syncStreamer, cx, cz, label) {
  assertTypedArraysEqual(workerRec.supportData.topVyGrid, syncRec.supportData.topVyGrid, `${label}.topVyGrid`);
  assertTypedArraysEqual(workerRec.supportData.surfaceHeight, syncRec.supportData.surfaceHeight, `${label}.surfaceHeight`);
  assertTypedArraysEqual(
    workerRec.supportData.renderedSurfaceY,
    syncRec.supportData.renderedSurfaceY,
    `${label}.renderedSurfaceY`
  );

  const sSpans = syncRec.supportData.surfaceSpans;
  const wSpans = workerRec.supportData.surfaceSpans;
  assertTypedArraysEqual(wSpans.offsets, sSpans.offsets, `${label}.surfaceSpans.offsets`);
  assertTypedArraysEqual(wSpans.topY, sSpans.topY, `${label}.surfaceSpans.topY`);
  assertTypedArraysEqual(wSpans.bottomY, sSpans.bottomY, `${label}.surfaceSpans.bottomY`);
  assertTypedArraysEqual(wSpans.flags, sSpans.flags, `${label}.surfaceSpans.flags`);
  assertTypedArraysEqual(wSpans.kindCodes, sSpans.kindCodes, `${label}.surfaceSpans.kindCodes`);
  assertTypedArraysEqual(wSpans.headroomM, sSpans.headroomM, `${label}.surfaceSpans.headroomM`);

  const syncNav = new NavGrid3D(graph, { surfaceRegistry: syncStreamer.getSurfaceRegistry() });
  const workerNav = new NavGrid3D(graph, { surfaceRegistry: workerStreamer.getSurfaceRegistry() });
  for (let lz = 1; lz < 16; lz += 5) {
    for (let lx = 1; lx < 16; lx += 5) {
      const wx = cx * 16 + lx + 0.125;
      const wz = cz * 16 + lz + 0.125;
      assert.equal(workerNav.getWalkableY(wx, wz), syncNav.getWalkableY(wx, wz), `${label}.NavGrid(${wx},${wz})`);
    }
  }
}

function queueSingleChunk(streamer, cx, cz) {
  const key = formatChunkKey(cx, cz);
  streamer._primedInitial = true;
  streamer._lastCenterCx = cx;
  streamer._lastCenterCz = cz;
  streamer.pendingSet.add(key);
  streamer.pendingQueue.push({ cx, cz, key, distSq: 0 });
  return key;
}

test('Turn 19A.1: Protocol stays frozen, workers default off, and policy cannot infer no foliage from hasStructureProps', async () => {
  assert.equal(CONTRACT_VERSION, 1);
  assert.equal(DEFAULT_CHUNK_GENERATOR_VERSION, 1);
  assert.equal(SOLID_COLOR_QUANT_SCALE, 1.0);
  assert.equal(EMISSIVE_COLOR_QUANT_SCALE, 1.0);

  const def = streamingOptions();
  assert.equal(def.ok, true);
  assert.equal(def.enabled, false);
  assert.equal(def.useWorkers, false);
  assert.equal(def.reason, STREAMING_FALLBACK_REASONS.DISABLED_BY_DEFAULT);

  // Legacy callers omitting microFoliage fields retain compatibility.
  assert.deepEqual(
    classifyChunkWorkerEquivalence({
      useWorkers: true,
      hasValidSeed: true,
      isSharedMacroGraph: true,
      hasStructureProps: false,
    }),
    { equivalent: true, reason: null }
  );

  // With decoration enabled, hasStructureProps=false alone never grants equivalence.
  assert.deepEqual(
    classifyChunkWorkerEquivalence({
      useWorkers: true,
      hasValidSeed: true,
      isSharedMacroGraph: true,
      hasStructureProps: false,
      microFoliageEnabled: true,
    }),
    { equivalent: false, reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED }
  );

  // Explicit anchor flag rejects even if surface samples are marked empty.
  assert.deepEqual(
    classifyChunkWorkerEquivalence({
      useWorkers: true,
      hasValidSeed: true,
      isSharedMacroGraph: true,
      hasStructureProps: false,
      microFoliageEnabled: true,
      hasMicroFoliageAnchors: true,
      microFoliageProvenEmpty: true,
    }),
    { equivalent: false, reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED }
  );

  // Proven empty without anchors stays eligible.
  assert.deepEqual(
    classifyChunkWorkerEquivalence({
      useWorkers: true,
      hasValidSeed: true,
      isSharedMacroGraph: true,
      hasStructureProps: false,
      microFoliageEnabled: true,
      hasMicroFoliageAnchors: false,
      microFoliageProvenEmpty: true,
    }),
    { equivalent: true, reason: null }
  );

  // Decoration disabled restores original eligibility.
  assert.deepEqual(
    classifyChunkWorkerEquivalence({
      useWorkers: true,
      hasValidSeed: true,
      isSharedMacroGraph: true,
      hasStructureProps: false,
      microFoliageEnabled: false,
      hasMicroFoliageAnchors: true,
      microFoliageProvenEmpty: false,
    }),
    { equivalent: true, reason: null }
  );

  // Structure props keeps priority ahead of micro-foliage fallback.
  assert.deepEqual(
    classifyChunkWorkerEquivalence({
      useWorkers: true,
      hasValidSeed: true,
      isSharedMacroGraph: true,
      hasStructureProps: true,
      microFoliageEnabled: true,
      microFoliageProvenEmpty: false,
    }),
    { equivalent: false, reason: STREAMING_FALLBACK_REASONS.STRUCTURE_PROPS }
  );

  // Default ChunkStreamer3D remains disabled by default.
  const graph = MacroWorldGraph.getShared(TEST_SEED);
  const defaultStreamer = new ChunkStreamer3D(new THREE.Group(), graph, { renderRadius: 3 });
  try {
    assert.equal(defaultStreamer.useWorkers, false);
    assert.equal(defaultStreamer.workerPool, null);
    assert.ok(defaultStreamer.microFoliage, 'micro-foliage stays enabled by default');
  } finally {
    await defaultStreamer.dispose();
  }
});

test('Turn 19A.2: Reproduces 18D gap and routes grass/canopy chunks to sync while keeping blank controls eligible', async () => {
  const graph = MacroWorldGraph.getShared(TEST_SEED);
  const syncStreamer = new ChunkStreamer3D(new THREE.Group(), graph, {
    renderRadius: 3,
    streaming: { enabled: false },
  });
  const legacyDirectStreamer = new ChunkStreamer3D(new THREE.Group(), graph, {
    renderRadius: 3,
    useWorkers: false,
  });
  const scope = new ResourceScope('turn19-parity-scope');
  let endpoint = null;
  const workerStreamer = new ChunkStreamer3D(new THREE.Group(), graph, {
    renderRadius: 3,
    streaming: {
      enabled: true,
      budget: { tier: 'standard', maxQueueDepth: 8 },
      capabilities: { workers: true, hardwareConcurrency: 2 },
      workerFactory: () => {
        endpoint = createProtocolWorkerEndpoint();
        return endpoint;
      },
      bufferScope: scope,
    },
  });

  try {
    await workerStreamer.workerPool.init();
    assert.ok(endpoint);

    // 1. Reproduce 18D gap: pure worker payload on (6, 6) drops all micro-foliage when mounted directly.
    const pure66 = buildPureChunkPayload({ epoch: 0, seed: TEST_SEED, cx: 6, cz: 6, lod: 0 });
    assert.equal(validateChunkResult(pure66).ok, true);
    const sync66 = syncStreamer.buildChunkNow(6, 6);
    const sync66Foliage = syncStreamer.microFoliage.getStats();
    assert.ok(sync66Foliage.grassTufts > 0, '(6,6) must contain grass tufts');
    assert.ok(sync66Foliage.canopyBoughs > 0, '(6,6) must contain canopy boughs');
    assert.ok(sync66Foliage.totalInstances > 0, '(6,6) must contain micro-foliage');

    const directMounted66 = legacyDirectStreamer.mountChunkFromWorkerResult(pure66, assembleChunkGeometries(pure66));
    assert.ok(directMounted66, 'legacy useWorkers=false direct mount stays compatible');
    assert.equal(legacyDirectStreamer.microFoliage.getStats().totalInstances, 0, 'pure worker payload omits micro-foliage');
    legacyDirectStreamer.unloadChunk('6,6');

    // Legacy useWorkers=false direct mount on (0, 0) also stays compatible for WP-03-01 / WP-01-06.
    const pure00 = buildPureChunkPayload({ epoch: 0, seed: TEST_SEED, cx: 0, cz: 0, lod: 0 });
    assert.ok(legacyDirectStreamer.mountChunkFromWorkerResult(pure00));
    assert.equal(legacyDirectStreamer.surfaceRegistry.hasChunk('0,0'), true);
    legacyDirectStreamer.unloadChunk('0,0');

    // 2. With workers enabled and decoration on, (6, 6) and (-8, 4) (tree+grass+canopy, no structure props) return to sync.
    assert.equal(workerStreamer.canBuildChunkInWorker(0, 0, 0).reason, STREAMING_FALLBACK_REASONS.STRUCTURE_PROPS);
    assert.deepEqual(workerStreamer.canBuildChunkInWorker(6, 6, 0), {
      equivalent: false,
      reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED,
    });
    assert.deepEqual(workerStreamer.canBuildChunkInWorker(-8, 4, 0), {
      equivalent: false,
      reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED,
    });

    // Anchor-region chunk overlapping hero trees / gorge buttresses also requires sync.
    assert.equal(
      workerStreamer.canBuildChunkInWorker(2, 0, 0).reason,
      STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED
    );

    queueSingleChunk(workerStreamer, 6, 6);
    workerStreamer.update(6.5 * 16, 6.5 * 16, 0.016);
    assert.equal(endpoint.sent.filter((m) => m.type === CHUNK_MSG.BUILD_CHUNK).length, 0, '(6,6) must never dispatch to worker');
    assert.equal(workerStreamer.loadedChunks.has('6,6'), true);
    assert.equal(workerStreamer.getSyncFallbackReason('6,6'), STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED);
    assert.equal(
      workerStreamer.getStreamingStats().fallbackCounts[STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED],
      1
    );

    const worker66Foliage = workerStreamer.microFoliage.getStats();
    assert.equal(worker66Foliage.totalInstances, sync66Foliage.totalInstances);
    assert.equal(worker66Foliage.grassTufts, sync66Foliage.grassTufts);
    assert.equal(worker66Foliage.canopyBoughs, sync66Foliage.canopyBoughs);
    assert.equal(worker66Foliage.featheredFerns, sync66Foliage.featheredFerns);
    assert.ok(sync66);

    syncStreamer.unloadChunk('6,6');
    workerStreamer.unloadChunk('6,6');

    // Tree-canopy chunk (-8, 4) also falls back to sync and preserves exact foliage counts.
    const syncTreeRec = syncStreamer.buildChunkNow(-8, 4);
    assert.ok(syncTreeRec.treeStats.count > 0, '(-8,4) must contain procedural trees');
    const syncTreeFoliage = syncStreamer.microFoliage.getStats();
    assert.ok(syncTreeFoliage.canopyBoughs > 0 && syncTreeFoliage.grassTufts > 0);
    queueSingleChunk(workerStreamer, -8, 4);
    workerStreamer.update(-7.5 * 16, 4.5 * 16, 0.016);
    assert.equal(endpoint.sent.filter((m) => m.type === CHUNK_MSG.BUILD_CHUNK).length, 0);
    assert.equal(workerStreamer.microFoliage.getStats().totalInstances, syncTreeFoliage.totalInstances);
    assert.equal(
      workerStreamer.getStreamingStats().fallbackCounts[STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED],
      2
    );
    syncStreamer.unloadChunk('-8,4');
    workerStreamer.unloadChunk('-8,4');

    // 3. Provably empty deep-water chunks remain eligible with decoration enabled (solid+water and solid+subsea+water).
    for (const [cx, cz] of [[50, 10], [10, 50]]) {
      const check = workerStreamer.canBuildChunkInWorker(cx, cz, 0);
      assert.deepEqual(check, { equivalent: true, reason: null }, `blank control (${cx},${cz}) must stay worker-eligible`);

      const key = queueSingleChunk(workerStreamer, cx, cz);
      const syncRec = syncStreamer.buildChunkNow(cx, cz);
      assert.equal(syncStreamer.microFoliage.getStats().totalInstances, 0, `blank control (${cx},${cz}) has 0 foliage`);

      const sentBefore = endpoint.sent.filter((m) => m.type === CHUNK_MSG.BUILD_CHUNK).length;
      workerStreamer.update((cx + 0.5) * 16, (cz + 0.5) * 16, 0.016);
      assert.equal(
        endpoint.sent.filter((m) => m.type === CHUNK_MSG.BUILD_CHUNK).length,
        sentBefore + 1,
        `blank control (${cx},${cz}) must dispatch to worker`
      );
      assert.equal(endpoint.flushAll(), 1);
      for (let f = 0; f < 6 && !workerStreamer.loadedChunks.has(key); f++) {
        workerStreamer.update((cx + 0.5) * 16, (cz + 0.5) * 16, 0.016);
      }
      const workerRec = workerStreamer.loadedChunks.get(key);
      assert.ok(workerRec, `blank control (${cx},${cz}) must mount from worker`);
      assert.equal(workerStreamer.microFoliage.getStats().totalInstances, 0);

      assertSurfaceParity(workerRec, syncRec, graph, workerStreamer, syncStreamer, cx, cz, key);
      assertLayerColorQuantParity(
        workerRec.group.children.find((c) => c.name === 'chunk_solid'),
        syncRec.group.children.find((c) => c.name === 'chunk_solid'),
        `${key}.solid`
      );
      assertLayerColorQuantParity(
        workerRec.group.children.find((c) => c.name === 'chunk_subsea_solid'),
        syncRec.group.children.find((c) => c.name === 'chunk_subsea_solid'),
        `${key}.subsea`
      );

      syncStreamer.unloadChunk(key);
      workerStreamer.unloadChunk(key);
      assert.equal(workerStreamer.uploadQueue.leasedGpuBytes, 0);
      assert.equal(scope.getStats().activeHandles, 0);
    }

    // 4. Custom micro-foliage handler (not InstancedMicroFoliage3D) has no proven invariant -> falls back even on (50, 10).
    const origFoliage = workerStreamer.microFoliage;
    workerStreamer.microFoliage = {
      populateChunk() {},
      removeChunk() {},
      update() {},
      clearAll() {},
      dispose() {},
    };
    assert.deepEqual(workerStreamer.canBuildChunkInWorker(50, 10, 0), {
      equivalent: false,
      reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED,
    });
    workerStreamer.microFoliage = origFoliage;
    assert.equal(workerStreamer.canBuildChunkInWorker(50, 10, 0).equivalent, true);

    // 5. HDR +Y bounce (> 1.0) chunk (-60, 60) falls back when decoration is on (not all deep water)
    //    and its frozen Uint8 quantization error stays bounded by FACE_BOUNCE[+Y] excess (<= 0.04).
    assert.equal(
      workerStreamer.canBuildChunkInWorker(-60, 60, 0).reason,
      STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED
    );
    const syncHdr = syncStreamer.buildChunkNow(-60, 60);
    const pureHdr = buildPureChunkPayload({ epoch: 0, seed: TEST_SEED, cx: -60, cz: 60, lod: 0 });
    const hdrGeoms = assembleChunkGeometries(pureHdr);
    const hdrMounted = legacyDirectStreamer.mountChunkFromWorkerResult(pureHdr, hdrGeoms);
    const hdrStats = assertLayerColorQuantParity(
      hdrMounted.group.children.find((c) => c.name === 'chunk_solid'),
      syncHdr.group.children.find((c) => c.name === 'chunk_solid'),
      '-60,60.hdr_solid',
      0.04 + 1e-6
    );
    assert.ok(hdrStats.clamped > 0, '(-60,60) exercises frozen Uint8 > 1.0 clamping boundary');
    syncStreamer.unloadChunk('-60,60');
    legacyDirectStreamer.unloadChunk('-60,60');
  } finally {
    await syncStreamer.dispose();
    await legacyDirectStreamer.dispose();
    await workerStreamer.dispose();
    scope.dispose();
  }
});

test('Turn 19A.3: Disabling micro-foliage lets land chunk (6,6) run on worker with full parity', async () => {
  const graph = MacroWorldGraph.getShared(TEST_SEED);
  const syncNoFoliage = new ChunkStreamer3D(new THREE.Group(), graph, {
    renderRadius: 3,
    enableMicroFoliage: false,
    streaming: { enabled: false },
  });
  const scope = new ResourceScope('turn19-nofoliage-scope');
  let endpoint = null;
  const workerNoFoliage = new ChunkStreamer3D(new THREE.Group(), graph, {
    renderRadius: 3,
    enableMicroFoliage: false,
    streaming: {
      enabled: true,
      budget: { tier: 'standard', maxQueueDepth: 8 },
      capabilities: { workers: true, hardwareConcurrency: 2 },
      workerFactory: () => {
        endpoint = createProtocolWorkerEndpoint();
        return endpoint;
      },
      bufferScope: scope,
    },
  });

  try {
    await workerNoFoliage.workerPool.init();
    assert.equal(syncNoFoliage.microFoliage, null);
    assert.equal(workerNoFoliage.microFoliage, null);
    assert.deepEqual(workerNoFoliage.canBuildChunkInWorker(6, 6, 0), { equivalent: true, reason: null });

    const syncRec = syncNoFoliage.buildChunkNow(6, 6);
    const key = queueSingleChunk(workerNoFoliage, 6, 6);
    workerNoFoliage.update(6.5 * 16, 6.5 * 16, 0.016);
    assert.equal(endpoint.pendingBuilds.length, 1);
    assert.equal(endpoint.flushAll(), 1);
    for (let f = 0; f < 6 && !workerNoFoliage.loadedChunks.has(key); f++) {
      workerNoFoliage.update(6.5 * 16, 6.5 * 16, 0.016);
    }
    const workerRec = workerNoFoliage.loadedChunks.get(key);
    assert.ok(workerRec);

    assertSurfaceParity(workerRec, syncRec, graph, workerNoFoliage, syncNoFoliage, 6, 6, '6,6.nofoliage');
    const colInfo = assertLayerColorQuantParity(
      workerRec.group.children.find((c) => c.name === 'chunk_solid'),
      syncRec.group.children.find((c) => c.name === 'chunk_solid'),
      '6,6.nofoliage.solid'
    );
    assert.equal(colInfo.clamped, 0);

    // Enabling micro-foliage mid-flight prevents mounting an already-built land payload and falls back to sync.
    workerNoFoliage.unloadChunk(key);
    assert.equal(scope.getStats().activeHandles, 0);
    queueSingleChunk(workerNoFoliage, 6, 6);
    workerNoFoliage.update(6.5 * 16, 6.5 * 16, 0.016);
    assert.equal(endpoint.pendingBuilds.length, 1);
    workerNoFoliage.microFoliage = {
      populateChunk() {},
      removeChunk() {},
      update() {},
      clearAll() {},
      dispose() {},
    };
    assert.equal(endpoint.flushAll(), 1);
    assert.equal(workerNoFoliage.uploadQueue.pendingCount, 0);
    assert.equal(
      workerNoFoliage.getStreamingStats().fallbackCounts[STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED],
      1
    );
    workerNoFoliage.update(6.5 * 16, 6.5 * 16, 0.016);
    assert.equal(workerNoFoliage.loadedChunks.has(key), true);
    assert.equal(
      workerNoFoliage.getStreamingStats().fallbackCounts[STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED],
      1,
      'fallback recorded on rejection must not be double-counted when sync build executes'
    );
    workerNoFoliage.microFoliage = null;
  } finally {
    await syncNoFoliage.dispose();
    await workerNoFoliage.dispose();
    scope.dispose();
  }
});

test('Turn 19A.4: Rejects mount-time foliage bypass, stale epoch, duplicate upload, expired lease, exclusion change, and double release', async () => {
  const graph = MacroWorldGraph.getShared(TEST_SEED);
  const scope = new ResourceScope('turn19-guards-scope');
  let endpoint = null;
  const streamer = new ChunkStreamer3D(new THREE.Group(), graph, {
    renderRadius: 3,
    streaming: {
      enabled: true,
      budget: { tier: 'standard', maxQueueDepth: 8 },
      capabilities: { workers: true, hardwareConcurrency: 2 },
      workerFactory: () => {
        endpoint = createProtocolWorkerEndpoint();
        return endpoint;
      },
      bufferScope: scope,
    },
  });

  try {
    await streamer.workerPool.init();
    assert.ok(endpoint);

    // 1. Direct mount of grass/canopy chunk (6, 6) while useWorkers=true is blocked, releases lease, and requeues sync once.
    const pure66 = buildPureChunkPayload({ epoch: 0, seed: TEST_SEED, cx: 6, cz: 6, lod: 0 });
    let lease66Releases = 0;
    const geoms66 = {
      ...assembleChunkGeometries(pure66),
      release() {
        lease66Releases += 1;
      },
    };
    streamer._primedInitial = true;
    streamer._lastCenterCx = 6;
    streamer._lastCenterCz = 6;
    assert.equal(streamer.mountChunkFromWorkerResult(pure66, geoms66), null);
    assert.equal(lease66Releases, 1);
    assert.equal(streamer.loadedChunks.has('6,6'), false);
    assert.equal(streamer.surfaceRegistry.hasChunk('6,6'), false);
    assert.equal(streamer.getSyncFallbackReason('6,6'), STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED);
    assert.equal(streamer.getStreamingStats().fallbackCounts[STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED], 1);

    // Next update completes the sync build without double-counting the fallback and populates micro-foliage.
    streamer.update(6.5 * 16, 6.5 * 16, 0.016);
    assert.equal(streamer.loadedChunks.has('6,6'), true);
    assert.ok(streamer.microFoliage.getStats().totalInstances > 0);
    assert.equal(streamer.getStreamingStats().fallbackCounts[STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED], 1);
    streamer.unloadChunk('6,6');
    assert.equal(streamer.microFoliage.getStats().totalInstances, 0);

    // 2. Malformed chunkResult rejected.
    let badReleases = 0;
    assert.equal(
      streamer.mountChunkFromWorkerResult({ cx: 50, cz: 10, key: '99,99', epoch: 0 }, { release: () => { badReleases += 1; } }),
      null
    );
    assert.equal(badReleases, 1);
    assert.equal(streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.WORKER_RESULT_INVALID], 1);

    // 3. Stale epoch and wrong seed rejected at enqueue and mount.
    const pure5010 = buildPureChunkPayload({ epoch: 0, seed: TEST_SEED, cx: 50, cz: 10, lod: 0 });
    const stalePayload = { ...pure5010, epoch: 99 };
    const wrongSeedPayload = { ...pure5010, seed: ALT_SEED };
    streamer._enqueueWorkerResult(stalePayload);
    streamer._enqueueWorkerResult(wrongSeedPayload);
    let staleReleases = 0;
    assert.equal(
      streamer.mountChunkFromWorkerResult(stalePayload, { release: () => { staleReleases += 1; } }),
      null
    );
    assert.equal(staleReleases, 1);
    assert.equal(streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.STALE_EPOCH], 3);

    // 4. Duplicate upload at enqueue (same pending chunk) and at mount (already loaded).
    streamer._lastCenterCx = 50;
    streamer._lastCenterCz = 10;
    streamer._enqueueWorkerResult(pure5010);
    assert.equal(streamer.uploadQueue.pendingCount, 1);
    streamer._enqueueWorkerResult(pure5010);
    assert.equal(streamer.uploadQueue.pendingCount, 1);
    assert.equal(streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.DUPLICATE_UPLOAD], 1);

    for (let f = 0; f < 6 && !streamer.loadedChunks.has('50,10'); f++) {
      streamer.uploadQueue.flushFrame(100);
    }
    const mounted5010 = streamer.loadedChunks.get('50,10');
    assert.ok(mounted5010);
    assert.ok(scope.getStats().activeHandles >= 1);

    // Enqueueing again while loaded is rejected as duplicate.
    streamer._enqueueWorkerResult(pure5010);
    assert.equal(streamer.uploadQueue.pendingCount, 0);
    assert.equal(streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.DUPLICATE_UPLOAD], 2);

    // Direct mount while loaded returns null, keeps original record, and releases duplicate lease.
    let dupReleases = 0;
    const dupRes = streamer.mountChunkFromWorkerResult(pure5010, { release: () => { dupReleases += 1; } });
    assert.equal(dupRes, null);
    assert.equal(dupReleases, 1);
    assert.equal(streamer.loadedChunks.get('50,10'), mounted5010);
    assert.equal(streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.DUPLICATE_UPLOAD], 3);

    // 5. Double release on unloadChunk and direct _releaseGpuLease invocation.
    const releasedBefore = streamer.uploadQueue.getStats().releasedLeases;
    const leaseFn = mounted5010._releaseGpuLease;
    assert.equal(typeof leaseFn, 'function');
    streamer.unloadChunk('50,10');
    streamer.unloadChunk('50,10');
    leaseFn();
    leaseFn();
    assert.equal(streamer.uploadQueue.getStats().releasedLeases, releasedBefore + 1);
    assert.equal(streamer.uploadQueue.leasedGpuBytes, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(streamer.surfaceRegistry.hasChunk('50,10'), false);

    // 6. Expired lease rejections (already-released FrameUploadQueue lease, wrong leaseId, explicit flag, replayed mount object).
    const probeQueue = new FrameUploadQueue({ initialEpoch: 0, frameBudgetMs: 100 });
    probeQueue.enqueue(pure5010, 10);
    const probeFlush = probeQueue.flushFrame(100);
    const prepared5010 = probeFlush.mountedRecords[0].geometries;
    // Unknown leaseId against streamer.uploadQueue._activeLeases -> expired_lease.
    assert.equal(streamer.mountChunkFromWorkerResult(pure5010, prepared5010), null);
    assert.equal(streamer.loadedChunks.has('50,10'), false);
    assert.equal(streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.EXPIRED_LEASE], 1);

    // Replaying the same already-released prepared object does not double-call release.
    let customRel = 0;
    const customPrepared = { ...assembleChunkGeometries(pure5010), release: () => { customRel += 1; } };
    const firstMount = streamer.mountChunkFromWorkerResult(pure5010, customPrepared);
    assert.ok(firstMount);
    streamer.unloadChunk('50,10');
    assert.equal(customRel, 1);
    assert.equal(streamer.mountChunkFromWorkerResult(pure5010, customPrepared), null);
    assert.equal(customRel, 1, 'replayed expired lease must not double-release');
    assert.equal(streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.EXPIRED_LEASE], 2);

    // Explicit released / expired / mismatched epoch markers on preparedGeometries.
    assert.equal(streamer.mountChunkFromWorkerResult(pure5010, { released: true, release() {} }), null);
    assert.equal(streamer.mountChunkFromWorkerResult(pure5010, { expired: true, release() {} }), null);
    assert.equal(streamer.mountChunkFromWorkerResult(pure5010, { epoch: 2, release() {} }), null);
    assert.equal(streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.EXPIRED_LEASE], 5);
    probeQueue.dispose();

    // 7. Exclusion zone registered while chunk is in upload queue blocks mount and falls back to sync.
    streamer._enqueueWorkerResult(pure5010);
    assert.equal(streamer.uploadQueue.pendingCount, 1);
    streamer.registerExclusionZone({
      id: 'turn19_midflight_arena',
      minX: 50 * 16 + 2,
      minZ: 10 * 16 + 2,
      maxX: 50 * 16 + 12,
      maxZ: 10 * 16 + 12,
      pad: 0.5,
    });
    for (let f = 0; f < 4 && streamer.uploadQueue.pendingCount > 0; f++) {
      streamer.uploadQueue.flushFrame(100);
    }
    assert.equal(streamer.loadedChunks.has('50,10'), false);
    assert.equal(streamer.uploadQueue.leasedGpuBytes, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(streamer.getSyncFallbackReason('50,10'), STREAMING_FALLBACK_REASONS.EXCLUSION_ZONE_OVERLAP);
    streamer.update(50.5 * 16, 10.5 * 16, 0.016);
    assert.equal(streamer.loadedChunks.has('50,10'), true);
    streamer.unloadChunk('50,10');
    streamer.clearExclusionZones(true);
    assert.equal(streamer.canBuildChunkInWorker(50, 10, 0).equivalent, true);

    // Clearing builtin exclusion zones triggers builtin_exclusions_modified.
    streamer.clearExclusionZones(false);
    assert.equal(
      streamer.canBuildChunkInWorker(50, 10, 0).reason,
      STREAMING_FALLBACK_REASONS.BUILTIN_EXCLUSIONS_MODIFIED
    );

    // 8. Subsea geometry is disposed strictly once on unload (not duplicated via ownedDisposables).
    const syncSub = streamer.buildChunkNow(10, 50);
    const subMesh = syncSub.group.children.find((c) => c.name === 'chunk_subsea_solid');
    assert.ok(subMesh);
    let subDisposeCount = 0;
    const origDispose = subMesh.geometry.dispose.bind(subMesh.geometry);
    subMesh.geometry.dispose = () => {
      subDisposeCount += 1;
      origDispose();
    };
    streamer.unloadChunk('10,50');
    assert.equal(subDisposeCount, 1, 'subsea geometry must be disposed exactly once');

    // 9. Disposed scope causes expired_lease rejection.
    const nextEpoch = streamer.bumpStreamingEpoch(TEST_SEED);
    const pureNext = buildPureChunkPayload({ epoch: nextEpoch, seed: TEST_SEED, cx: 50, cz: 10, lod: 0 });
    scope.dispose();
    assert.equal(streamer.mountChunkFromWorkerResult(pureNext, { leaseId: 1, release() {} }), null);
    assert.equal(streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.EXPIRED_LEASE], 6);

    // 10. Double dispose is idempotent, and mounting after dispose is rejected.
    await streamer.dispose();
    assert.equal(streamer.dispose(), null);
    let postDisposeRel = 0;
    assert.equal(
      streamer.mountChunkFromWorkerResult(pureNext, { release: () => { postDisposeRel += 1; } }),
      null
    );
    assert.equal(postDisposeRel, 1);
  } finally {
    await streamer.dispose();
    if (!scope.disposed) scope.dispose();
  }
});

test('Turn 19A.5: GPU memory budget rejection from FrameUploadQueue falls back to sync with countable reason', async () => {
  const graph = MacroWorldGraph.getShared(TEST_SEED);
  const pure5010 = buildPureChunkPayload({ epoch: 0, seed: TEST_SEED, cx: 50, cz: 10, lod: 0 });
  const chunkBytes = estimateChunkGeometryBytes(pure5010);
  assert.ok(chunkBytes > 64);

  let endpoint = null;
  const streamer = new ChunkStreamer3D(new THREE.Group(), graph, {
    renderRadius: 3,
    streaming: {
      enabled: true,
      budget: {
        tier: 'standard',
        maxQueueDepth: 8,
        maxGpuBytes: 32,
        maxUploadBytesPerFrame: 32,
      },
      capabilities: { workers: true, hardwareConcurrency: 2 },
      workerFactory: () => {
        endpoint = createProtocolWorkerEndpoint();
        return endpoint;
      },
    },
  });

  try {
    await streamer.workerPool.init();
    const key = queueSingleChunk(streamer, 50, 10);
    streamer.update(50.5 * 16, 10.5 * 16, 0.016);
    assert.equal(endpoint.flushAll(), 1);

    for (let f = 0; f < 4 && !streamer.loadedChunks.has(key); f++) {
      streamer.update(50.5 * 16, 10.5 * 16, 0.016);
    }
    assert.equal(streamer.loadedChunks.has(key), true);
    assert.equal(streamer.getSyncFallbackReason(key), STREAMING_FALLBACK_REASONS.GPU_MEMORY_BUDGET_EXCEEDED);
    assert.equal(
      streamer.getStreamingStats().fallbackCounts[STREAMING_FALLBACK_REASONS.GPU_MEMORY_BUDGET_EXCEEDED],
      1
    );
  } finally {
    await streamer.dispose();
  }
});
