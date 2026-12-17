/**
 * @file tests/turn22-dispatch-parity.test.js
 * WP-22F verification for strict chunk worker dispatch gating (`classifyChunkForDispatch`),
 * legacy preliminary screening compatibility (`classifyChunkWorkerEquivalence`),
 * default-off invariants, micro-foliage evidence classification (disabled, proven empty,
 * required, missing/partial, contradictory, stale), mid-flight anchor and exclusion changes,
 * upload-time version/world/epoch/lease/duplicate rejections, and sync vs worker parity.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import {
  CHUNK_MSG,
  CONTRACT_VERSION,
  DEFAULT_CHUNK_GENERATOR_VERSION,
  formatChunkKey,
  validateChunkResult,
} from '../src/workers/ChunkBuildProtocol.js';
import { attachChunkWorkerEndpoint } from '../src/workers/VoxelChunkWorker.js';
import { FrameUploadQueue, assembleChunkGeometries } from '../src/workers/FrameUploadQueue.js';
import {
  STREAMING_FALLBACK_REASONS,
  classifyChunkForDispatch,
  classifyChunkWorkerEquivalence,
  streamingOptions,
} from '../src/workers/StreamingPolicy.js';
import { directorWorldOptions } from '../src/app/WorldSystemBinding.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { MacroWorldGraph } from '../src/world/MacroWorldGraph.js';
import {
  ChunkStreamer3D,
  NavGrid3D,
  buildPureChunkPayload,
} from '../src/world/MicroVoxelDioramaBuilder.js';

const TEST_SEED = 'CINDER-7042-GORGE';
const ALT_SEED = 'CINDER-7042-ALT-T22';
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
      if (event && listeners[event]) {
        listeners[event].clear();
      } else {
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

function queueSingleChunk(streamer, cx, cz) {
  const key = formatChunkKey(cx, cz);
  streamer._primedInitial = true;
  streamer._lastCenterCx = cx;
  streamer._lastCenterCz = cz;
  streamer.pendingSet.add(key);
  streamer.pendingQueue.push({ cx, cz, key, distSq: 0 });
  return key;
}

function assertTypedArraysEqual(actual, expected, label) {
  assert.ok(actual && expected, `${label}: both TypedArrays must exist`);
  assert.equal(actual.constructor, expected.constructor, `${label}: constructor mismatch`);
  assert.equal(actual.length, expected.length, `${label}: length mismatch`);
  const ua = new Uint8Array(actual.buffer, actual.byteOffset, actual.byteLength);
  const ub = new Uint8Array(expected.buffer, expected.byteOffset, expected.byteLength);
  assert.equal(Buffer.compare(ua, ub), 0, `${label}: byte content mismatch`);
}

function assertLayerParity(workerMesh, syncMesh, label) {
  if (!syncMesh && !workerMesh) return;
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
  assert.equal(wColAttr.normalized, true, `${label}.color must be normalized Uint8`);
  let maxErr = 0;
  for (let i = 0; i < sCol.length; i++) {
    const expectedByte = Math.max(0, Math.min(255, Math.round(sCol[i] * 255)));
    assert.equal(wCol[i], expectedByte, `${label}.color[${i}] mismatch`);
    const err = Math.abs(wCol[i] / 255 - sCol[i]);
    if (err > maxErr) maxErr = err;
  }
  assert.ok(maxErr <= HALF_LSB_EPS, `${label}.color maxErr=${maxErr} exceeded ${HALF_LSB_EPS}`);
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
  assertTypedArraysEqual(wSpans.offsets, sSpans.offsets, `${label}.spans.offsets`);
  assertTypedArraysEqual(wSpans.topY, sSpans.topY, `${label}.spans.topY`);
  assertTypedArraysEqual(wSpans.bottomY, sSpans.bottomY, `${label}.spans.bottomY`);
  assertTypedArraysEqual(wSpans.flags, sSpans.flags, `${label}.spans.flags`);
  assertTypedArraysEqual(wSpans.kindCodes, sSpans.kindCodes, `${label}.spans.kindCodes`);
  assertTypedArraysEqual(wSpans.headroomM, sSpans.headroomM, `${label}.spans.headroomM`);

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

test('Turn 22F.1: Default-off invariants hold across headless, software renderer, unknown platforms, and omitted flags', async () => {
  assert.equal(CONTRACT_VERSION, 1);
  assert.equal(DEFAULT_CHUNK_GENERATOR_VERSION, 1);

  for (const input of [
    undefined,
    {},
    { capabilities: { headless: true } },
    { capabilities: { headlessDataOnly: true } },
    { capabilities: { softwareRenderer: true } },
    { capabilities: { webWorker: false, nodeWorkerThreads: false } },
  ]) {
    const res = streamingOptions(input);
    assert.equal(res.ok, true);
    assert.equal(res.enabled, false);
    assert.equal(res.useWorkers, false);
    assert.equal(res.reason, STREAMING_FALLBACK_REASONS.DISABLED_BY_DEFAULT);
  }

  const headlessEnabled = streamingOptions({ enabled: true, capabilities: { headlessDataOnly: true } });
  assert.equal(headlessEnabled.useWorkers, false);
  assert.equal(headlessEnabled.reason, STREAMING_FALLBACK_REASONS.HEADLESS_DATA_ONLY);

  const unknownEnabled = streamingOptions({
    enabled: true,
    capabilities: { webWorker: false, nodeWorkerThreads: false },
  });
  assert.equal(unknownEnabled.useWorkers, false);
  assert.equal(unknownEnabled.reason, STREAMING_FALLBACK_REASONS.WORKERS_UNAVAILABLE);

  assert.deepEqual(
    directorWorldOptions({ _isHeadless: true, worldPorts: { streaming: { enabled: true } } }).streaming,
    { enabled: false }
  );
  assert.deepEqual(
    directorWorldOptions({ renderer3d: { isSoftwareRenderer: true }, worldPorts: { streaming: { enabled: true } } }).streaming,
    { enabled: false }
  );

  const graph = MacroWorldGraph.getShared(TEST_SEED);
  const defaultStreamer = new ChunkStreamer3D(new THREE.Group(), graph, { renderRadius: 3 });
  const headlessStreamer = new ChunkStreamer3D(null, graph, {
    headlessDataOnly: true,
    streaming: { enabled: true, capabilities: { workers: true } },
  });
  try {
    assert.equal(defaultStreamer.useWorkers, false);
    assert.equal(defaultStreamer.workerPool, null);
    assert.equal(headlessStreamer.useWorkers, false);
    assert.equal(headlessStreamer.workerPool, null);
    assert.equal(headlessStreamer.getStreamingStats().disabledReason, STREAMING_FALLBACK_REASONS.HEADLESS_DATA_ONLY);
  } finally {
    await defaultStreamer.dispose();
    await headlessStreamer.dispose();
  }
});

test('Turn 22F.2: classifyChunkForDispatch distinguishes disabled, proven empty, required, missing, contradictory, stale, and invalid while keeping legacy screening', () => {
  const base = {
    useWorkers: true,
    hasValidSeed: true,
    isSharedMacroGraph: true,
    hasStructureProps: false,
  };

  // Reference exemplar: same chunk passes legacy screen, fails strict dispatch when evidence is omitted.
  assert.deepEqual(classifyChunkWorkerEquivalence(base), { equivalent: true, reason: null });
  const omitted = classifyChunkForDispatch(base);
  assert.equal(Object.isFrozen(omitted), true);
  assert.deepEqual(omitted, {
    equivalent: false,
    reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_MISSING,
    evidence: 'missing',
  });

  // Omitted or false useWorkers never enables dispatch.
  assert.deepEqual(classifyChunkForDispatch(), {
    equivalent: false,
    reason: STREAMING_FALLBACK_REASONS.DISABLED_BY_DEFAULT,
    evidence: null,
  });
  assert.deepEqual(
    classifyChunkForDispatch({ hasValidSeed: true, isSharedMacroGraph: true, microFoliageEnabled: false }),
    { equivalent: false, reason: STREAMING_FALLBACK_REASONS.DISABLED_BY_DEFAULT, evidence: null }
  );
  assert.deepEqual(
    classifyChunkForDispatch({ ...base, useWorkers: false, microFoliageEnabled: false }),
    { equivalent: false, reason: STREAMING_FALLBACK_REASONS.DISABLED, evidence: null }
  );

  // Explicit disabled without contradictory evidence.
  for (const patch of [
    { microFoliageEnabled: false },
    { microFoliageEnabled: false, hasMicroFoliageAnchors: false },
    { microFoliageEnabled: false, microFoliageProvenEmpty: true },
    { microFoliageEnabled: false, hasMicroFoliageAnchors: false, microFoliageProvenEmpty: true },
  ]) {
    assert.deepEqual(classifyChunkForDispatch({ ...base, ...patch }), {
      equivalent: true,
      reason: null,
      evidence: 'disabled',
    });
  }

  // Legacy API allows disabled + contradictory flags; strict dispatch rejects as contradictory.
  assert.deepEqual(
    classifyChunkWorkerEquivalence({
      ...base,
      microFoliageEnabled: false,
      hasMicroFoliageAnchors: true,
      microFoliageProvenEmpty: false,
    }),
    { equivalent: true, reason: null }
  );
  for (const patch of [
    { microFoliageEnabled: false, hasMicroFoliageAnchors: true },
    { microFoliageEnabled: false, microFoliageProvenEmpty: false },
    { microFoliageEnabled: false, hasMicroFoliageAnchors: true, microFoliageProvenEmpty: false },
    { microFoliageEnabled: false, hasMicroFoliageAnchors: true, microFoliageProvenEmpty: true },
    { microFoliageEnabled: true, hasMicroFoliageAnchors: true, microFoliageProvenEmpty: true },
    { hasMicroFoliageAnchors: true, microFoliageProvenEmpty: true },
  ]) {
    assert.deepEqual(classifyChunkForDispatch({ ...base, ...patch }), {
      equivalent: false,
      reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_CONTRADICTORY,
      evidence: 'contradictory',
    });
  }

  // Enabled + no anchors + proven empty is eligible.
  assert.deepEqual(
    classifyChunkForDispatch({
      ...base,
      microFoliageEnabled: true,
      hasMicroFoliageAnchors: false,
      microFoliageProvenEmpty: true,
    }),
    { equivalent: true, reason: null, evidence: 'proven_empty' }
  );

  // Enabled + known foliage present or not empty -> required.
  for (const patch of [
    { microFoliageEnabled: true, hasMicroFoliageAnchors: false, microFoliageProvenEmpty: false },
    { microFoliageEnabled: true, hasMicroFoliageAnchors: true, microFoliageProvenEmpty: false },
  ]) {
    assert.deepEqual(classifyChunkForDispatch({ ...base, ...patch }), {
      equivalent: false,
      reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED,
      evidence: 'required',
    });
  }

  // Legacy API allows enabled + provenEmpty without hasAnchors; strict dispatch rejects partial/non-boolean evidence.
  assert.deepEqual(
    classifyChunkWorkerEquivalence({ ...base, microFoliageEnabled: true, microFoliageProvenEmpty: true }),
    { equivalent: true, reason: null }
  );
  for (const patch of [
    { microFoliageEnabled: true },
    { microFoliageEnabled: true, hasMicroFoliageAnchors: false },
    { microFoliageEnabled: true, microFoliageProvenEmpty: true },
    { microFoliageEnabled: true, hasMicroFoliageAnchors: true },
    { microFoliageEnabled: true, microFoliageProvenEmpty: false },
    { microFoliageEnabled: true, hasMicroFoliageAnchors: null, microFoliageProvenEmpty: true },
    { microFoliageEnabled: true, hasMicroFoliageAnchors: false, microFoliageProvenEmpty: 'yes' },
    { microFoliageEnabled: false, hasMicroFoliageAnchors: null },
    { microFoliageEnabled: false, microFoliageProvenEmpty: 0 },
    { microFoliageEnabled: 'false' },
    { microFoliageEnabled: null },
    { hasMicroFoliageAnchors: false, microFoliageProvenEmpty: true },
  ]) {
    assert.deepEqual(classifyChunkForDispatch({ ...base, ...patch }), {
      equivalent: false,
      reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_MISSING,
      evidence: 'missing',
    });
  }

  // Stale evidence and identity mismatches.
  const proven = {
    ...base,
    microFoliageEnabled: true,
    hasMicroFoliageAnchors: false,
    microFoliageProvenEmpty: true,
  };
  assert.deepEqual(classifyChunkForDispatch({ ...proven, evidenceStale: true }), {
    equivalent: false,
    reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_STALE,
    evidence: 'stale',
  });
  assert.deepEqual(classifyChunkForDispatch({ ...proven, epoch: 2, expectedEpoch: 2, evidenceEpoch: 1 }), {
    equivalent: false,
    reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_STALE,
    evidence: 'stale',
  });
  assert.deepEqual(classifyChunkForDispatch({ ...proven, evidenceEpoch: 0 }), {
    equivalent: false,
    reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_STALE,
    evidence: 'stale',
  });
  assert.deepEqual(classifyChunkForDispatch({ ...proven, evidenceRevision: 1, expectedEvidenceRevision: 2 }), {
    equivalent: false,
    reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_STALE,
    evidence: 'stale',
  });
  assert.deepEqual(classifyChunkForDispatch({ ...proven, epoch: 0, expectedEpoch: 1 }), {
    equivalent: false,
    reason: STREAMING_FALLBACK_REASONS.STALE_EPOCH,
    evidence: 'stale',
  });
  assert.deepEqual(classifyChunkForDispatch({ ...proven, seed: TEST_SEED, expectedSeed: ALT_SEED }), {
    equivalent: false,
    reason: STREAMING_FALLBACK_REASONS.STALE_EPOCH,
    evidence: 'stale',
  });
  assert.deepEqual(classifyChunkForDispatch({ ...proven, worldId: 'world_a', expectedWorldId: 'world_b' }), {
    equivalent: false,
    reason: STREAMING_FALLBACK_REASONS.WORLD_MISMATCH,
    evidence: 'stale',
  });
  assert.deepEqual(classifyChunkForDispatch({ ...proven, generatorVersion: 2, expectedGeneratorVersion: 1 }), {
    equivalent: false,
    reason: STREAMING_FALLBACK_REASONS.GENERATOR_VERSION_MISMATCH,
    evidence: 'stale',
  });

  // Base flags stay strictly enforced and keep priority over micro-foliage evidence.
  assert.equal(classifyChunkForDispatch({ ...base, isSharedMacroGraph: undefined }).reason, STREAMING_FALLBACK_REASONS.NON_SHARED_MACRO_GRAPH);
  assert.equal(classifyChunkForDispatch({ ...base, hasValidSeed: false }).reason, STREAMING_FALLBACK_REASONS.INVALID_SEED);
  assert.equal(classifyChunkForDispatch({ ...base, lod: 1 }).reason, STREAMING_FALLBACK_REASONS.UNSUPPORTED_LOD);
  assert.equal(classifyChunkForDispatch({ ...base, lod: null }).reason, STREAMING_FALLBACK_REASONS.UNSUPPORTED_LOD);
  assert.equal(classifyChunkForDispatch({ ...base, hasStructureProps: true }).reason, STREAMING_FALLBACK_REASONS.STRUCTURE_PROPS);
  assert.equal(classifyChunkForDispatch({ ...base, hasExclusionOverlap: true }).reason, STREAMING_FALLBACK_REASONS.EXCLUSION_ZONE_OVERLAP);
  assert.equal(classifyChunkForDispatch({ ...base, isWonderChunk: true }).reason, STREAMING_FALLBACK_REASONS.WONDER_CHUNK);
  assert.equal(classifyChunkForDispatch({ ...base, isWonderEdge: true }).reason, STREAMING_FALLBACK_REASONS.WONDER_EDGE);
  assert.equal(classifyChunkForDispatch({ ...base, builtinsModified: true }).reason, STREAMING_FALLBACK_REASONS.BUILTIN_EXCLUSIONS_MODIFIED);

  // Reject non-plain objects, dangerous keys, accessors, and non-boolean optional flags.
  const protoPoison = JSON.parse('{"useWorkers":true,"__proto__":{"polluted":true}}');
  const getterCtx = { ...proven };
  Object.defineProperty(getterCtx, 'microFoliageProvenEmpty', { enumerable: true, get: () => true });
  for (const bad of [
    null,
    [],
    42,
    'ok',
    new Date(),
    protoPoison,
    getterCtx,
    { ...proven, hasExclusionOverlap: null },
    { ...proven, fn: () => {} },
  ]) {
    assert.deepEqual(classifyChunkForDispatch(bad), {
      equivalent: false,
      reason: STREAMING_FALLBACK_REASONS.INVALID_DISPATCH_CONTEXT,
      evidence: null,
    });
  }
});

test('Turn 22F.3: Missing evidence, newly added anchors, and exclusion changes block dispatch and mid-flight/queued replies with clean fallback', async () => {
  const graph = MacroWorldGraph.getShared(TEST_SEED);
  const scope = new ResourceScope('turn22-anchor-exclusion-scope');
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

  const origGetChunkFeatures = graph.getChunkFeatures.bind(graph);
  const origHighTown = graph.anchorMap.get('anchor_high_town');
  try {
    await streamer.workerPool.init();
    assert.ok(endpoint);

    // 1. Missing feature/anchor evidence forces sync fallback with micro_foliage_evidence_missing.
    graph.getChunkFeatures = (cx, cz) => (cx === 50 && cz === 10 ? null : origGetChunkFeatures(cx, cz));
    assert.deepEqual(streamer.canBuildChunkInWorker(50, 10, 0), {
      equivalent: false,
      reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_MISSING,
    });
    queueSingleChunk(streamer, 50, 10);
    streamer.update(50.5 * 16, 10.5 * 16, 0.016);
    assert.equal(endpoint.sent.filter((m) => m.type === CHUNK_MSG.BUILD_CHUNK).length, 0);
    assert.equal(streamer.loadedChunks.has('50,10'), true);
    assert.equal(streamer.getSyncFallbackReason('50,10'), STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_MISSING);
    streamer.unloadChunk('50,10');
    graph.getChunkFeatures = origGetChunkFeatures;

    // 2. Proven empty chunk (50, 10) dispatches; adding a new anchor mid-flight blocks enqueue and builds sync.
    assert.deepEqual(streamer.canBuildChunkInWorker(50, 10, 0), { equivalent: true, reason: null });
    queueSingleChunk(streamer, 50, 10);
    streamer.update(50.5 * 16, 10.5 * 16, 0.016);
    assert.equal(endpoint.pendingBuilds.length, 1);

    graph.getChunkFeatures = (cx, cz) => {
      const f = origGetChunkFeatures(cx, cz);
      if (cx === 50 && cz === 10) {
        return { ...f, anchors: [{ id: 'anchor_midflight_grove', x: 50 * 16 + 8, z: 10 * 16 + 8 }] };
      }
      return f;
    };
    assert.equal(endpoint.flushAll(), 1);
    assert.equal(streamer.uploadQueue.pendingCount, 0);
    assert.equal(streamer.loadedChunks.has('50,10'), false);
    assert.equal(streamer.getSyncFallbackReason('50,10'), STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED);
    streamer.update(50.5 * 16, 10.5 * 16, 0.016);
    assert.equal(streamer.loadedChunks.has('50,10'), true);
    streamer.unloadChunk('50,10');
    graph.getChunkFeatures = origGetChunkFeatures;

    // 3. Moving anchor_high_town into (50, 10) while reply is already queued invalidates cache and blocks mount.
    assert.equal(streamer.canBuildChunkInWorker(50, 10, 0).equivalent, true);
    assert.equal(streamer._microFoliageEmptyCache.has('50,10'), true);
    const pure5010 = buildPureChunkPayload({ epoch: 0, seed: TEST_SEED, cx: 50, cz: 10, lod: 0 });
    streamer._enqueueWorkerResult(pure5010);
    assert.equal(streamer.uploadQueue.pendingCount, 1);

    graph.anchorMap.set('anchor_high_town', { ...origHighTown, x: 50 * 16 + 8, z: 10 * 16 + 8 });
    for (let f = 0; f < 4 && streamer.uploadQueue.pendingCount > 0; f++) {
      streamer.uploadQueue.flushFrame(100);
    }
    assert.equal(streamer.loadedChunks.has('50,10'), false);
    assert.equal(streamer.uploadQueue.leasedGpuBytes, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(streamer._microFoliageEmptyCache.has('50,10'), false);
    assert.equal(streamer.getSyncFallbackReason('50,10'), STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED);
    streamer.pendingQueue.length = 0;
    streamer.pendingSet.clear();
    if (origHighTown) {
      graph.anchorMap.set('anchor_high_town', origHighTown);
    } else {
      graph.anchorMap.delete('anchor_high_town');
    }
    assert.equal(streamer.canBuildChunkInWorker(50, 10, 0).equivalent, true);

    // 4. Stale stamped cache entries on anchor-free non-empty chunk (-60, 60) are ignored and refreshed.
    for (const staleEntry of [
      {
        provenEmpty: true,
        epoch: 99,
        seed: TEST_SEED,
        worldId: null,
        macroGraph: graph,
        microFoliage: streamer.microFoliage,
        exclusionRevision: streamer._exclusionRevision,
      },
      {
        provenEmpty: true,
        epoch: streamer.streamingEpoch,
        seed: TEST_SEED,
        worldId: 'world_other',
        macroGraph: graph,
        microFoliage: streamer.microFoliage,
        exclusionRevision: streamer._exclusionRevision,
      },
      {
        provenEmpty: true,
        epoch: streamer.streamingEpoch,
        seed: TEST_SEED,
        worldId: null,
        macroGraph: graph,
        microFoliage: streamer.microFoliage,
        exclusionRevision: streamer._exclusionRevision + 7,
      },
    ]) {
      streamer._microFoliageEmptyCache.set('-60,60', staleEntry);
      assert.deepEqual(streamer.canBuildChunkInWorker(-60, 60, 0), {
        equivalent: false,
        reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED,
      });
      assert.equal(streamer._microFoliageEmptyCache.get('-60,60')?.provenEmpty, false);
    }

    // 5. Exclusion zones (custom and dynamic arena on microFoliage) block dispatch and release queued leases.
    streamer.registerExclusionZone({
      id: 'turn22_arena_zone',
      minX: 50 * 16 + 2,
      minZ: 10 * 16 + 2,
      maxX: 50 * 16 + 12,
      maxZ: 10 * 16 + 12,
      pad: 0.5,
    });
    assert.equal(streamer.canBuildChunkInWorker(50, 10, 0).reason, STREAMING_FALLBACK_REASONS.EXCLUSION_ZONE_OVERLAP);
    streamer.clearExclusionZones(true);
    assert.equal(streamer.canBuildChunkInWorker(50, 10, 0).equivalent, true);

    streamer.microFoliage.setDynamicArenaExclusionZones([
      { id: 'turn22_dyn_arena', minX: 50 * 16 + 4, minZ: 10 * 16 + 4, maxX: 50 * 16 + 10, maxZ: 10 * 16 + 10, pad: 0 },
    ]);
    assert.equal(streamer.canBuildChunkInWorker(50, 10, 0).reason, STREAMING_FALLBACK_REASONS.EXCLUSION_ZONE_OVERLAP);
    streamer.microFoliage.clearDynamicArenaExclusionZones();
    assert.equal(streamer.canBuildChunkInWorker(50, 10, 0).equivalent, true);

    // Registering exclusion zone while queued rejects mount and releases GPU lease cleanly.
    streamer._enqueueWorkerResult(pure5010);
    assert.equal(streamer.uploadQueue.pendingCount, 1);
    streamer.registerExclusionZone({
      id: 'turn22_queued_zone',
      minX: 50 * 16 + 1,
      minZ: 10 * 16 + 1,
      maxX: 50 * 16 + 8,
      maxZ: 10 * 16 + 8,
      pad: 0.25,
    });
    for (let f = 0; f < 4 && streamer.uploadQueue.pendingCount > 0; f++) {
      streamer.uploadQueue.flushFrame(100);
    }
    assert.equal(streamer.loadedChunks.has('50,10'), false);
    assert.equal(streamer.uploadQueue.leasedGpuBytes, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(streamer.getSyncFallbackReason('50,10'), STREAMING_FALLBACK_REASONS.EXCLUSION_ZONE_OVERLAP);
  } finally {
    graph.getChunkFeatures = origGetChunkFeatures;
    if (origHighTown) {
      graph.anchorMap.set('anchor_high_town', origHighTown);
    } else {
      graph.anchorMap.delete('anchor_high_town');
    }
    await streamer.dispose();
    scope.dispose();
  }
});

test('Turn 22F.4: Upload re-verifies version, world, epoch, lease expiration, duplicate replies, and disabling mid-queue', async () => {
  const graph = MacroWorldGraph.getShared(TEST_SEED);
  const scope = new ResourceScope('turn22-upload-guards-scope');
  let endpoint = null;
  const streamer = new ChunkStreamer3D(new THREE.Group(), graph, {
    renderRadius: 3,
    worldId: 'world_alpha',
    generatorVersion: DEFAULT_CHUNK_GENERATOR_VERSION,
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
  const legacyDirect = new ChunkStreamer3D(new THREE.Group(), graph, { renderRadius: 3, useWorkers: false });

  try {
    await streamer.workerPool.init();
    assert.ok(endpoint);

    const pure5010 = buildPureChunkPayload({ epoch: 0, seed: TEST_SEED, cx: 50, cz: 10, lod: 0 });
    assert.equal(validateChunkResult(pure5010).ok, true);

    // 1. Legacy direct mount (never enabled workers) stays compatible.
    assert.ok(legacyDirect.mountChunkFromWorkerResult(pure5010, assembleChunkGeometries(pure5010)));
    legacyDirect.unloadChunk('50,10');

    // 2. Generator version mismatch and omission rejected at enqueue and mount.
    const wrongVer = { ...pure5010, worldId: 'world_alpha', generatorVersion: 2 };
    const missingVer = { ...pure5010, worldId: 'world_alpha', generatorVersion: undefined };
    streamer._enqueueWorkerResult(wrongVer);
    streamer._enqueueWorkerResult(missingVer);
    let verRel = 0;
    assert.equal(
      streamer.mountChunkFromWorkerResult(wrongVer, { release: () => { verRel += 1; } }),
      null
    );
    assert.equal(verRel, 1);
    assert.equal(
      streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.GENERATOR_VERSION_MISMATCH],
      3
    );

    // 3. World mismatch (explicit wrong world and untracked omitted world) rejected.
    const wrongWorld = { ...pure5010, worldId: 'world_beta' };
    streamer._enqueueWorkerResult(wrongWorld);
    streamer._enqueueWorkerResult(pure5010);
    let worldRel = 0;
    assert.equal(
      streamer.mountChunkFromWorkerResult(wrongWorld, { release: () => { worldRel += 1; } }),
      null
    );
    assert.equal(worldRel, 1);
    assert.equal(
      streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.WORLD_MISMATCH],
      3
    );

    // 4. Mid-flight worldId swap without epoch bump rejects returning frozen worker packet.
    queueSingleChunk(streamer, 50, 10);
    streamer.update(50.5 * 16, 10.5 * 16, 0.016);
    assert.equal(endpoint.pendingBuilds.length, 1);
    streamer.worldId = 'world_beta';
    assert.equal(endpoint.flushAll(), 1);
    assert.equal(streamer.uploadQueue.pendingCount, 0);
    assert.equal(
      streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.WORLD_MISMATCH],
      4
    );

    // 5. Mid-queue worldId swap rejects mount and releases lease.
    queueSingleChunk(streamer, 50, 10);
    streamer.update(50.5 * 16, 10.5 * 16, 0.016);
    assert.equal(endpoint.flushAll(), 1);
    assert.equal(streamer.uploadQueue.pendingCount, 1);
    streamer.worldId = 'world_gamma';
    for (let f = 0; f < 4 && streamer.uploadQueue.pendingCount > 0; f++) {
      streamer.uploadQueue.flushFrame(100);
    }
    assert.equal(streamer.loadedChunks.has('50,10'), false);
    assert.equal(streamer.uploadQueue.leasedGpuBytes, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(
      streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.WORLD_MISMATCH],
      5
    );

    // 6. Missing seed and missing/wrong LOD rejected.
    streamer.worldId = 'world_alpha';
    const missingSeed = { ...pure5010, worldId: 'world_alpha', seed: undefined };
    const badLod = { ...pure5010, worldId: 'world_alpha', lod: 1 };
    const missingLod = { ...pure5010, worldId: 'world_alpha', lod: undefined };
    streamer._enqueueWorkerResult(missingSeed);
    streamer._enqueueWorkerResult(missingLod);
    assert.equal(
      streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.STALE_EPOCH],
      1
    );
    assert.equal(
      streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.WORKER_RESULT_INVALID],
      1
    );
    let lodRel = 0;
    assert.equal(
      streamer.mountChunkFromWorkerResult(badLod, { release: () => { lodRel += 1; } }),
      null
    );
    assert.equal(lodRel, 1);
    assert.equal(streamer.getSyncFallbackReason('50,10'), STREAMING_FALLBACK_REASONS.UNSUPPORTED_LOD);
    streamer.pendingQueue.length = 0;
    streamer.pendingSet.clear();

    // 7. Expired lease cases (invalid leaseId, wrong world/seed/version on lease, foreign lease, replay).
    const tagged5010 = { ...pure5010, worldId: 'world_alpha' };
    const foreignQueue = new FrameUploadQueue({ initialEpoch: 0, frameBudgetMs: 100 });
    foreignQueue.enqueue(pure5010, 10);
    const foreignPrepared = foreignQueue.flushFrame(100).mountedRecords[0].geometries;
    for (const badPrepared of [
      foreignPrepared,
      { leaseId: 'bad', release() {} },
      { leaseId: -1, release() {} },
      { seed: ALT_SEED, release() {} },
      { worldId: 'world_beta', release() {} },
      { generatorVersion: 2, release() {} },
      { leases: [{ active: false, release() {} }], release() {} },
    ]) {
      assert.equal(streamer.mountChunkFromWorkerResult(tagged5010, badPrepared), null);
    }
    assert.equal(
      streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.EXPIRED_LEASE],
      7
    );
    foreignQueue.dispose();

    // 8. Duplicate reply at enqueue and mount, plus replay of released prepared object.
    streamer._enqueueWorkerResult(tagged5010);
    assert.equal(streamer.uploadQueue.pendingCount, 1);
    streamer._enqueueWorkerResult(tagged5010);
    assert.equal(streamer.uploadQueue.pendingCount, 1);
    for (let f = 0; f < 4 && !streamer.loadedChunks.has('50,10'); f++) {
      streamer.uploadQueue.flushFrame(100);
    }
    const mountedRec = streamer.loadedChunks.get('50,10');
    assert.ok(mountedRec);
    streamer._enqueueWorkerResult(tagged5010);
    let dupRel = 0;
    assert.equal(
      streamer.mountChunkFromWorkerResult(tagged5010, { release: () => { dupRel += 1; } }),
      null
    );
    assert.equal(dupRel, 1);
    assert.equal(streamer.loadedChunks.get('50,10'), mountedRec);
    assert.equal(
      streamer.getStreamingStats().rejectedUploadCounts[STREAMING_FALLBACK_REASONS.DUPLICATE_UPLOAD],
      3
    );
    streamer.unloadChunk('50,10');
    assert.equal(streamer.uploadQueue.leasedGpuBytes, 0);
    assert.equal(scope.getStats().activeHandles, 0);

    // 9. Late epoch-0 reply must not clear active epoch-1 dispatch tracking.
    const nextEpoch = streamer.bumpStreamingEpoch(undefined, 'world_alpha');
    assert.equal(nextEpoch, 1);
    queueSingleChunk(streamer, 50, 10);
    streamer.update(50.5 * 16, 10.5 * 16, 0.016);
    assert.equal(streamer._asyncDispatchedKeys.has('50,10'), true);
    streamer._enqueueWorkerResult(tagged5010);
    assert.equal(streamer._asyncDispatchedKeys.has('50,10'), true);
    assert.equal(endpoint.flushAll(), 1);
    for (let f = 0; f < 4 && !streamer.loadedChunks.has('50,10'); f++) {
      streamer.uploadQueue.flushFrame(100);
    }
    assert.equal(streamer.loadedChunks.has('50,10'), true);
    assert.equal(streamer.loadedChunks.get('50,10').epoch, 1);
    streamer.unloadChunk('50,10');

    // 10. Toggling useWorkers off while a chunk is queued blocks mount and requeues sync.
    queueSingleChunk(streamer, 50, 10);
    streamer.update(50.5 * 16, 10.5 * 16, 0.016);
    assert.equal(endpoint.flushAll(), 1);
    assert.equal(streamer.uploadQueue.pendingCount, 1);
    streamer.useWorkers = false;
    for (let f = 0; f < 4 && streamer.uploadQueue.pendingCount > 0; f++) {
      streamer.uploadQueue.flushFrame(100);
    }
    assert.equal(streamer.loadedChunks.has('50,10'), false);
    assert.equal(streamer.uploadQueue.leasedGpuBytes, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(streamer.getSyncFallbackReason('50,10'), STREAMING_FALLBACK_REASONS.DISABLED);
    streamer.update(50.5 * 16, 10.5 * 16, 0.016);
    assert.equal(streamer.loadedChunks.has('50,10'), true);
  } finally {
    await streamer.dispose();
    await legacyDirect.dispose();
    scope.dispose();
  }
});

test('Turn 22F.5: Tracked worker dispatch matches synchronous payload for proven-empty and disabled-foliage chunks', async () => {
  const graph = MacroWorldGraph.getShared(TEST_SEED);
  const cases = [
    { label: 'proven_empty_water', cx: 50, cz: 10, enableMicroFoliage: true },
    { label: 'disabled_foliage_land', cx: 6, cz: 6, enableMicroFoliage: false },
  ];

  for (const cfg of cases) {
    const scope = new ResourceScope(`turn22-parity-${cfg.label}`);
    let endpoint = null;
    const syncStreamer = new ChunkStreamer3D(new THREE.Group(), graph, {
      renderRadius: 3,
      enableMicroFoliage: cfg.enableMicroFoliage,
      worldId: 'world_parity',
      streaming: { enabled: false },
    });
    const workerStreamer = new ChunkStreamer3D(new THREE.Group(), graph, {
      renderRadius: 3,
      enableMicroFoliage: cfg.enableMicroFoliage,
      worldId: 'world_parity',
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
      const key = formatChunkKey(cfg.cx, cfg.cz);
      const syncRec = syncStreamer.buildChunkNow(cfg.cx, cfg.cz);
      const expectedPure = buildPureChunkPayload({
        epoch: 0,
        seed: TEST_SEED,
        cx: cfg.cx,
        cz: cfg.cz,
        lod: 0,
        generatorVersion: DEFAULT_CHUNK_GENERATOR_VERSION,
      });

      queueSingleChunk(workerStreamer, cfg.cx, cfg.cz);
      workerStreamer.update((cfg.cx + 0.5) * 16, (cfg.cz + 0.5) * 16, 0.016);
      assert.equal(endpoint.pendingBuilds.length, 1, `${cfg.label}: must dispatch to worker`);
      assert.equal(endpoint.pendingBuilds[0].request.generatorVersion, DEFAULT_CHUNK_GENERATOR_VERSION);
      assert.equal(endpoint.flushAll(), 1);
      for (let f = 0; f < 6 && !workerStreamer.loadedChunks.has(key); f++) {
        workerStreamer.update((cfg.cx + 0.5) * 16, (cfg.cz + 0.5) * 16, 0.016);
      }
      const workerRec = workerStreamer.loadedChunks.get(key);
      assert.ok(workerRec, `${cfg.label}: worker chunk must mount`);
      assert.equal(workerRec.checksum, expectedPure.checksum, `${cfg.label}: checksum must match pure payload`);
      if (cfg.enableMicroFoliage) {
        assert.equal(syncStreamer.microFoliage.getStats().totalInstances, 0);
        assert.equal(workerStreamer.microFoliage.getStats().totalInstances, 0);
      }

      assertSurfaceParity(workerRec, syncRec, graph, workerStreamer, syncStreamer, cfg.cx, cfg.cz, cfg.label);
      assertLayerParity(
        workerRec.group.children.find((c) => c.name === 'chunk_solid'),
        syncRec.group.children.find((c) => c.name === 'chunk_solid'),
        `${cfg.label}.solid`
      );
      assertLayerParity(
        workerRec.group.children.find((c) => c.name === 'chunk_subsea_solid'),
        syncRec.group.children.find((c) => c.name === 'chunk_subsea_solid'),
        `${cfg.label}.subsea`
      );

      syncStreamer.unloadChunk(key);
      workerStreamer.unloadChunk(key);
      assert.equal(workerStreamer.uploadQueue.leasedGpuBytes, 0);
      assert.equal(scope.getStats().activeHandles, 0);
    } finally {
      await syncStreamer.dispose();
      await workerStreamer.dispose();
      scope.dispose();
    }
  }
});
