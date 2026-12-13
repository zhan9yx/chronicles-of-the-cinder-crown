/**
 * @file tests/wp/WP-01-06/chunk-workers.test.js
 * Comprehensive automated test suite for WP-01-06:
 * - Deterministic pure-numeric Chunk generation & Worker Transferable protocol
 * - Wave 3 WP-03-01 support-surface truth (topVyGrid & renderedSurfaceY = (topVy + 1) * voxelSize)
 * - Isomorphic multi-threaded node:worker_threads pool & epoch stale-chunk isolation
 * - Spawn-first + distance/camera/velocity priority scheduling
 * - Budgeted FrameUploadQueue (<= 1.5ms budget truncation, <= 3.0ms wall-clock frame target)
 * - MacroWorldGraph.isBlockedByWall 8m 2D spatial hash 1,000+ point parity & dynamic invalidation
 * - Source text & geometry hygiene across all WP-01-06 modules
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { MacroWorldGraph, SeededRNG } from '../../../src/world/MacroWorldGraph.js';
import {
  ChunkStreamer3D,
  TERRAIN_VOXEL_SIZE,
  buildPureChunkPayload,
} from '../../../src/world/MicroVoxelDioramaBuilder.js';
import {
  CHUNK_BASE_VOXEL_SIZE_M,
  CHUNK_COLUMN_COUNT,
  ChunkWorkerPool,
  FrameUploadQueue,
  assertStructuredCloneSafe,
  collectChunkTransferables,
  computeChunkPriority,
  computeWorkerPoolSize,
  createChunkRequest,
  inspectStructuredCloneSafety,
  validateChunkRequest,
  validateChunkResult,
} from '../../../src/workers/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function assertTypedArraysByteEqual(a, b, label) {
  assert.equal(a.constructor, b.constructor, `${label}: constructor mismatch`);
  assert.equal(a.byteLength, b.byteLength, `${label}: byteLength mismatch`);
  const ua = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
  const ub = new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
  assert.equal(Buffer.compare(ua, ub), 0, `${label}: raw byte content diverged`);
}

test('WP-01-06.1: Worker concurrency formula & ChunkBuildProtocol structured-clone guards', () => {
  assert.equal(computeWorkerPoolSize(1), 1);
  assert.equal(computeWorkerPoolSize(2), 1);
  assert.equal(computeWorkerPoolSize(3), 1);
  assert.equal(computeWorkerPoolSize(4), 2);
  assert.equal(computeWorkerPoolSize(5), 3);
  assert.equal(computeWorkerPoolSize(6), 4);
  assert.equal(computeWorkerPoolSize(16), 4);

  const req = createChunkRequest({
    epoch: 3,
    seed: 'CINDER-7042-GORGE',
    cx: -2,
    cz: 4,
    lod: 1,
    priority: 420.5,
    generatorVersion: 1,
  });
  assert.deepEqual(validateChunkRequest(req), { ok: true, errors: [] });

  // Reject Three.js Scene, Mesh, Material, BufferGeometry, and DOM-like nodes across Worker boundary
  const forbiddenPayloads = [
    { label: 'THREE.Scene', obj: { scene: new THREE.Scene() } },
    { label: 'THREE.Mesh', obj: { mesh: new THREE.Mesh() } },
    { label: 'THREE.Material', obj: { mat: new THREE.MeshBasicMaterial() } },
    { label: 'THREE.BufferGeometry', obj: { geom: new THREE.BufferGeometry() } },
    { label: 'DOMNode', obj: { dom: { nodeType: 1, tagName: 'DIV' } } },
  ];
  for (const item of forbiddenPayloads) {
    const check = inspectStructuredCloneSafety(item.obj);
    assert.equal(check.ok, false, `Expected ${item.label} to be rejected`);
    assert.throws(
      () => assertStructuredCloneSafe(item.obj),
      /FORBIDDEN_RUNTIME_OBJECT/,
      `Expected assertStructuredCloneSafe to throw for ${item.label}`
    );
  }
});

test('WP-01-06.2: Spawn/underfoot highest priority & distance + camera heading + velocity ranking', () => {
  const observer = {
    x: 20.0, // cx = 1
    z: -10.0, // cz = -1
    forwardX: 0.0,
    forwardZ: 1.0, // Looking +Z (South)
    vx: 0.0,
    vz: 8.0, // Moving +Z at 8 m/s
  };

  const pUnderfoot = computeChunkPriority(1, -1, observer);
  const pAdjacentAhead = computeChunkPriority(1, 0, observer);
  const pAdjacentBehind = computeChunkPriority(1, -2, observer);
  const pFarAhead = computeChunkPriority(1, 3, observer); // 4 chunks (+64m) ahead
  const pFarBehind = computeChunkPriority(1, -5, observer); // 4 chunks (-64m) behind
  const pVeryFar = computeChunkPriority(1, 10, observer);

  assert.equal(pUnderfoot, 1000000, 'Player underfoot chunk must have maximum priority');
  assert.ok(pUnderfoot > pAdjacentAhead, 'Underfoot chunk must outrank immediate ring');
  assert.ok(pAdjacentAhead > pAdjacentBehind, 'Forward immediate ring chunk must outrank rear ring chunk');
  assert.ok(pAdjacentBehind > pFarAhead, 'Immediate 3x3 spawn ring must outrank distant chunks');
  assert.ok(pFarAhead > pFarBehind, 'Equidistant chunk aligned with camera & velocity must outrank rear chunk');
  assert.ok(pFarBehind > pVeryFar, 'Closer chunks must outrank very distant chunks');
});

test('WP-01-06.3: Multi-threaded node:worker_threads 100% byte-for-byte determinism & support-surface truth', async () => {
  const seed = 'CINDER-7042-GORGE';
  const pool = new ChunkWorkerPool({
    workerCount: 2,
    backend: 'node_threads',
    seed,
    initialEpoch: 0,
  });

  try {
    await pool.init();
    assert.equal(pool.activeBackend, 'node_threads', 'Must run on real node:worker_threads in Node test');

    const testTargets = [
      { cx: 0, cz: 0, lod: 0 },
      { cx: 1, cz: -1, lod: 0 },
      { cx: -2, cz: 2, lod: 1 },
      { cx: 3, cz: -3, lod: 2 },
    ];

    // Run concurrently across real OS Worker threads
    const workerOutcomes = await Promise.all(
      testTargets.map((t) => pool.submitChunk({ cx: t.cx, cz: t.cz, lod: t.lod }))
    );

    for (let i = 0; i < testTargets.length; i++) {
      const target = testTargets[i];
      const outcome = workerOutcomes[i];
      assert.equal(outcome.status, 'completed');
      const wRes = outcome.result;
      assert.ok(wRes, 'Worker ChunkResult must be present');

      const val = validateChunkResult(wRes);
      assert.equal(val.ok, true, `ChunkResult validation errors: ${JSON.stringify(val.errors)}`);

      // Verify Wave 3 WP-03-01 support-surface truth formula across all 4,096 columns
      assert.equal(wRes.topVyGrid.length, CHUNK_COLUMN_COUNT);
      assert.equal(wRes.renderedSurfaceY.length, CHUNK_COLUMN_COUNT);
      assert.equal(wRes.surfaceHeight.length, CHUNK_COLUMN_COUNT);
      for (let c = 0; c < CHUNK_COLUMN_COUNT; c++) {
        const expectedY = (wRes.topVyGrid[c] + 1) * CHUNK_BASE_VOXEL_SIZE_M;
        assert.equal(wRes.renderedSurfaceY[c], expectedY);
      }

      // Verify Transferables cover all standalone TypedArray buffers
      const transferables = collectChunkTransferables(wRes);
      assert.ok(transferables.length >= 9, 'Must collect all unique TypedArray ArrayBuffers');

      // Compare against main-thread pure deterministic builder
      const mainRes = buildPureChunkPayload({
        epoch: 0,
        seed,
        cx: target.cx,
        cz: target.cz,
        lod: target.lod,
      });

      assert.equal(
        wRes.checksum,
        mainRes.checksum,
        `Checksum mismatch on (${target.cx},${target.cz}) lod=${target.lod}`
      );
      assertTypedArraysByteEqual(wRes.positions, mainRes.positions, 'positions');
      assertTypedArraysByteEqual(wRes.normals, mainRes.normals, 'normals');
      assertTypedArraysByteEqual(wRes.colors, mainRes.colors, 'colors');
      assertTypedArraysByteEqual(wRes.indices, mainRes.indices, 'indices');
      assertTypedArraysByteEqual(wRes.surfaceHeight, mainRes.surfaceHeight, 'surfaceHeight');
      assertTypedArraysByteEqual(wRes.topVyGrid, mainRes.topVyGrid, 'topVyGrid');
      assertTypedArraysByteEqual(wRes.renderedSurfaceY, mainRes.renderedSurfaceY, 'renderedSurfaceY');
      assertTypedArraysByteEqual(wRes.occupancy, mainRes.occupancy, 'occupancy');
      assertTypedArraysByteEqual(wRes.instanceTransforms, mainRes.instanceTransforms, 'instanceTransforms');
    }

    // Also verify microtask fallback produces identical checksum
    const microPool = new ChunkWorkerPool({
      workerCount: 1,
      backend: 'microtask',
      seed,
    });
    await microPool.init();
    assert.equal(microPool.activeBackend, 'microtask');
    const microOut = await microPool.submitChunk({ cx: 0, cz: 0, lod: 0 });
    assert.equal(microOut.status, 'completed');
    assert.equal(microOut.result.checksum, workerOutcomes[0].result.checksum);
    await microPool.dispose();
  } finally {
    await pool.dispose();
  }
});

test('WP-01-06.4: Epoch isolation drops 100% of in-flight and queued stale chunks on seed switch', async () => {
  const deliveredToReady = [];
  const staleDrops = [];

  const pool = new ChunkWorkerPool({
    workerCount: 2,
    backend: 'node_threads',
    seed: 'CINDER-7042-GORGE',
    initialEpoch: 0,
    onChunkReady: (result) => {
      deliveredToReady.push({ epoch: result.epoch, seed: result.seed, key: result.key });
    },
    onStaleDrop: (info) => {
      staleDrops.push(info);
    },
  });

  try {
    await pool.init();

    // Dispatch 6 chunks in epoch 0 (2 immediately in-flight on worker threads, 4 queued)
    const epoch0Coords = [
      [0, 0],
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
      [2, 2],
    ];
    const epoch0Promises = epoch0Coords.map(([cx, cz]) =>
      pool.submitChunk({ epoch: 0, cx, cz, lod: 0 })
    );

    // Immediately bump epoch & switch world seed while worker threads are actively computing epoch 0!
    const newEpoch = pool.bumpEpoch('CINDER-EPOCH1-NEW-WORLD');
    assert.equal(newEpoch, 1);

    // Also test explicit per-chunk cancellation in epoch 1
    const cancelPromise = pool.submitChunk({ epoch: 1, cx: 4, cz: 4, lod: 2 });
    pool.cancelChunk('4,4');

    // Submit valid epoch 1 spawn chunks
    const validEpoch1Promises = [
      pool.submitChunk({ epoch: 1, cx: 0, cz: 0, lod: 1 }),
      pool.submitChunk({ epoch: 1, cx: 1, cz: 1, lod: 1 }),
    ];

    const epoch0Outcomes = await Promise.all(epoch0Promises);
    for (const out of epoch0Outcomes) {
      assert.equal(out.status, 'cancelled', 'Every epoch 0 chunk must resolve as cancelled');
      assert.equal(out.reason, 'stale_epoch');
      assert.equal(out.result, null);
    }

    const cancelledOut = await cancelPromise;
    assert.equal(cancelledOut.status, 'cancelled');
    assert.equal(cancelledOut.reason, 'cancelled_chunk');

    const validOutcomes = await Promise.all(validEpoch1Promises);
    for (const out of validOutcomes) {
      assert.equal(out.status, 'completed');
      assert.equal(out.result.epoch, 1);
      assert.equal(out.result.seed, 'CINDER-EPOCH1-NEW-WORLD');
    }

    // Zero epoch 0 results may EVER reach onChunkReady!
    assert.equal(
      deliveredToReady.filter((item) => item.epoch !== 1).length,
      0,
      'Zero stale epoch chunks allowed in onChunkReady'
    );
    assert.equal(deliveredToReady.length, 2);
    assert.ok(staleDrops.length >= 2, 'In-flight stale worker completions must be recorded as dropped');
  } finally {
    await pool.dispose();
  }
});

test('WP-01-06.5: FrameUploadQueue <= 1.5ms budget truncation, <= 3.0ms wall-clock mount, & ChunkStreamer3D compatibility', async () => {
  const seed = 'CINDER-7042-GORGE';
  const mg = MacroWorldGraph.getShared(seed);

  const c0 = buildPureChunkPayload({ epoch: 0, seed, cx: 0, cz: 0, lod: 0 });
  const c1 = buildPureChunkPayload({ epoch: 0, seed, cx: 1, cz: 0, lod: 0 });
  const c2 = buildPureChunkPayload({ epoch: 0, seed, cx: 0, cz: 1, lod: 0 });
  const c3 = buildPureChunkPayload({ epoch: 0, seed, cx: -1, cz: 0, lod: 0 });

  // 1. Deterministic synthetic clock test: prove strict budget truncation at 1.5ms
  let fakeNowMs = 100.0;
  const steppedQueue = new FrameUploadQueue({
    frameBudgetMs: 1.5,
    nowFn: () => {
      const cur = fakeNowMs;
      fakeNowMs += 0.85; // Start=100.0, after stage0=100.85 (+0.85 < 1.5 -> mounts 1st), loop2=101.70 (+1.70 >= 1.5 -> truncates!)
      return cur;
    },
  });

  steppedQueue.enqueue(c3, 100);
  steppedQueue.enqueue(c0, 1000000); // Highest priority enqueued out-of-order
  steppedQueue.enqueue(c1, 5000);
  steppedQueue.enqueue(c2, 4000);

  const step1 = steppedQueue.flushFrame(1.5);
  assert.equal(step1.uploadedCount, 1, 'Synthetic 1.5ms budget must truncate after 1st chunk');
  assert.equal(step1.mountedRecords[0].key, '0,0', 'Highest priority spawn chunk must upload first');
  assert.equal(step1.truncatedByBudget, true);
  assert.ok(steppedQueue.pendingCount >= 2);

  // Epoch bump on FrameUploadQueue must purge and dispose all remaining stale items
  const purged = steppedQueue.setEpoch(1);
  assert.equal(purged, 3);
  assert.equal(steppedQueue.pendingCount, 0);
  steppedQueue.dispose();

  // 2. Real wall-clock main-thread BufferGeometry upload & ChunkStreamer3D mounting <= 3.0ms
  const scene = new THREE.Group();
  const streamer = new ChunkStreamer3D(scene, mg, { renderRadius: 3, useWorkers: false });

  try {
    const realQueue = new FrameUploadQueue({
      frameBudgetMs: 1.5,
      hardFrameCapMs: 3.0,
      onMount: (res, geoms) => streamer.mountChunkFromWorkerResult(res, geoms),
    });

    realQueue.enqueue(c0, 1000000);
    realQueue.enqueue(c1, 90000);
    realQueue.enqueue(c2, 85000);

    let safetyFrames = 0;
    while (realQueue.pendingCount > 0 && safetyFrames < 10) {
      const report = realQueue.flushFrame(1.5);
      assert.ok(
        report.elapsedMs <= 3.0,
        `Single-frame main-thread upload must stay <= 3.0ms, measured ${report.elapsedMs.toFixed(3)}ms`
      );
      safetyFrames += 1;
    }

    assert.equal(realQueue.pendingCount, 0);
    assert.equal(streamer.getLoadedChunkCount(), 3);

    const mounted00 = streamer.loadedChunks.get('0,0');
    assert.ok(mounted00);
    assert.ok(mounted00.supportData.topVyGrid instanceof Int16Array);
    assert.ok(mounted00.supportData.renderedSurfaceY instanceof Float32Array);

    // 3. Verify legacy synchronous buildChunkNow compatibility path & matching supportData
    const syncRec = streamer.buildChunkNow(-1, -1);
    assert.ok(syncRec);
    assert.equal(syncRec.key, '-1,-1');
    assert.equal(syncRec.supportData.voxelSize, TERRAIN_VOXEL_SIZE);
    assert.equal(syncRec.supportData.renderedSurfaceY.length, CHUNK_COLUMN_COUNT);

    realQueue.dispose();
  } finally {
    await streamer.dispose();
  }
});

test('WP-01-06.6: MacroWorldGraph.isBlockedByWall 8m spatial hash 1,000+ random & boundary point parity', () => {
  const mg = MacroWorldGraph.getShared('CINDER-7042-GORGE');
  const stats0 = mg.getCollisionSpatialHashStats();
  assert.equal(stats0.cellSizeM, 8.0);
  assert.ok(stats0.boxCount >= 8);
  assert.ok(stats0.bucketCount > 0);

  const rng = new SeededRNG('WP-01-06-WALL-HASH-TEST');
  const town = mg.getAnchorById('anchor_high_town');

  // Test 1,000 random points across starter Mill Gorge, Ravencrown Chapel, and continent wilds + targeted box edges
  const testPoints = [];
  for (let i = 0; i < 1000; i++) {
    let wx;
    let wz;
    if (i < 450) {
      // Dense sampling over starter Mill Gorge collision boxes [-30..35] x [-20..20]
      wx = rng.range(-30.0, 35.0);
      wz = rng.range(-20.0, 20.0);
    } else if (i < 750 && town) {
      // Dense sampling over High Town chapel shell
      wx = town.x + rng.range(-5.0, 30.0);
      wz = town.z + rng.range(-30.0, 10.0);
    } else {
      wx = rng.range(-800.0, 800.0);
      wz = rng.range(-800.0, 800.0);
    }
    const yMode = i % 4;
    const y = yMode === 0 ? null : yMode === 1 ? 7.2 : yMode === 2 ? 13.5 : 4.0;
    testPoints.push({ wx, wz, y });
  }

  // Add exact 8m cell boundary & AABB corner edge cases
  for (const b of mg.collisionBoxes) {
    testPoints.push({ wx: b.minX, wz: b.minZ, y: b.minY });
    testPoints.push({ wx: b.maxX, wz: b.maxZ, y: b.maxY });
    testPoints.push({ wx: b.minX - 0.0001, wz: b.minZ, y: null });
    testPoints.push({ wx: (b.minX + b.maxX) * 0.5, wz: (b.minZ + b.maxZ) * 0.5, y: b.minY - 0.35 });
    testPoints.push({ wx: (b.minX + b.maxX) * 0.5, wz: (b.minZ + b.maxZ) * 0.5, y: b.minY - 0.25 });
  }

  let blockedHits = 0;
  for (let i = 0; i < testPoints.length; i++) {
    const pt = testPoints[i];
    const expected = mg.isBlockedByWallLinearScan(pt.wx, pt.wz, pt.y);
    const actual = mg.isBlockedByWall(pt.wx, pt.wz, pt.y);
    assert.equal(
      actual,
      expected,
      `Mismatch at point #${i} (${pt.wx}, ${pt.wz}, y=${pt.y}): spatialHash=${actual} vs linear=${expected}`
    );
    if (actual) blockedHits += 1;
  }
  assert.ok(blockedHits > 20, 'Test corpus must exercise both blocked=true and blocked=false cases');

  // Verify dynamic mutation to collisionBoxes triggers lazy rebuild automatically
  const dynamicBox = { minX: 511.2, maxX: 519.6, minZ: -305.4, maxZ: -297.1, minY: 10.0, maxY: 18.0 };
  assert.equal(mg.isBlockedByWall(515.0, -300.0, 12.0), false);
  const prevBuildCount = mg.getCollisionSpatialHashStats().buildCount;

  mg.collisionBoxes.push(dynamicBox);
  try {
    assert.equal(mg.isBlockedByWall(515.0, -300.0, 12.0), true);
    assert.equal(mg.isBlockedByWall(515.0, -300.0, 20.0), false);
    assert.equal(
      mg.isBlockedByWall(515.0, -300.0, 12.0),
      mg.isBlockedByWallLinearScan(515.0, -300.0, 12.0)
    );
    assert.equal(mg.getCollisionSpatialHashStats().buildCount, prevBuildCount + 1);
  } finally {
    mg.collisionBoxes.pop();
  }
  assert.equal(mg.isBlockedByWall(515.0, -300.0, 12.0), false);
});

test('WP-01-06.7: Source hygiene gate (0 Emoji, 0 spaced middle-dot, 0 smooth geometry primitives)', () => {
  const ownedFiles = [
    'src/world/MicroVoxelDioramaBuilder.js',
    'src/world/MacroWorldGraph.js',
    'src/workers/ChunkBuildProtocol.js',
    'src/workers/VoxelChunkWorker.js',
    'src/workers/ChunkWorkerPool.js',
    'src/workers/FrameUploadQueue.js',
    'src/workers/index.js',
    'tests/wp/WP-01-06/chunk-workers.test.js',
    'docs/engineering/handoffs/WP-01-06.md',
  ];

  for (const rel of ownedFiles) {
    const abs = path.join(REPO_ROOT, rel);
    assert.ok(fs.existsSync(abs), `Expected file to exist: ${rel}`);
    const content = fs.readFileSync(abs, 'utf8');

    const hygiene = validateTextHygiene(content, rel);
    assert.equal(hygiene.ok, true, `Text hygiene violation in ${rel}: ${JSON.stringify(hygiene.errors)}`);

    const smooth = validateNoSmoothPrimitives(content, rel);
    assert.equal(smooth.ok, true, `Smooth primitive violation in ${rel}: ${JSON.stringify(smooth.errors)}`);
  }
});

test('WP-01-06.8: ChunkStreamer3D end-to-end async Worker streaming & setWorldSeed epoch reset', async () => {
  const mg = MacroWorldGraph.getShared('CINDER-7042-GORGE');
  const scene = new THREE.Group();
  const streamer = new ChunkStreamer3D(scene, mg, {
    renderRadius: 3,
    useWorkers: true,
    workerCount: 1,
    workerBackend: 'microtask',
    frameUploadBudgetMs: 1.5,
  });

  try {
    streamer.updateAsync({ x: 4.0, z: 4.0, forwardX: 0, forwardZ: 1, vx: 0, vz: 3.0 }, 0.016);

    // Wait briefly for microtask worker + flush frames to mount initial chunks
    for (let frame = 0; frame < 80 && streamer.getLoadedChunkCount() < 3; frame++) {
      await new Promise((r) => setTimeout(r, 10));
      const rep = streamer.updateAsync({ x: 4.0, z: 4.0, forwardX: 0, forwardZ: 1 }, 0.016);
      if (rep) {
        assert.ok(rep.elapsedMs <= 3.0);
      }
    }

    assert.ok(streamer.loadedChunks.has('0,0'), 'Player underfoot spawn chunk (0,0) must stream in first');
    assert.equal(streamer.loadedChunks.get('0,0').epoch, 0);

    // Switch world seed via setWorldSeed -> bumps epoch to 1 and clears all epoch 0 chunks
    const nextEpoch = streamer.setWorldSeed(mg);
    assert.equal(nextEpoch, 1);
    assert.equal(streamer.getLoadedChunkCount(), 0, 'All previous epoch chunks must be unloaded on seed switch');
  } finally {
    await streamer.dispose();
  }
});
