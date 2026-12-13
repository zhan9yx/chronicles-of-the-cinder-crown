/**
 * @file tests/wp/WP-01-05/world-tick-scheduler-and-height-cache.test.js
 * WP-01-05 Unit Tests for WorldTickScheduler, DeferredTaskQueue, and SpatialHeightCache.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  WorldTickScheduler,
  DeferredTaskQueue,
  SpatialHeightCache,
  SPATIAL_DOMAIN_IDS,
  SPATIAL_CELLS_PER_CHUNK,
  NO_FLOOR_HINT,
  tickOnce,
} from '../../../src/simulation/index.js';
import {
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

test('WP-01-05: tickOnce & WorldTickScheduler block duplicate ticks in same frameId (strict throw vs prod skip)', () => {
  // 1. Standalone tickOnce in strictMode: true
  let standaloneRuns = 0;
  const mountSys = {
    id: 'mounts',
    lastFrameId: null,
    update() {
      standaloneRuns += 1;
    },
  };
  tickOnce(mountSys, 101, 1 / 60, null, { strictMode: true });
  assert.equal(standaloneRuns, 1);
  assert.throws(
    () => tickOnce(mountSys, 101, 1 / 60, null, { strictMode: true }),
    /Duplicate tick: mounts/
  );

  // Standalone tickOnce in strictMode: false (production)
  const prodRes = tickOnce(mountSys, 101, 1 / 60, null, { strictMode: false });
  assert.equal(prodRes.executed, false);
  assert.equal(prodRes.skippedDuplicate, true);
  assert.equal(mountSys.duplicateSkippedCount, 1);
  assert.equal(standaloneRuns, 1);

  // 2. WorldTickScheduler in strictMode: true across canonical systems & entities
  const strictScheduler = new WorldTickScheduler({ strictMode: true, frameBudgetMs: 3.0 });
  const counts = {
    mounts: 0,
    entourage: 0,
    pets: 0,
    critters: 0,
    npc: 0,
    fauna: 0,
  };

  for (const id of Object.keys(counts)) {
    strictScheduler.register({
      id,
      critical: id === 'mounts' || id === 'entourage' || id === 'pets',
      interval: 0,
      budgetMs: 0.5,
      update: () => {
        counts[id] += 1;
      },
    });
  }

  strictScheduler.beginFrame(1, 1 / 60);
  strictScheduler.tickSystem('mounts', 1, 1 / 60);
  assert.equal(counts.mounts, 1);

  assert.throws(
    () => strictScheduler.tickSystem('mounts', 1, 1 / 60),
    /Duplicate tick: mounts/
  );

  // Entity-level tickEntityOnce guard
  let houndSteps = 0;
  strictScheduler.tickEntityOnce('pet:pastoral_hound', 1, 1 / 60, () => {
    houndSteps += 1;
  });
  assert.equal(houndSteps, 1);
  assert.throws(
    () =>
      strictScheduler.tickEntityOnce('pet:pastoral_hound', 1, 1 / 60, () => {
        houndSteps += 1;
      }),
    /Duplicate tick: pet:pastoral_hound/
  );

  // Next frameId executes cleanly once per system
  strictScheduler.runFrame(2, 1 / 60);
  for (const id of Object.keys(counts)) {
    const expected = id === 'mounts' ? 2 : 1;
    assert.equal(counts[id], expected, `System ${id} should advance once on frame 2`);
  }

  // Calling runFrame again with the SAME frameId=2 throws Duplicate tick in strictMode
  assert.throws(() => strictScheduler.runFrame(2, 1 / 60), /Duplicate tick:/);
  strictScheduler.dispose();

  // 3. WorldTickScheduler in strictMode: false (production mode) records duplicateSkippedCount
  const prodScheduler = new WorldTickScheduler({ strictMode: false, frameBudgetMs: 3.0 });
  let petTicks = 0;
  prodScheduler.register({
    id: 'pets',
    critical: true,
    interval: 0,
    update: () => {
      petTicks += 1;
    },
  });

  prodScheduler.beginFrame(77, 1 / 60);
  const first = prodScheduler.tickSystem('pets', 77, 1 / 60);
  const dup1 = prodScheduler.tickSystem('pets', 77, 1 / 60);
  const dup2 = prodScheduler.tickSystem('pets', 77, 1 / 60);

  assert.equal(first.executed, true);
  assert.equal(dup1.executed, false);
  assert.equal(dup1.skippedDuplicate, true);
  assert.equal(dup2.skippedDuplicate, true);
  assert.equal(petTicks, 1);

  const metrics = prodScheduler.getMetrics();
  assert.equal(metrics.duplicateDetectedCount, 2);
  assert.equal(metrics.duplicateSkippedCount, 2);
  assert.equal(metrics.systems.pets.duplicateSkippedCount, 2);
  prodScheduler.dispose();
});

test('WP-01-05: Frame budget overflow defers non-critical tasks with aging priority and prevents starvation', () => {
  let simulatedClockMs = 1000.0;
  const scheduler = new WorldTickScheduler({
    frameBudgetMs: 3.0,
    strictMode: true,
    agingWeight: 2.0,
    maxAgeFrames: 3,
    minStarvedPerFrame: 1,
    now: () => simulatedClockMs,
  });

  const executionLog = [];
  const receivedDtBySystem = {
    critical_physics: 0,
    mid_stream: 0,
    low_decor: 0,
  };

  // Critical task consumes 2.2ms every frame
  scheduler.register({
    id: 'critical_physics',
    critical: true,
    priority: 100,
    interval: 0,
    budgetMs: 2.5,
    update: (dt) => {
      receivedDtBySystem.critical_physics += dt;
      simulatedClockMs += 2.2;
      executionLog.push({ id: 'critical_physics', frame: scheduler.getMetrics().currentFrameId });
    },
  });

  // Non-critical mid priority consumes 1.4ms (pushes total frame to 3.6ms > 3.0ms budget)
  scheduler.register({
    id: 'mid_stream',
    critical: false,
    priority: 50,
    interval: 0,
    budgetMs: 1.5,
    update: (dt) => {
      receivedDtBySystem.mid_stream += dt;
      simulatedClockMs += 1.4;
      executionLog.push({ id: 'mid_stream', frame: scheduler.getMetrics().currentFrameId });
    },
  });

  // Non-critical low priority consumes 0.9ms (overflows Frame 1 -> deferred & aged!)
  scheduler.register({
    id: 'low_decor',
    critical: false,
    priority: 10,
    interval: 0,
    budgetMs: 1.0,
    update: (dt) => {
      receivedDtBySystem.low_decor += dt;
      simulatedClockMs += 0.9;
      executionLog.push({ id: 'low_decor', frame: scheduler.getMetrics().currentFrameId });
    },
  });

  // Frame 1: critical_physics (2.2ms) + mid_stream (1.4ms -> 3.6ms >= 3.0ms), so low_decor MUST defer!
  const f1 = scheduler.runFrame(1, 0.016);
  assert.deepEqual(f1.executedIds, ['critical_physics', 'mid_stream']);
  assert.deepEqual(f1.deferredIds, ['low_decor']);
  assert.equal(f1.pendingDeferredCount, 1);

  const snapAfterF1 = scheduler.deferredQueue.getSnapshot();
  assert.equal(snapAfterF1.length, 1);
  assert.equal(snapAfterF1[0].id, 'low_decor');
  assert.equal(snapAfterF1[0].ageFrames, 0);

  // Simulate heavy critical load (3.5ms > 3.0ms budget) on Frames 2, 3, 4 to test aging & anti-starvation!
  scheduler.register({
    id: 'critical_physics',
    critical: true,
    priority: 100,
    interval: 0,
    budgetMs: 2.5,
    update: (dt) => {
      receivedDtBySystem.critical_physics += dt;
      simulatedClockMs += 3.5; // Completely exhausts 3.0ms budget every frame!
      executionLog.push({ id: 'critical_physics', frame: scheduler.getMetrics().currentFrameId });
    },
  });

  // Frame 2: low_decor ages to 1 (< maxAgeFrames=3), budget exhausted by critical_physics -> still pending
  scheduler.runFrame(2, 0.016);
  assert.equal(scheduler.deferredQueue.get('low_decor')?.ageFrames, 1);

  // Frame 3: low_decor ages to 2 (< maxAgeFrames=3)
  scheduler.runFrame(3, 0.016);
  assert.equal(scheduler.deferredQueue.get('low_decor')?.ageFrames, 2);

  // Frame 4: low_decor ages to 3 (== maxAgeFrames=3 -> STARVED!) -> forced anti-starvation execution!
  const f4 = scheduler.runFrame(4, 0.016);
  assert.ok(
    f4.executedIds.includes('low_decor'),
    'Starved non-critical task must be force-drained once ageFrames >= maxAgeFrames'
  );
  // Conserved accumulated dt across frames 1..4 (4 * 0.016 = 0.064s)
  assert.ok(Math.abs(receivedDtBySystem.low_decor - 0.064) < 1e-6);
  assert.ok(scheduler.getMetrics().deferredQueue.totalStarvationForced >= 1);

  scheduler.dispose();
});

test('WP-01-05: Critical tasks (physics, economy, quest rewards, combat) are 100% never dropped under zero budget', () => {
  let clockMs = 50.0;
  const queue = new DeferredTaskQueue({ now: () => clockMs });

  // Redline 1: DeferredTaskQueue explicitly rejects critical tasks
  assert.throws(
    () =>
      queue.enqueue({
        id: 'combat_adjudication',
        critical: true,
        run: () => {},
      }),
    /Critical task cannot be deferred: combat_adjudication/
  );

  // Redline 2: Even with 0.01ms frameBudgetMs, all critical systems run 100% of frames
  const scheduler = new WorldTickScheduler({
    frameBudgetMs: 0.01,
    strictMode: true,
    now: () => clockMs,
  });

  const criticalIds = [
    'near_field_physics',
    'economy_transaction_commit',
    'quest_reward_grant',
    'combat_turn_adjudication',
  ];
  const criticalCounts = Object.fromEntries(criticalIds.map((id) => [id, 0]));
  let nonCriticalCount = 0;

  for (let i = 0; i < criticalIds.length; i++) {
    const id = criticalIds[i];
    scheduler.register({
      id,
      critical: true,
      priority: 100 - i,
      interval: 0,
      budgetMs: 0.5,
      update: () => {
        clockMs += 1.2;
        criticalCounts[id] += 1;
      },
    });
  }

  scheduler.register({
    id: 'distant_cloud_decor',
    critical: false,
    priority: 5,
    interval: 0,
    maxAgeFrames: 100,
    update: () => {
      clockMs += 0.5;
      nonCriticalCount += 1;
    },
  });

  const totalFrames = 20;
  for (let frameId = 1; frameId <= totalFrames; frameId++) {
    scheduler.runFrame(frameId, 1 / 60);
  }

  for (const id of criticalIds) {
    assert.equal(
      criticalCounts[id],
      totalFrames,
      `Critical task "${id}" must execute 100% of frames without dropping`
    );
  }
  assert.equal(nonCriticalCount, 0, 'Non-critical task deferred while under maxAgeFrames');
  assert.equal(scheduler.deferredQueue.has('distant_cloud_decor'), true);

  scheduler.dispose();
  queue.dispose();
});

test('WP-01-05: SpatialHeightCache 16m 64x64 grid, 8m structure hash, multi-floor refY, hit rate & revision invalidation', () => {
  let rawTerrainEvalCalls = 0;
  const cache = new SpatialHeightCache({
    densePromotionThreshold: 1,
    rawGetWalkableY: (wx, wz) => {
      rawTerrainEvalCalls += 1;
      return 4.0 + Math.sin(wx * 0.05) * 0.5 + Math.cos(wz * 0.05) * 0.5;
    },
    rawIsWalkable: (wx) => wx > -500,
  });

  // 1. Prime a 16m chunk (64x64 = 4,096 cells at 0.25m precision)
  const chunk00 = cache.primeChunk(0, 0);
  assert.equal(chunk00.populatedCount, SPATIAL_CELLS_PER_CHUNK);
  assert.equal(chunk00.terrainY.length, 4096);
  assert.equal(chunk00.terrain.length, 4096);
  assert.equal(chunk00.flags.length, 4096);
  assert.equal(rawTerrainEvalCalls, 4096);

  // Verify 5-tuple cache key structure: (quantizedX, quantizedZ, domainId, floorHint, revision)
  const keyNoRef = cache.buildCacheKeyTuple(2.25, 3.5, SPATIAL_DOMAIN_IDS.OVERWORLD, null);
  assert.deepEqual(keyNoRef, {
    quantizedX: 9,
    quantizedZ: 14,
    domainId: 0,
    floorHint: NO_FLOOR_HINT,
    revision: 1,
  });

  // 2. Register a 3-story tavern building in the 8m spatial hash
  const revAfterRegister = cache.registerCustomStructure({
    id: 'three_story_guild_tavern',
    kind: 'complex',
    floors: [
      { minX: 10.0, maxX: 22.0, minZ: 10.0, maxZ: 22.0, y: 5.0 },
      { minX: 10.0, maxX: 22.0, minZ: 10.0, maxZ: 22.0, y: 9.0 },
      { minX: 10.0, maxX: 22.0, minZ: 10.0, maxZ: 22.0, y: 13.0 },
    ],
  });
  assert.equal(revAfterRegister, 2);

  // Multi-floor referenceY candidate semantics
  assert.equal(cache.getWalkableY(16.0, 16.0, null), 13.0, 'Null refY resolves highest floor');
  assert.equal(cache.getWalkableY(16.0, 16.0, 5.2), 5.0, 'Ground floor refY resolves 5.0m');
  assert.equal(cache.getWalkableY(16.0, 16.0, 8.8), 9.0, 'Second floor refY resolves 9.0m');
  assert.equal(cache.getWalkableY(16.0, 16.0, 12.6), 13.0, 'Third floor refY resolves 13.0m');

  // Steady-state hit rate verification (no invalidations -> revision stays 2)
  cache.resetMetrics();
  for (let iter = 0; iter < 500; iter++) {
    assert.equal(cache.getWalkableY(16.0, 16.0, 5.2), 5.0);
    assert.equal(cache.getWalkableY(16.0, 16.0, 8.8), 9.0);
    assert.equal(cache.getWalkableY(2.25, 3.5, null), cache.getWalkableY(2.25, 3.5, null));
    assert.equal(cache.isWalkable(16.0, 16.0, 9.0), true);
  }

  const steadyMetrics = cache.getMetrics();
  assert.equal(steadyMetrics.revision, 2);
  assert.ok(
    steadyMetrics.overallHitRate > 0.99,
    `Expected >99% steady hit rate, got ${steadyMetrics.overallHitRate}`
  );

  // 3. Chunk load/unload & structure mutation increment revision and invalidate stale heights
  cache.notifyChunkLoadChanged(0, 0);
  assert.equal(cache.revision, 3);

  // Mutate building roof terrace from 13.0m to 15.5m
  cache.registerCustomStructure({
    id: 'three_story_guild_tavern',
    kind: 'complex',
    floors: [
      { minX: 10.0, maxX: 22.0, minZ: 10.0, maxZ: 22.0, y: 5.0 },
      { minX: 10.0, maxX: 22.0, minZ: 10.0, maxZ: 22.0, y: 9.0 },
      { minX: 10.0, maxX: 22.0, minZ: 10.0, maxZ: 22.0, y: 15.5 },
    ],
  });
  assert.equal(cache.revision, 4);
  assert.equal(cache.getWalkableY(16.0, 16.0, null), 15.5);

  // Explicit invalidate() increments revision to 5
  cache.invalidate('door_state_changed');
  assert.equal(cache.revision, 5);

  // Unregister structure restores base terrain elevation
  cache.unregisterCustomStructure('three_story_guild_tavern');
  assert.equal(cache.revision, 6);
  const restoredY = cache.getWalkableY(16.0, 16.0, null);
  assert.ok(restoredY < 6.0 && restoredY > 3.0);

  cache.dispose();
});

test('WP-01-05: All WP-01-05 files satisfy zero-emoji, zero-spaced-middle-dot, and zero-smooth-primitive hygiene', () => {
  const filesToCheck = [
    'src/simulation/DeferredTaskQueue.js',
    'src/simulation/WorldTickScheduler.js',
    'src/simulation/SpatialHeightCache.js',
    'src/simulation/index.js',
    'src/world/UnifiedOpenWorldDirector.js',
    'tests/wp/WP-01-05/world-tick-scheduler-and-height-cache.test.js',
    'tests/wp/WP-01-05/unified-world-director-integration.test.js',
    'docs/engineering/handoffs/WP-01-05.md',
  ];

  for (const rel of filesToCheck) {
    const abs = path.join(REPO_ROOT, rel);
    if (!fs.existsSync(abs)) continue;
    const content = fs.readFileSync(abs, 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(hygiene.ok, true, `${rel} failed text hygiene: ${JSON.stringify(hygiene.errors)}`);
    const smooth = validateNoSmoothPrimitives(content, rel);
    assert.equal(
      smooth.ok,
      true,
      `${rel} failed smooth-primitive check: ${JSON.stringify(smooth.errors)}`
    );
  }
});
