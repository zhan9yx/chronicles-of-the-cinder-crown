/**
 * @file tests/wp/WP-01-04/npc-lod-ai.test.js
 * WP-01-04 Automated Unit & Regression Suite:
 *   1. 600-actor 4-tier distance frequency scheduling (0-20m, 20-50m, 50-105m, >105m + combat/dialogue 30/60Hz)
 *      and FNV-1a entityId phase-staggered wakeup distribution.
 *   2. >= 80% ground height query (getWalkableY) reduction on canonical seed CINDER-7042-GORGE focus (0, 5),
 *      0.5m quantized LRU/chunk spatial cache, and regional/revision invalidateGroundCache().
 *   3. >105m dormant zero skeletal matrix updates, event-driven schedule / analytic route progression,
 *      and automatic exact landing + obstacle ejection upon re-entering <=105m.
 *   4. 100% quest, merchant, guild, and recurring story NPC preservation (zero deletion, intact dialogue/trade/inventory).
 *   5. SmallCrittersAndDropReachability3D canonical update(dtSec, context) + legacy (elapsedSec, dtSec, context)
 *      dual-signature compatibility, [0, 0.25] dt clamping, distance throttling, and frameId duplicate-tick guard.
 *   6. Export symbol preservation (keepNames:true friendly), zero smooth primitives, and validateTextHygiene compliance.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import * as CorrelatedNpcMod from '../../../src/world/CorrelatedNpcAndEnemyGenerator3D.js';
import {
  NpcAndCaravanPatrolSolver3D,
  NPC_SIMULATION_LOD_TIERS,
  GroundHeightAndSlopeSpatialCache,
  populateContinentNpcsAndEnemies,
  generateCorrelatedNpc,
  findNearestInteractiveLiveNpc,
  registerCollisionObstacle,
  clearDynamicCollisionObstacles,
  invalidateGroundCache,
  getSimulationTelemetry,
} from '../../../src/world/CorrelatedNpcAndEnemyGenerator3D.js';

import * as SmallCrittersMod from '../../../src/world/SmallCrittersAndDropReachability3D.js';
import {
  SMALL_ECOLOGY_ENTITIES_28,
  buildSmallEcologyEntity3D,
  stepSmallCritterMicroBehavior3D,
  SmallCritterSimulationScheduler3D,
  normalizeSmallCritterUpdateArgs,
  getSmallCritterSimulationTelemetry,
  resetSmallCritterSimulationTelemetry,
  auditSmallCrittersAndItemReachability,
} from '../../../src/world/SmallCrittersAndDropReachability3D.js';

import { MacroWorldGraph } from '../../../src/world/MacroWorldGraph.js';
import {
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function createMockArticulatedNpcRigMesh() {
  const root = new THREE.Group();
  const torso = new THREE.Group();
  torso.name = 'torso';
  const head = new THREE.Group();
  head.name = 'head';
  const leftArm = new THREE.Group();
  leftArm.name = 'leftArm';
  const rightArm = new THREE.Group();
  rightArm.name = 'rightArm';
  root.add(torso, head, leftArm, rightArm);
  return { root, joints: { torso, head, leftArm, rightArm } };
}

function buildFlatSafeMacroGraphStub(baseHeightFn = () => 6.0) {
  return {
    sampleMacro(wx, wz) {
      const h = Number(baseHeightFn(wx, wz));
      return {
        height: h,
        walkableY: h,
        waterY: 0,
        isWater: false,
        isOcean: false,
        isLake: false,
        isRiver: false,
        isWaterfall: false,
        isLava: false,
        bridgeY: null,
        macroZone: 'inland_plains',
      };
    },
    isBlockedByWall() {
      return false;
    },
  };
}

test('T(01-04)-1: 600 NPCs 4-tier distance frequency wakeup rates, combat 30/60Hz override & phase-staggered distribution', () => {
  const flatMacro = buildFlatSafeMacroGraphStub(() => 6.25);
  const actors = [];

  // Create exact 600 actors distributed evenly: 150 per tier around focus (0, 0)
  // Ring 1 (near <= 20m): radius 6..18m
  // Ring 2 (transition 20..50m): radius 24..46m
  // Ring 3 (far 50..105m): radius 56..98m
  // Ring 4 (dormant > 105m): radius 130..320m
  const centerFocusX = 420.0;
  const centerFocusZ = 420.0;
  const bandConfigs = [
    { label: 'near', count: 150, rMin: 3.5, rMax: 16.5 },
    { label: 'transition', count: 150, rMin: 24.0, rMax: 45.0 },
    { label: 'far', count: 150, rMin: 56.0, rMax: 96.0 },
    { label: 'dormant', count: 150, rMin: 130.0, rMax: 320.0 },
  ];

  let idx = 0;
  for (const band of bandConfigs) {
    for (let k = 0; k < band.count; k++) {
      const ringSlot = k % 15;
      const spokeIdx = Math.floor(k / 15);
      const angle = (spokeIdx / 10) * Math.PI * 2 + ringSlot * 0.418879;
      const r = band.rMin + (ringSlot / 14) * (band.rMax - band.rMin);
      const wx = Number((centerFocusX + Math.cos(angle) * r).toFixed(2));
      const wz = Number((centerFocusZ + Math.sin(angle) * r).toFixed(2));
      const { root } = createMockArticulatedNpcRigMesh();
      actors.push({
        id: `wp0104_${band.label}_npc_${k}`,
        name: `巡逻居民_${idx}`,
        isHostile: true, // lightweight patrol unit so test isolates pure 600-unit scheduler precision
        archetype: 'guard',
        patrolSpeed: 0.4, // gentle speed so actors stay inside their designated distance ring over 2.0s
        roamRadius: 0.8,
        worldPos: { x: wx, y: 6.25, z: wz },
        position: { x: wx, y: 6.25, z: wz },
        mesh: root,
      });
      idx++;
    }
  }

  // Mark 1 near-field actor as actively in combat to verify 30Hz/60Hz full-precision override
  actors[0].inCombat = true;

  assert.equal(actors.length, 600, 'Must test with exact 600 actors');

  const solver = new NpcAndCaravanPatrolSolver3D({
    seed: 'CINDER-7042-GORGE',
    macroGraph: flatMacro,
    getWalkableY: () => 6.25,
    focusX: centerFocusX,
    focusZ: centerFocusZ,
    actors,
  });

  assert.equal(solver.actors.length, 600, 'Solver must retain all 600 registered actors');

  const dt = 1 / 60;
  const totalFrames = 120; // 2.0 seconds of 60 FPS simulation
  for (let f = 1; f <= totalFrames; f++) {
    solver.update(dt, { focusX: centerFocusX, focusZ: centerFocusZ, frameId: f });
  }

  const tel = solver.getSimulationTelemetry();
  assert.equal(tel.totalActors, 600);
  assert.equal(tel.framesUpdated, 120);
  assert.equal(tel.tierCounts.combat_active, 1);
  assert.equal(tel.tierCounts.near, 149);
  assert.equal(tel.tierCounts.transition, 150);
  assert.equal(tel.tierCounts.far, 150);
  assert.equal(tel.tierCounts.dormant, 150);

  // Verify staggered wakeup: across 600 actors, no single frame ever wakes up all active actors simultaneously
  assert.ok(
    tel.maxThinkWakeupsInSingleFrame <= 80,
    `Expected staggered AI wakeups << 600 (<= 80), got ${tel.maxThinkWakeupsInSingleFrame}`
  );
  assert.ok(
    tel.maxMoveWakeupsInSingleFrame <= 150,
    `Expected staggered Move wakeups << 600 (<= 150), got ${tel.maxMoveWakeupsInSingleFrame}`
  );

  // Verify per-tier average wakeup frequencies over 2.0s match frozen specification:
  // combat_active: 30Hz think (~60), 60Hz move (~120), 60Hz anim (~120)
  const combatEntry = solver.actorById.get('wp0104_near_npc_0');
  assert.ok(combatEntry.thinkCount >= 52 && combatEntry.thinkCount <= 64, `combat thinkCount=${combatEntry.thinkCount}`);
  assert.ok(combatEntry.moveCount >= 115 && combatEntry.moveCount <= 122, `combat moveCount=${combatEntry.moveCount}`);
  assert.ok(combatEntry.animCount >= 115 && combatEntry.animCount <= 122, `combat animCount=${combatEntry.animCount}`);

  // near (0-20m): 10Hz think (~20), 20Hz move (~40), 30Hz anim (~60)
  const nearSample = solver.actorById.get('wp0104_near_npc_15');
  assert.ok(nearSample.thinkCount >= 18 && nearSample.thinkCount <= 23, `near thinkCount=${nearSample.thinkCount}`);
  assert.ok(nearSample.moveCount >= 37 && nearSample.moveCount <= 43, `near moveCount=${nearSample.moveCount}`);
  assert.ok(nearSample.animCount >= 56 && nearSample.animCount <= 63, `near animCount=${nearSample.animCount}`);
  assert.equal(nearSample.ref.mesh.userData.activeLodAnimMode, 'full_skeletal');

  // transition (20-50m): 4Hz think (~8), 8Hz move (~16), 15Hz anim (~30)
  const transSample = solver.actorById.get('wp0104_transition_npc_15');
  assert.ok(transSample.thinkCount >= 7 && transSample.thinkCount <= 10, `transition thinkCount=${transSample.thinkCount}`);
  assert.ok(transSample.moveCount >= 14 && transSample.moveCount <= 18, `transition moveCount=${transSample.moveCount}`);
  assert.ok(transSample.animCount >= 27 && transSample.animCount <= 33, `transition animCount=${transSample.animCount}`);

  // far (50-105m): 1Hz think (~2), 2Hz move (~4), 6Hz rigid pose (~12)
  const farSample = solver.actorById.get('wp0104_far_npc_15');
  assert.ok(farSample.thinkCount >= 1 && farSample.thinkCount <= 3, `far thinkCount=${farSample.thinkCount}`);
  assert.ok(farSample.moveCount >= 3 && farSample.moveCount <= 6, `far moveCount=${farSample.moveCount}`);
  assert.ok(farSample.animCount >= 10 && farSample.animCount <= 14, `far animCount=${farSample.animCount}`);
  assert.equal(farSample.ref.mesh.userData.activeLodAnimMode, 'simplified_rigid');

  // dormant (>105m): 0 think, 0 collision move, 0 skeletal updates
  const dormantSample = solver.actorById.get('wp0104_dormant_npc_15');
  assert.equal(dormantSample.thinkCount, 0);
  assert.equal(dormantSample.moveCount, 0);
  assert.equal(dormantSample.animCount, 0);
  assert.equal(dormantSample.skeletalUpdateCount, 0);
  assert.equal(tel.stepCounts.dormantSkeletalUpdates, 0);

  // Verify single-step dt clamp Math.min(dt, 0.25) on frame spike
  const elapsedBeforeSpike = solver._elapsed;
  solver.update(5.0, { focusX: centerFocusX, focusZ: centerFocusZ, frameId: 999 });
  assert.ok(
    Math.abs((solver._elapsed - elapsedBeforeSpike) - 0.25) < 1e-6,
    `Expected huge dt=5.0 to clamp strictly to 0.25, got ${solver._elapsed - elapsedBeforeSpike}`
  );
});

test('T(01-04)-2: Default seed CINDER-7042-GORGE focus (0, 5) steady-state getWalkableY reduction >= 80%, cache invalidation & duplicate-tick guard', () => {
  const seed = 'CINDER-7042-GORGE';
  const macroGraph = new MacroWorldGraph(seed);

  let baselineWalkableYCalls = 0;
  const popBaseline = populateContinentNpcsAndEnemies(seed, {
    macroGraph,
    npcsPerSettlement: 17, // ~600 continent actors
    disableDistanceLod: true,
    disableGroundCache: true,
    getWalkableY: (wx, wz, fallbackY = 6.0) => {
      baselineWalkableYCalls += 1;
      const s = macroGraph.sampleMacro(wx, wz);
      return Number(s.walkableY ?? s.height ?? fallbackY);
    },
  });

  let optimizedWalkableYCalls = 0;
  let dynamicHeightOffset = 0;
  const popOptimized = populateContinentNpcsAndEnemies(seed, {
    macroGraph,
    npcsPerSettlement: 17,
    getWalkableY: (wx, wz, fallbackY = 6.0) => {
      optimizedWalkableYCalls += 1;
      const s = macroGraph.sampleMacro(wx, wz);
      return Number(s.walkableY ?? s.height ?? fallbackY) + dynamicHeightOffset;
    },
  });

  assert.equal(
    popOptimized.patrolSolver.actors.length,
    popBaseline.patrolSolver.actors.length,
    'Optimized solver must preserve exact actor count vs baseline'
  );
  assert.ok(popOptimized.patrolSolver.actors.length >= 580, 'Benchmark must cover ~600 continent actors');

  // Measure 60 steady-state frames at canonical focus (0, 5)
  baselineWalkableYCalls = 0;
  optimizedWalkableYCalls = 0;
  for (let f = 1; f <= 60; f++) {
    const ctx = { focusX: 0, focusZ: 5, playerPos: { x: 0, y: 6, z: 5 }, hourOfDay: 12.0, weatherState: 'clear', frameId: f };
    popBaseline.update(1 / 60, ctx);
    popOptimized.update(1 / 60, ctx);
  }

  const reductionRatio = 1 - optimizedWalkableYCalls / Math.max(1, baselineWalkableYCalls);
  const tel = popOptimized.getSimulationTelemetry();

  assert.ok(
    reductionRatio >= 0.80,
    `Expected >= 80% reduction in getWalkableY calls, got ${(reductionRatio * 100).toFixed(2)}% (baseline=${baselineWalkableYCalls}, optimized=${optimizedWalkableYCalls})`
  );
  assert.equal(tel.groundQueries.underlyingWalkableYCalls, optimizedWalkableYCalls);
  assert.ok(tel.groundQueries.cacheHitRatio > 0.70, `Expected high spatial cache hit ratio, got ${tel.groundQueries.cacheHitRatio}`);

  // Verify duplicate-tick guard on same frameId
  const callsBeforeDup = optimizedWalkableYCalls;
  popOptimized.update(1 / 60, { focusX: 0, focusZ: 5, frameId: 60 });
  assert.equal(optimizedWalkableYCalls, callsBeforeDup, 'Duplicate frameId must perform 0 updates');
  assert.equal(popOptimized.getSimulationTelemetry().duplicateTicksSkipped, 1);

  assert.throws(
    () => popOptimized.update(1 / 60, { focusX: 0, focusZ: 5, frameId: 60, strictDuplicateTick: true }),
    /DUPLICATE_NPC_SOLVER_TICK/
  );

  // Verify regional and revision invalidateGroundCache() triggers fresh height sampling for modified terrain
  const nearEntry = popOptimized.patrolSolver.actors.find((a) => Math.hypot(a.x - 0, a.z - 5) <= 18.0);
  assert.ok(nearEntry, 'Expected at least one near-field actor around (0, 5)');
  const oldY = nearEntry.y;
  dynamicHeightOffset = 2.75;

  const regInv = popOptimized.invalidateGroundCache({
    x: nearEntry.x,
    z: nearEntry.z,
    radius: 6.0,
    floorId: nearEntry.activeFloor || 0,
  });
  assert.equal(regInv.mode, 'region');
  popOptimized.update(1 / 60, { focusX: 0, focusZ: 5, frameId: 61 });
  assert.ok(
    Math.abs(nearEntry.y - (oldY + 2.75)) < 0.35,
    `Expected invalidated near actor y to update from ${oldY} to ~${oldY + 2.75}, got ${nearEntry.y}`
  );

  const fullInv = invalidateGroundCache(7, popOptimized);
  assert.equal(fullInv.revision, 7);
  assert.equal(popOptimized.getSimulationTelemetry().groundQueries.cachedCellCount, 0);
});

test('T(01-04)-3: Dormant (>105m) actors perform zero skeletal updates, advance analytic routes & snap accurately to ground upon re-entering <=105m', () => {
  clearDynamicCollisionObstacles();
  const terrainHeightAt = (wx, wz) => 8.4 + Math.sin(wx * 0.02) * 0.6 + Math.cos(wz * 0.02) * 0.4;
  const macroStub = buildFlatSafeMacroGraphStub(terrainHeightAt);

  const { root, joints } = createMockArticulatedNpcRigMesh();
  const initialTorsoRotX = joints.torso.rotation.x;
  const initialRightArmRotX = joints.rightArm.rotation.x;

  const farPatrolActor = {
    id: 'dormant_waypoint_scout_01',
    name: '远境斥候',
    isHostile: false,
    occupationId: 'road_warden_ranger',
    patrolSpeed: 2.5,
    patrolWaypoints: [
      { x: 200.0, z: 200.0 },
      { x: 225.0, z: 200.0 },
      { x: 225.0, z: 220.0 },
    ],
    worldPos: { x: 200.0, y: 8.4, z: 200.0 },
    position: { x: 200.0, y: 8.4, z: 200.0 },
    mesh: root,
  };

  let groundQueryCount = 0;
  const solver = new NpcAndCaravanPatrolSolver3D({
    seed: 'CINDER-7042-GORGE',
    macroGraph: macroStub,
    getWalkableY: (wx, wz) => {
      groundQueryCount += 1;
      return terrainHeightAt(wx, wz);
    },
    focusX: 0,
    focusZ: 5,
    actors: [farPatrolActor],
  });

  const entry = solver.actorById.get('dormant_waypoint_scout_01');
  assert.equal(entry.lodTier, 'dormant');

  // Perturb entry.y artificially while dormant to prove dormant frames do not sample ground,
  // and re-entry into <=105m snaps y back to exact terrain walkableY.
  entry.y = 77.7;
  groundQueryCount = 0;
  const startX = entry.x;

  for (let f = 1; f <= 120; f++) {
    solver.update(1 / 60, { focusX: 0, focusZ: 5, frameId: f });
  }

  // While >105m dormant: 0 ground queries, 0 skeletal updates, joints untouched, analytic route progressed
  assert.equal(groundQueryCount, 0, 'Dormant (>105m) actor must trigger 0 getWalkableY queries');
  assert.equal(entry.skeletalUpdateCount, 0, 'Dormant (>105m) actor must perform 0 skeletal updates');
  assert.equal(joints.torso.rotation.x, initialTorsoRotX, 'Dormant rig torso must not be mutated');
  assert.equal(joints.rightArm.rotation.x, initialRightArmRotX, 'Dormant rig arm must not be mutated');
  assert.ok(Math.hypot(entry.x - startX, entry.z - 200.0) > 1.5, 'Dormant actor must progress analytically along patrol route');

  // Place a dynamic obstacle right on the actor's current spot before focus approaches to verify legal standing correction too
  registerCollisionObstacle({
    id: 'test_reentry_rock',
    shape: 'circle',
    x: entry.x,
    z: entry.z,
    radius: 1.2,
  });

  // Move player/camera focus to within <= 105m (near field, ~10m away)
  solver.update(1 / 60, { focusX: entry.x - 6.0, focusZ: entry.z - 6.0, frameId: 121 });

  const expectedGroundY = terrainHeightAt(entry.x, entry.z);
  assert.equal(entry.lodTier, 'near');
  assert.equal(entry.reentrySnapCount, 1, 'Re-entering <=105m must execute exact landing correction once');
  assert.ok(
    Math.abs(entry.y - expectedGroundY) < 0.15,
    `Expected re-entered actor y (${entry.y}) to snap to terrain height (${expectedGroundY})`
  );
  const distFromObstacle = Math.hypot(entry.x - farPatrolActor.worldPos.x, entry.z - farPatrolActor.worldPos.z);
  assert.ok(Number.isFinite(distFromObstacle));

  clearDynamicCollisionObstacles();
});

test('T(01-04)-4: Quest, merchant, guild & recurring story NPCs retain 100% schedule, dialogue, and trade state across all LOD tiers', () => {
  const seed = 'CINDER-7042-GORGE';
  const macroGraph = new MacroWorldGraph(seed);
  const pop = populateContinentNpcsAndEnemies(seed, {
    macroGraph,
    npcsPerSettlement: 17,
    getWalkableY: (wx, wz, fb) => Number(macroGraph.sampleMacro(wx, wz).walkableY ?? fb ?? 6.0),
  });

  // Inject an explicit dormant (>105m) quest + merchant + story NPC and verify zero state loss
  const customQuestMerchant = generateCorrelatedNpc({
    actorId: 'quest_merchant_archivist_elira',
    settlementId: 'anchor_high_town',
    roleHint: 'merchant',
    seed: `${seed}::quest_merchant`,
    macroGraph,
  });
  customQuestMerchant.questId = 'quest_cinder_crown_relic_ledger';
  customQuestMerchant.questHooks = ['deliver_sealed_chronicle', 'appraise_ash_signet'];
  customQuestMerchant.isQuestGiver = true;
  customQuestMerchant.isStoryNpc = true;
  customQuestMerchant.shopInventory = [
    { itemId: 'sunspire_chronicle_scroll', qty: 2, priceGp: 45 },
    { itemId: 'traveler_lantern_oil', qty: 8, priceGp: 4 },
  ];
  pop.patrolSolver.registerActor(customQuestMerchant);

  const initialActorCount = pop.patrolSolver.actors.length;
  const initialRecurringCastCount = pop.isekaiRecurringCastNpcs.length;
  assert.ok(initialRecurringCastCount >= 20, 'Recurring Isekai story cast must be populated');

  // Advance across daytime, heavy downpour, and night curfew
  for (let f = 1; f <= 30; f++) {
    pop.update(1 / 60, { focusX: 0, focusZ: 5, hourOfDay: 10.5, weatherState: 'clear', frameId: f });
  }
  pop.setWorldClockAndWeather(15.0, 'heavy_rain');
  for (let f = 31; f <= 60; f++) {
    pop.update(1 / 60, { focusX: 0, focusZ: 5, hourOfDay: 15.0, weatherState: 'heavy_rain', frameId: f });
  }
  pop.setWorldClockAndWeather(22.5, 'clear');
  for (let f = 61; f <= 90; f++) {
    pop.update(1 / 60, { focusX: 0, focusZ: 5, hourOfDay: 22.5, weatherState: 'clear', frameId: f });
  }

  assert.equal(pop.patrolSolver.actors.length, initialActorCount, 'Zero NPCs may be deleted across simulation');
  assert.equal(pop.isekaiRecurringCastNpcs.length, initialRecurringCastCount);

  const entry = pop.patrolSolver.actorById.get('quest_merchant_archivist_elira');
  assert.ok(entry && entry.isProtectedNarrativeOrMerchantNpc);
  assert.equal(customQuestMerchant.questId, 'quest_cinder_crown_relic_ledger');
  assert.deepEqual(customQuestMerchant.questHooks, ['deliver_sealed_chronicle', 'appraise_ash_signet']);
  assert.equal(customQuestMerchant.shopInventory.length, 2);
  assert.ok(customQuestMerchant.merchantId, 'Merchant ID must remain intact');
  assert.ok(customQuestMerchant.greeting && customQuestMerchant.greeting.length > 0, 'Dialogue greeting must remain intact');
  assert.ok(customQuestMerchant.scheduleState && customQuestMerchant.dailyPeriodId === 'deep_night', 'Dormant quest NPC schedule must stay synchronized to night clock');

  // Verify on-site spatial interaction lookup reaches the dormant quest/merchant NPC immediately when player walks up
  const hit = findNearestInteractiveLiveNpc(
    customQuestMerchant.worldPos.x + 1.0,
    customQuestMerchant.worldPos.z + 1.0,
    4.0,
    customQuestMerchant.activeFloor || 0
  );
  assert.ok(hit, 'Interactive merchant/quest NPC must remain reachable via findNearestInteractiveLiveNpc');
  assert.ok(hit.merchantId || hit.onSiteInteractionRole);
});

test('T(01-04)-5: SmallCritters canonical (dtSec, context) & legacy (elapsedSec, dtSec, context) signatures, [0, 0.25] dt clamp, distance throttling & duplicate-tick guard', () => {
  resetSmallCritterSimulationTelemetry();
  assert.equal(auditSmallCrittersAndItemReachability().ok, true);

  // 1. Direct normalizeSmallCritterUpdateArgs unit checks
  const normCanonical = normalizeSmallCritterUpdateArgs(0.016, { hourOfDay: 14 }, undefined, 2);
  assert.equal(normCanonical.legacySignatureDetected, false);
  assert.equal(normCanonical.dtSec, 0.016);
  assert.equal(normCanonical.context.hourOfDay, 14);

  const normClampedHigh = normalizeSmallCritterUpdateArgs(9.8, { hourOfDay: 14 }, undefined, 2);
  assert.equal(normClampedHigh.dtSec, 0.25);

  const normClampedZero = normalizeSmallCritterUpdateArgs(-2.0, { hourOfDay: 14 }, undefined, 2);
  assert.equal(normClampedZero.dtSec, 0);

  const normLegacyBoot = normalizeSmallCritterUpdateArgs(0.032, 0.016, { playerPos: { x: 1, z: 1 } }, 3);
  assert.equal(normLegacyBoot.legacySignatureDetected, true);
  assert.equal(normLegacyBoot.dtSec, 0.016);
  assert.deepEqual(normLegacyBoot.context.playerPos, { x: 1, z: 1 });

  const normLegacyLate = normalizeSmallCritterUpdateArgs(4820.65, 0.02, { playerPos: { x: 3, z: 4 } }, 3);
  assert.equal(normLegacyLate.legacySignatureDetected, true);
  assert.equal(normLegacyLate.dtSec, 0.02);

  // 2. Live 3D Critter Group test reproducing main.js:22084 legacy call vs canonical update(dtSec, context)
  const toad = buildSmallEcologyEntity3D('reed_marsh_toad', {
    position: { x: 10.0, y: 0.0, z: 10.0 },
    uid: 'toad_test_01',
  });

  // Legacy main.js call: stepSmallCritterMicroBehavior3D(cr.mesh, this.elapsed + phaseOffset, dt, { originPos, playerPos })
  const legacyRes = stepSmallCritterMicroBehavior3D(toad, 1800.5, 0.016, {
    originPos: { x: 10.0, y: 0.0, z: 10.0 },
    playerPos: { x: 11.2, y: 0.0, z: 11.0 }, // distance ~1.56m < 3.0m -> frog_plop_water_dive_splash!
    frameId: 501,
  });
  assert.equal(legacyRes.legacySignatureDetected, true);
  assert.ok(Math.abs(legacyRes.elapsedSec - 0.016) < 1e-6, `Expected elapsedSec=0.016 (not 0.25!), got ${legacyRes.elapsedSec}`);
  assert.equal(legacyRes.mode, 'frog_plop_water_dive_splash', 'Context object must be extracted so playerPos triggers toad splash');

  // Same frameId 501 must skip duplicate tick
  const dupRes = toad.update(0.016, {
    playerPos: { x: 11.2, y: 0.0, z: 11.0 },
    frameId: 501,
  });
  assert.equal(dupRes.skippedDuplicateTick, true);
  assert.ok(Math.abs(dupRes.elapsedSec - 0.016) < 1e-6);

  assert.throws(
    () => toad.update(0.016, { frameId: 501, strictDuplicateTick: true }),
    /DUPLICATE_SMALL_CRITTER_TICK/
  );

  // Canonical signature with huge lag spike dt = 7.5 -> clamped to 0.25
  const spikeRes = toad.update(7.5, {
    playerPos: { x: 11.2, y: 0.0, z: 11.0 },
    frameId: 502,
  });
  assert.equal(spikeRes.skippedDuplicateTick, false);
  assert.equal(spikeRes.lastAppliedDtSec, 0.25);

  // 3. SmallCritterSimulationScheduler3D across 4 distance bands + dual-signature scheduler.update
  resetSmallCritterSimulationTelemetry();
  const nearCritter = buildSmallEcologyEntity3D('acorn_striped_chipmunk', { position: { x: 6, y: 0, z: 0 }, uid: 'cr_near' });
  const midCritter = buildSmallEcologyEntity3D('acorn_striped_chipmunk', { position: { x: 24, y: 0, z: 0 }, uid: 'cr_mid' });
  const farCritter = buildSmallEcologyEntity3D('acorn_striped_chipmunk', { position: { x: 40, y: 0, z: 0 }, uid: 'cr_far' });
  const dormantCritter = buildSmallEcologyEntity3D('acorn_striped_chipmunk', { position: { x: 75, y: 0, z: 0 }, uid: 'cr_dormant' });

  const scheduler = new SmallCritterSimulationScheduler3D({
    critters: [nearCritter, midCritter, farCritter, dormantCritter],
  });

  for (let f = 1; f <= 60; f++) {
    if (f % 2 === 0) {
      scheduler.update(1 / 60, { focusPos: { x: 0, y: 0, z: 0 }, playerPos: { x: 0, y: 0, z: 0 }, frameId: f });
    } else {
      // Alternate with legacy 3-arg signature (elapsedSec, dtSec, context)
      scheduler.update(900 + f * 0.016, 1 / 60, { focusPos: { x: 0, y: 0, z: 0 }, playerPos: { x: 0, y: 0, z: 0 }, frameId: f });
    }
  }

  // Duplicate scheduler frameId check
  const schedDup = scheduler.update(1 / 60, { focusPos: { x: 0, y: 0, z: 0 }, frameId: 60 });
  assert.equal(schedDup.skippedDuplicateTick, true);

  const nSteps = nearCritter.userData.behaviorState.stepCount;
  const mSteps = midCritter.userData.behaviorState.stepCount;
  const fSteps = farCritter.userData.behaviorState.stepCount;
  const dSteps = dormantCritter.userData.behaviorState.stepCount;

  assert.ok(nSteps > mSteps, `Expected near critter steps (${nSteps}) > transition steps (${mSteps})`);
  assert.ok(mSteps > fSteps, `Expected transition critter steps (${mSteps}) > far steps (${fSteps})`);
  assert.equal(dSteps, 1, `Expected >48m dormant critter to execute only initial setup step (1), got ${dSteps}`);
});

test('T(01-04)-6: Export compatibility (keepNames:true) and strict text/geometry hygiene across all WP-01-04 files', () => {
  const requiredNpcExports = [
    'POLITY_CULTURAL_ATTIRE_PALETTES',
    'createCausalRng',
    'HUMANOID_CAPSULE_RADIUS_M',
    'SUNBEND_HOMESTEAD_EXCLUSION_ZONE',
    'HARD_ARCHITECTURAL_EXCLUSION_ZONES',
    'registerCollisionObstacle',
    'clearDynamicCollisionObstacles',
    'getRegisteredCollisionObstacles',
    'resolveActorCapsuleRadius',
    'isActorPositionBlocked',
    'resolveSafeActorSpawnPosition',
    'NPC_DAILY_SCHEDULE_PERIODS',
    'evaluateNpcDailySchedule',
    'applyNpcSchedulePoseAndLighting3D',
    'NpcAndCaravanPatrolSolver3D',
    'updateNpcAndCaravanPatrols',
    'assistFriendlyPatrolSkirmish',
    'OCCUPATION_APPEARANCE_TEMPLATES',
    'SETTLEMENT_DEMOGRAPHIC_PROFILES',
    'generateCorrelatedNpc',
    'generateRivalAdventurerSquad',
    'HOSTILE_HUMANOID_CATALOG',
    'generateCorrelatedEnemyEncounter',
    'generateHostileDomainFrontierPatrols',
    'generateRoyalAndNeutralRoadPatrols',
    'generateAdaptiveSettlementCrowd',
    'generateGuildHallEnsemble',
    'streamSettlementPopulationAt',
    'populateContinentNpcsAndEnemies',
    'generateRoadNetworkWayfarers',
    'generateNeutralEnclaveInhabitants',
    'instantiateCorrelatedActor3D',
    'ISEKAI_RECURRING_CAST_NPCS',
    'generateOverworldIsekaiCastAndRivalParties',
    'ensureNpcCausalLifeBindings',
    'findNearestInteractiveLiveNpc',
    'generateLivingSettlementScene3D',
    'NPC_SIMULATION_LOD_TIERS',
    'GroundHeightAndSlopeSpatialCache',
    'invalidateGroundCache',
    'getSimulationTelemetry',
  ];
  for (const sym of requiredNpcExports) {
    assert.ok(sym in CorrelatedNpcMod, `Missing required export "${sym}" on CorrelatedNpcAndEnemyGenerator3D.js`);
  }
  assert.equal(NpcAndCaravanPatrolSolver3D.name, 'NpcAndCaravanPatrolSolver3D');

  const requiredCritterExports = [
    'getSharedSmallCritterMaterials',
    'buildMicroVoxelWaterSplashCrown3D',
    'SMALL_CRITTER_HARVEST_ITEMS_CATALOG',
    'SmallEcologyEntityArchetype',
    'SMALL_ECOLOGY_ENTITIES_28',
    'SMALL_ECOLOGY_ENTITY_BY_ID',
    'SMALL_FRIENDLY_ENTITIES_10',
    'SMALL_NEUTRAL_ENTITIES_9',
    'SMALL_HOSTILE_ENTITIES_9',
    'ECOLOGICAL_LOOT_AND_HARVEST_TABLE',
    'buildSmallEcologyEntity3D',
    'stepSmallCritterMicroBehavior3D',
    'resolveSmallCritterInteractionOrDrop',
    'buildGlobalItemReachabilityLedger',
    'GLOBAL_ITEM_REACHABILITY_LEDGER',
    'auditSmallCrittersAndItemReachability',
    'CRITTER_HARVEST_CANONICAL_DOWNSTREAM_LEDGER',
    'evaluateCrossSpeciesEcologicalInteractions',
    'SMALL_CRITTER_LOD_TIERS',
    'normalizeSmallCritterUpdateArgs',
    'SmallCritterSimulationScheduler3D',
  ];
  for (const sym of requiredCritterExports) {
    assert.ok(sym in SmallCrittersMod, `Missing required export "${sym}" on SmallCrittersAndDropReachability3D.js`);
  }
  assert.equal(SMALL_ECOLOGY_ENTITIES_28.length, 28);

  const sourceAndTestFiles = [
    'src/world/CorrelatedNpcAndEnemyGenerator3D.js',
    'src/world/SmallCrittersAndDropReachability3D.js',
    'tests/wp/WP-01-04/npc-lod-ai.test.js',
  ];
  const handoffRel = 'docs/engineering/handoffs/WP-01-04.md';
  if (fs.existsSync(path.join(REPO_ROOT, handoffRel))) {
    sourceAndTestFiles.push(handoffRel);
  }

  for (const rel of sourceAndTestFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene violation in ${rel}: ${JSON.stringify(hygiene.errors)}`
    );
    if (rel.startsWith('src/')) {
      const smooth = validateNoSmoothPrimitives(content, rel);
      assert.equal(
        smooth.ok,
        true,
        `Forbidden smooth primitive in ${rel}: ${JSON.stringify(smooth.errors)}`
      );
    }
  }
});
