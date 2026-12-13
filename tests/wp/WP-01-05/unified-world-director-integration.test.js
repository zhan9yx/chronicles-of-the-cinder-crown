/**
 * @file tests/wp/WP-01-05/unified-world-director-integration.test.js
 * WP-01-05 Integration Tests for UnifiedOpenWorldDirector:
 * - 100% export & method signature compatibility (keepNames: true)
 * - Single-authority entourage/mount/pet tick deduplication via tickSubsystemsWithFrameId
 * - SpatialHeightCache ground/multi-floor parity & hit rate on real continent seed
 * - Zero residual scene nodes after UnifiedOpenWorldDirector.dispose() (P0-10 audit fix)
 * - Steady-state world update CPU drastic speedup verification
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { MacroWorldGraph } from '../../../src/world/MacroWorldGraph.js';
import * as WorldDirectorModule from '../../../src/world/UnifiedOpenWorldDirector.js';
import { UnifiedOpenWorldDirector } from '../../../src/world/UnifiedOpenWorldDirector.js';
import { computePercentileSorted } from '../../../src/diagnostics/FrameProbe.js';

const SHARED_SEED = 'CINDER-7042-GORGE';
const SHARED_MACRO_GRAPH = new MacroWorldGraph(SHARED_SEED);

test('WP-01-05: UnifiedOpenWorldDirector preserves 100% exported symbols and prototype method names', () => {
  const requiredExports = [
    'UnifiedOpenWorldDirector',
    'default',
    'V18_SHOWCASE_PRESET_IDS',
    'V19_SHOWCASE_PRESETS_16',
    'V19_SHOWCASE_PRESET_IDS',
    'V19_WORLD_DOMAINS',
    'V19DiegeticSpatialHashGrid',
    'SmallCrittersWorldDirector3D',
    'resolveCanonicalV19ShowcasePreset',
    'normalizeV19WorldDomain',
    'findNearestRoofShelterVolume',
    'EXPANDED_WORLD_CAMERA_BOUNDS',
    'PetCompanionDirector3D',
    'MiningAndGeologyDirector3D',
    'TabletopDiningPlatingDirector3D',
    'MaritimeSeafaringDirector3D',
    'LeasablePremisesAndShopkeepingManager3D',
    'getV18ShowcaseLandmarksCatalog',
    'getV17ShowcaseLandmarksCatalog',
    'getV16ShowcaseLandmarksCatalog',
    'getV15ShowcaseLandmarksCatalog',
  ];

  for (const sym of requiredExports) {
    assert.ok(sym in WorldDirectorModule, `Missing required export "${sym}"`);
  }
  assert.equal(UnifiedOpenWorldDirector.name, 'UnifiedOpenWorldDirector');

  const requiredMethods = [
    'update',
    'tickSubsystemsWithFrameId',
    'dispose',
    'getWalkableY',
    'sampleHeight',
    'isWalkable',
    'primeAround',
    'primeLocationImmediate',
    'ensureChunksAround',
    'flushImmediateAround',
    'bindMountController',
    'getStreamingStats',
    'getSchedulerMetrics',
    'getSpatialHeightCacheMetrics',
    'invalidateSpatialHeightCache',
    'buildActor3D',
    'animateActor3D',
    'applyV19ShowcasePreset',
    'resolveNearestV19DiegeticInteraction',
  ];

  for (const fn of requiredMethods) {
    assert.equal(
      typeof UnifiedOpenWorldDirector.prototype[fn],
      'function',
      `Missing prototype method "${fn}"`
    );
  }
});

test('WP-01-05: UnifiedOpenWorldDirector converges mount/entourage/pet ticks to <=1 per frameId and disposes with 0 residual scene nodes', () => {
  const scene = new THREE.Scene();

  // Caller-owned pre-existing node that MUST remain intact after director.dispose()
  const callerAnchor = new THREE.Group();
  callerAnchor.name = 'caller_pre_existing_root';
  scene.add(callerAnchor);

  const director = new UnifiedOpenWorldDirector({
    scene,
    seed: SHARED_SEED,
    macroGraph: SHARED_MACRO_GRAPH,
    fastBoot: true,
    renderRadius: 3,
    strictScheduler: true,
  });

  // Instrument petCompanionManager and a bound MountController to verify <= 1 update per frameId
  let petUpdateCalls = 0;
  const origPetUpdate = director.petCompanionManager.update.bind(director.petCompanionManager);
  director.petCompanionManager.update = (...args) => {
    petUpdateCalls += 1;
    return origPetUpdate(...args);
  };

  let mountUpdateCalls = 0;
  let entourageTelemetryCalls = 0;
  let stepEntourageCalls = 0;
  const mockMountController = {
    isMounted: false,
    position: { x: 0, y: 5, z: 5 },
    yaw: 0,
    currentSpeed: 0,
    packCompanionEnabled: true,
    packCompanionPosition: { x: -1.2, y: 5, z: 3.6 },
    rootGroup: new THREE.Group(),
    bindPetCompanionDirector(pd) {
      this.boundPetCompanionDirector = pd;
    },
    update() {
      mountUpdateCalls += 1;
    },
    getEntourageSpatialTelemetry() {
      entourageTelemetryCalls += 1;
      return { entities: [] };
    },
    stepEntourageSimulation() {
      stepEntourageCalls += 1;
      return { entities: [] };
    },
  };

  director.bindMountController(mockMountController);

  // Execute Frame 501 once -> mount, pet, and entourage each step strictly ONCE
  director.tickSubsystemsWithFrameId(501, 1 / 60, { x: 0, y: 5.5, z: 5 }, 1 / 60);
  assert.equal(mountUpdateCalls, 1, 'Bound mountController.update must run exactly once in frame 501');
  assert.equal(petUpdateCalls, 1, 'petCompanionManager.update must run exactly once in frame 501');
  assert.equal(entourageTelemetryCalls, 1, 'Entourage telemetry must compute once without double-ticking pets');
  assert.equal(stepEntourageCalls, 0, 'stepEntourageSimulation double-tick path must not be invoked');

  // Re-invoking with the exact same frameId=501 throws Duplicate tick in strict mode
  assert.throws(
    () => director.tickSubsystemsWithFrameId(501, 1 / 60, { x: 0, y: 5.5, z: 5 }, 1 / 60),
    /Duplicate tick:/
  );

  // Switch scheduler to production mode (strictMode: false) and confirm duplicate frameId is safely skipped
  director.scheduler.strictMode = false;
  director.tickSubsystemsWithFrameId(501, 1 / 60, { x: 0, y: 5.5, z: 5 }, 1 / 60);
  assert.equal(mountUpdateCalls, 1, 'Production duplicate frame skip must not re-run mounts');
  assert.equal(petUpdateCalls, 1, 'Production duplicate frame skip must not re-run pets');
  assert.ok(director.getSchedulerMetrics().duplicateSkippedCount > 0);
  director.scheduler.strictMode = true;

  // Materialize V19 dining dishes, mineral veins, and runwarmup+steady updates to Measure Height Cache & CPU
  director.ensureV19TabletopMealsMaterialized();
  director.ensureV19MineralVeinsMaterialized({ forceAll: true });

  // Verify all 3 historical P0-10 leak roots are genuinely mounted in scene BEFORE dispose()
  assert.ok(
    scene.getObjectByName('pet_companions_director_root'),
    'pet_companions_director_root must be mounted prior to dispose()'
  );
  assert.ok(
    scene.getObjectByName('mining_and_geology_root'),
    'mining_and_geology_root must be mounted prior to dispose()'
  );
  assert.ok(
    scene.getObjectByName('TabletopDiningPlatingDirector3DRoot'),
    'TabletopDiningPlatingDirector3DRoot must be mounted prior to dispose()'
  );

  // Run 35 world ticks to exercise full 600-NPC warmup + steady-state ticks 21..35
  const tickDurationsMs = [];
  for (let i = 1; i <= 35; i++) {
    const t0 = performance.now();
    director.update(0, 5, 1 / 60, (i + 1) / 60);
    tickDurationsMs.push(performance.now() - t0);
  }

  // Verify SpatialHeightCache parity against uncached ground-truth evaluator across terrain & structures
  const sampleProbes = [
    [0, 5, null],
    [-4.25, 10.5, null],
    [42.0, 36.0, null],
    [168.0, -96.0, null],
    [168.0, -96.0, 7.0],
    [-380.0, 364.0, null],
    [-380.0, 364.0, 18.25],
  ];
  for (const [wx, wz, refY] of sampleProbes) {
    const cachedY = director.getWalkableY(wx, wz, refY);
    const uncachedY = director._computeUncachedWalkableY(wx, wz, refY);
    assert.ok(
      Math.abs(cachedY - uncachedY) < 1e-4,
      `Height mismatch at (${wx}, ${wz}, ${refY}): cached=${cachedY} vs uncached=${uncachedY}`
    );
  }

  // Verify steady-state height query cache hit rate (>90% on repeated neighborhood queries)
  director.spatialHeightCache.resetMetrics();
  const tQuery0 = performance.now();
  for (let k = 0; k < 2000; k++) {
    const p = sampleProbes[k % sampleProbes.length];
    director.getWalkableY(p[0], p[1], p[2]);
  }
  const queryBatchMs = performance.now() - tQuery0;
  const cacheMetrics = director.getSpatialHeightCacheMetrics();
  assert.ok(
    cacheMetrics.heightHitRate > 0.95,
    `Expected >95% height cache hit rate, got ${cacheMetrics.heightHitRate}`
  );
  assert.ok(
    queryBatchMs < 15.0,
    `Expected 2,000 cached getWalkableY queries in sub-15ms (actual ${queryBatchMs.toFixed(3)}ms)`
  );

  // Measure uncached 10,000-query baseline cost vs steady-state scheduled world tick P50
  const tUncached0 = performance.now();
  for (let k = 0; k < 1000; k++) {
    const p = sampleProbes[k % sampleProbes.length];
    director._computeUncachedWalkableY(p[0], p[1], p[2]);
  }
  const estimatedUncached10kMs = (performance.now() - tUncached0) * 10;

  const steadySlice = Float64Array.from(tickDurationsMs.slice(20)).sort();
  const steadyP50Ms = computePercentileSorted(steadySlice, 0.50);
  assert.ok(
    steadyP50Ms < estimatedUncached10kMs * 0.25 && steadyP50Ms < 15.0,
    `Expected steady world tick P50 (${steadyP50Ms.toFixed(2)}ms) << uncached 10k walkable baseline (${estimatedUncached10kMs.toFixed(2)}ms)`
  );

  // P0-10 Audit Redline: Dispose UnifiedOpenWorldDirector and verify ZERO residual Director nodes!
  director.dispose();

  assert.equal(
    scene.getObjectByName('pet_companions_director_root'),
    undefined,
    'pet_companions_director_root must be completely removed after dispose()'
  );
  assert.equal(
    scene.getObjectByName('mining_and_geology_root'),
    undefined,
    'mining_and_geology_root must be completely removed after dispose()'
  );
  assert.equal(
    scene.getObjectByName('TabletopDiningPlatingDirector3DRoot'),
    undefined,
    'TabletopDiningPlatingDirector3DRoot must be completely removed after dispose()'
  );

  const residualDirectorChildren = scene.children.filter((child) => child !== callerAnchor);
  assert.equal(
    residualDirectorChildren.length,
    0,
    `Expected 0 residual Director scene children after dispose(), found: ${residualDirectorChildren
      .map((c) => c.name || c.type)
      .join(', ')}`
  );
  assert.equal(scene.children.includes(callerAnchor), true, 'Caller-owned scene node must remain intact');
});
