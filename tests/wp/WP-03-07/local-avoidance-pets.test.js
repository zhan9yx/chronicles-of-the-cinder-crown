/**
 * @file tests/wp/WP-03-07/local-avoidance-pets.test.js
 * WP-03-07 Automated Unit & Stress Test Suite:
 *   1. 100-unit high-density walled plaza + narrow doorway crossing stress test (600 frames / 10.0s,
 *      including exact (dx === 0, dz === 0) co-located pairs): >0.03m overlap consecutive duration <= 0.20s (12 frames),
 *      0 units pushed into wall/unreachable zones, 0 NaNs, zero steady-state grid buffer reallocations.
 *   2. Bridge over/under (y = 6.0m vs y = 1.0m) & upstairs/downstairs (floorId 2 vs 1, domainId 1 vs 0)
 *      vertical isolation test: horizontal push displacement strictly 0 across crossing and co-located ticks.
 *   3. NpcAndCaravanPatrolSolver3D + LocalAvoidance integration: polite player social clearance, wall-clamped
 *      crowd separation, and bridge vertical isolation without regressing WP-01-04 4-tier scheduling.
 *   4. PetCompanionDirector3D flank formation (1.10m - 1.80m left-rear/right-rear), narrow-alley automatic
 *      trailing single-file switch, owner leg-capsule keepout halting, 2.0m - 3.5m validated rear rejoin
 *      (zero direct playerPos foot teleports), and frameId single-frame duplicate-tick guard.
 *   5. 100% original export symbol preservation (keepNames:true) and strict text/geometry hygiene across all WP-03-07 files.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import * as LocalAvoidanceMod from '../../../src/physics/LocalAvoidance.js';
import {
  LocalAvoidanceSolver,
  SpatialHashGrid2D,
  AVOIDANCE_PRIORITY,
  areAgentsVerticallyCompatible,
  hashAvoidanceEntityId,
  computeDeterministicTieBreakNormal,
} from '../../../src/physics/LocalAvoidance.js';

import * as CorrelatedNpcMod from '../../../src/world/CorrelatedNpcAndEnemyGenerator3D.js';
import {
  NpcAndCaravanPatrolSolver3D,
} from '../../../src/world/CorrelatedNpcAndEnemyGenerator3D.js';

import * as PetCompanionsMod from '../../../src/systems/PetCompanionsAndBonding3D.js';
import {
  PetCompanionDirector3D,
  PET_FORMATION_MODES,
  PET_FLANK_DISTANCE_BOUNDS_M,
  PET_SAFE_REJOIN_DISTANCE_BOUNDS_M,
  PET_BEHAVIOR_STATES,
} from '../../../src/systems/PetCompanionsAndBonding3D.js';

import {
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function isCircleIntersectingAabb(wx, wz, radius, wall) {
  const cx = wx < wall.minX ? wall.minX : wx > wall.maxX ? wall.maxX : wx;
  const cz = wz < wall.minZ ? wall.minZ : wz > wall.maxZ ? wall.maxZ : wz;
  const dx = wx - cx;
  const dz = wz - cz;
  return dx * dx + dz * dz < (radius - 1e-3) * (radius - 1e-3);
}

function buildFlatMacroStub(heightFn = () => 6.0, walls = []) {
  return {
    sampleMacro(wx, wz) {
      const h = Number(heightFn(wx, wz));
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
    isBlockedByWall(wx, wz, pad = 0.04) {
      for (let i = 0; i < walls.length; i += 1) {
        if (isCircleIntersectingAabb(wx, wz, pad, walls[i])) {
          return true;
        }
      }
      return false;
    },
  };
}

test('T(03-07)-1: 100 dynamic units high-density walled plaza & doorway crossing stress test (600 frames / 10.0s)', () => {
  // Deterministic tie-break mathematical invariants at exact (dx === 0, dz === 0)
  const tbAB = computeDeterministicTieBreakNormal('plaza_unit_01', 'plaza_unit_02');
  const tbBA = computeDeterministicTieBreakNormal('plaza_unit_02', 'plaza_unit_01');
  assert.ok(Number.isFinite(tbAB.nx) && Number.isFinite(tbAB.nz), 'Tie-break normal must be finite');
  assert.ok(Math.abs(Math.hypot(tbAB.nx, tbAB.nz) - 1.0) < 1e-6, 'Tie-break normal must be unit length');
  assert.ok(
    Math.abs(tbAB.nx + tbBA.nx) < 1e-9 && Math.abs(tbAB.nz + tbBA.nz) < 1e-9,
    'Tie-break normal must be strictly antisymmetric with respect to pair argument order'
  );

  // Walled courtyard [-14m, +14m] x [-14m, +14m] with central dividing wall containing two 2.2m doorways
  // at z in [-6.1, -3.9] and z in [+3.9, +6.1], plus two interior stone pillars
  const plazaBounds = { minX: -14.0, maxX: 14.0, minZ: -14.0, maxZ: 14.0 };
  const walls = [
    // Outer perimeter masonry walls
    { minX: -15.5, maxX: -14.0, minZ: -15.5, maxZ: 15.5 },
    { minX: 14.0, maxX: 15.5, minZ: -15.5, maxZ: 15.5 },
    { minX: -15.5, maxX: 15.5, minZ: -15.5, maxZ: -14.0 },
    { minX: -15.5, maxX: 15.5, minZ: 14.0, maxZ: 15.5 },
    // Central dividing wall segments leaving two 2.2m portals at z = -5.0 and z = +5.0
    { minX: -0.55, maxX: 0.55, minZ: -14.0, maxZ: -6.1 },
    { minX: -0.55, maxX: 0.55, minZ: -3.9, maxZ: 3.9 },
    { minX: -0.55, maxX: 0.55, minZ: 6.1, maxZ: 14.0 },
    // Interior plaza pillars near crossing lanes
    { minX: -5.6, maxX: -4.4, minZ: -0.6, maxZ: 0.6 },
    { minX: 4.4, maxX: 5.6, minZ: -0.6, maxZ: 0.6 },
  ];
  const doorways = [
    { x: 0.0, z: -5.0, width: 2.2, axisX: 1.0, axisZ: 0.0, queueRadiusM: 3.4, floorId: 0, domainId: 0 },
    { x: 0.0, z: 5.0, width: 2.2, axisX: 1.0, axisZ: 0.0, queueRadiusM: 3.4, floorId: 0, domainId: 0 },
  ];

  const solver = new LocalAvoidanceSolver({
    cellSizeM: 2.0,
    maxVerticalSeparationM: 1.20,
    lookaheadMinSec: 0.35,
    lookaheadMaxSec: 0.60,
    constraintIterations: 4,
    walls,
    doorways,
    worldBounds: plazaBounds,
  });

  // Spawn 100 dynamic opposing & crossing agents:
  // - 0..39: West -> East crossing through north & south doorways
  // - 40..79: East -> West opposing flow through north & south doorways
  // - 80..91: North <-> South orthogonal cross-traffic inside west & east courtyards
  // - 92..99: 4 exact (dx === 0 && dz === 0) co-located pairs (8 units) spawned at identical coordinates!
  const agents = [];
  for (let i = 0; i < 40; i += 1) {
    const col = Math.floor(i / 8);
    const row = i % 8;
    const laneZ = row < 4 ? -7.5 + row * 1.55 : 2.5 + (row - 4) * 1.55;
    const startX = -12.4 + col * 1.35;
    const portalZ = row < 4 ? -5.0 : 5.0;
    agents.push({
      id: `west_east_agent_${i}`,
      x: startX,
      y: 0.0,
      z: laneZ,
      vx: 0,
      vz: 0,
      prefVx: 0,
      prefVz: 0,
      goalX: 11.8,
      goalZ: portalZ + ((row % 4) - 1.5) * 1.4,
      portalZ,
      radius: 0.44,
      maxSpeed: 2.35 + (i % 3) * 0.12,
      floorId: 0,
      domainId: 0,
      priority: AVOIDANCE_PRIORITY.NORMAL_NPC,
    });
  }

  for (let i = 0; i < 40; i += 1) {
    const col = Math.floor(i / 8);
    const row = i % 8;
    const laneZ = row < 4 ? -7.3 + row * 1.55 : 2.7 + (row - 4) * 1.55;
    const startX = 12.4 - col * 1.35;
    const portalZ = row < 4 ? -5.0 : 5.0;
    agents.push({
      id: `east_west_agent_${i}`,
      x: startX,
      y: 0.0,
      z: laneZ,
      vx: 0,
      vz: 0,
      prefVx: 0,
      prefVz: 0,
      goalX: -11.8,
      goalZ: portalZ + ((row % 4) - 1.5) * 1.4,
      portalZ,
      radius: 0.44,
      maxSpeed: 2.30 + (i % 3) * 0.12,
      floorId: 0,
      domainId: 0,
      priority: AVOIDANCE_PRIORITY.NORMAL_NPC,
    });
  }

  for (let i = 0; i < 12; i += 1) {
    const westSide = i < 6;
    const idxInSide = i % 6;
    const goingNorth = idxInSide % 2 === 0;
    const xBase = westSide ? -8.5 + (idxInSide % 3) * 1.3 : 6.0 + (idxInSide % 3) * 1.3;
    const startZ = goingNorth ? -12.2 + Math.floor(idxInSide / 3) * 1.4 : 12.2 - Math.floor(idxInSide / 3) * 1.4;
    agents.push({
      id: `ortho_cross_agent_${i}`,
      x: xBase,
      y: 0.0,
      z: startZ,
      vx: 0,
      vz: 0,
      prefVx: 0,
      prefVz: 0,
      goalX: xBase,
      goalZ: goingNorth ? 11.8 : -11.8,
      portalZ: null,
      radius: 0.44,
      maxSpeed: 2.25,
      floorId: 0,
      domainId: 0,
      priority: AVOIDANCE_PRIORITY.NORMAL_NPC,
    });
  }

  const exactColocatedCoords = [
    { x: -3.2, z: -5.0, gxA: 10.5, gzA: -5.0, gxB: -10.5, gzB: -5.0 },
    { x: 3.2, z: 5.0, gxA: -10.5, gzA: 5.0, gxB: 10.5, gzB: 5.0 },
    { x: -9.5, z: 0.0, gxA: -9.5, gzA: 10.5, gxB: -9.5, gzB: -10.5 },
    { x: 9.5, z: 0.0, gxA: 9.5, gzA: -10.5, gxB: 9.5, gzB: 10.5 },
  ];
  for (let p = 0; p < exactColocatedCoords.length; p += 1) {
    const spec = exactColocatedCoords[p];
    agents.push({
      id: `colocated_pair_${p}_alpha`,
      x: spec.x,
      y: 0.0,
      z: spec.z,
      vx: 0,
      vz: 0,
      prefVx: 0,
      prefVz: 0,
      goalX: spec.gxA,
      goalZ: spec.gzA,
      portalZ: spec.z === -5.0 || spec.z === 5.0 ? spec.z : null,
      radius: 0.45,
      maxSpeed: 2.3,
      floorId: 0,
      domainId: 0,
      priority: AVOIDANCE_PRIORITY.NORMAL_NPC,
    });
    agents.push({
      id: `colocated_pair_${p}_beta`,
      x: spec.x,
      y: 0.0,
      z: spec.z,
      vx: 0,
      vz: 0,
      prefVx: 0,
      prefVz: 0,
      goalX: spec.gxB,
      goalZ: spec.gzB,
      portalZ: spec.z === -5.0 || spec.z === 5.0 ? spec.z : null,
      radius: 0.45,
      maxSpeed: 2.3,
      floorId: 0,
      domainId: 0,
      priority: AVOIDANCE_PRIORITY.NORMAL_NPC,
    });
  }

  assert.equal(agents.length, 100, 'Stress test must simulate exact 100 dynamic units');

  const n = agents.length;
  const pairConsecutiveOverlapFrames = new Int32Array(n * n);
  let maxConsecutiveFramesOver3cm = 0;
  let wallViolationCount = 0;
  let nanCoordinateCount = 0;

  const dt = 1 / 60;
  const totalFrames = 600; // 10.0 seconds at 60Hz

  let gridNextArrayRefAfterWarmup = null;
  let solverPosArrayRefAfterWarmup = null;

  for (let frame = 1; frame <= totalFrames; frame += 1) {
    // Update preferred velocities toward doorway waypoint -> destination
    for (let i = 0; i < n; i += 1) {
      const a = agents[i];
      let tx = a.goalX;
      let tz = a.goalZ;
      if (a.portalZ !== null && Math.sign(a.x) !== Math.sign(a.goalX) && Math.abs(a.x) > 0.75) {
        tx = 0.0;
        tz = a.portalZ;
      }
      const dx = tx - a.x;
      const dz = tz - a.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.25) {
        const spd = Math.min(a.maxSpeed, dist * 2.5);
        a.prefVx = (dx / dist) * spd;
        a.prefVz = (dz / dist) * spd;
      } else {
        // Flip goal once destination reached so continuous dense traffic persists for full 10s
        const tmpGx = a.goalX;
        a.goalX = -tmpGx;
        a.prefVx = 0;
        a.prefVz = 0;
      }
    }

    solver.step(agents, dt);

    if (frame === 1) {
      gridNextArrayRefAfterWarmup = solver.grid._nextInBucket;
      solverPosArrayRefAfterWarmup = solver._posX;
      // Verify co-located pairs separated cleanly on frame 1
      for (let p = 0; p < exactColocatedCoords.length; p += 1) {
        const idxA = 92 + p * 2;
        const idxB = idxA + 1;
        const sep = Math.hypot(agents[idxA].x - agents[idxB].x, agents[idxA].z - agents[idxB].z);
        assert.ok(sep > 0.05, `Co-located pair ${p} must deterministically separate on frame 1 (got ${sep})`);
      }
    } else {
      assert.equal(
        solver.grid._nextInBucket,
        gridNextArrayRefAfterWarmup,
        'SpatialHashGrid2D must reuse TypedArray pool without reallocating in steady state'
      );
      assert.equal(
        solver._posX,
        solverPosArrayRefAfterWarmup,
        'LocalAvoidanceSolver must reuse SoA Float64Array buffers without reallocating in steady state'
      );
    }

    // Audit NaNs and wall/bounds violations
    for (let i = 0; i < n; i += 1) {
      const a = agents[i];
      if (!Number.isFinite(a.x) || !Number.isFinite(a.z) || !Number.isFinite(a.vx) || !Number.isFinite(a.vz)) {
        nanCoordinateCount += 1;
        continue;
      }
      if (
        a.x - a.radius < plazaBounds.minX - 1e-3 ||
        a.x + a.radius > plazaBounds.maxX + 1e-3 ||
        a.z - a.radius < plazaBounds.minZ - 1e-3 ||
        a.z + a.radius > plazaBounds.maxZ + 1e-3
      ) {
        wallViolationCount += 1;
      }
      for (let w = 0; w < walls.length; w += 1) {
        if (isCircleIntersectingAabb(a.x, a.z, a.radius, walls[w])) {
          wallViolationCount += 1;
          break;
        }
      }
    }

    // Audit pairwise > 0.03m (3cm) capsule overlap consecutive duration
    for (let i = 0; i < n; i += 1) {
      const ai = agents[i];
      for (let j = i + 1; j < n; j += 1) {
        const aj = agents[j];
        const dist = Math.hypot(aj.x - ai.x, aj.z - ai.z);
        const overlap = ai.radius + aj.radius - dist;
        const key = i * n + j;
        if (overlap > 0.03) {
          const cur = pairConsecutiveOverlapFrames[key] + 1;
          pairConsecutiveOverlapFrames[key] = cur;
          if (cur > maxConsecutiveFramesOver3cm) {
            maxConsecutiveFramesOver3cm = cur;
          }
        } else {
          pairConsecutiveOverlapFrames[key] = 0;
        }
      }
    }
  }

  const tel = solver.getTelemetry();
  assert.equal(nanCoordinateCount, 0, 'Zero NaN coordinates or velocities permitted across 60,000 agent-frames');
  assert.equal(wallViolationCount, 0, 'Zero units may be pushed into wall interiors or outside plaza bounds');
  assert.ok(tel.zeroDistanceTieBreaks >= 4, `Expected deterministic tie-breaks >= 4, got ${tel.zeroDistanceTieBreaks}`);
  assert.ok(
    maxConsecutiveFramesOver3cm <= 12,
    `Any pairwise capsule overlap > 0.03m must last <= 0.20s (12 frames); measured ${maxConsecutiveFramesOver3cm} frames`
  );
});

test('T(03-07)-2: Bridge over/under (y = 6.0m vs y = 1.0m) & multi-floor vertical isolation produces strictly 0 horizontal push', () => {
  const solver = new LocalAvoidanceSolver({
    cellSizeM: 2.0,
    maxVerticalSeparationM: 1.20,
    constraintIterations: 4,
  });

  // Case A: Bridge patrol guard (y = 6.0m, floorId = 0) crossing directly over under-bridge pedestrian
  // (y = 1.0m, floorId = 0) through the exact same (x = 0, z = 0) intersection at the exact same instant!
  const bridgeGuard = {
    id: 'bridge_guard_upper',
    x: -4.0,
    y: 6.0,
    z: 0.0,
    vx: 2.0,
    vz: 0.0,
    prefVx: 2.0,
    prefVz: 0.0,
    radius: 0.50,
    maxSpeed: 2.0,
    floorId: 0, // Both outdoor terrain actors default to floorId = 0; y-delta (5.0m > 1.20m) MUST isolate them!
    domainId: 0,
  };
  const underBridgeWalker = {
    id: 'road_walker_lower',
    x: 0.0,
    y: 1.0,
    z: -4.0,
    vx: 0.0,
    vz: 2.0,
    prefVx: 0.0,
    prefVz: 2.0,
    radius: 0.50,
    maxSpeed: 2.0,
    floorId: 0,
    domainId: 0,
  };

  // Case B: 2nd-floor inn resident (floorId = 2, y = 4.2m) vs 1st-floor tavern guest (floorId = 1, y = 0.2m)
  // spawned at identical (x = 2.0, z = 2.0)
  const upstairsResident = {
    id: 'inn_floor2_resident',
    x: 2.0,
    y: 4.2,
    z: 2.0,
    vx: 0.0,
    vz: 0.0,
    prefVx: 0.0,
    prefVz: 0.0,
    radius: 0.48,
    maxSpeed: 2.0,
    floorId: 2,
    domainId: 0,
  };
  const downstairsGuest = {
    id: 'inn_floor1_guest',
    x: 2.0,
    y: 0.2,
    z: 2.0,
    vx: 0.0,
    vz: 0.0,
    prefVx: 0.0,
    prefVz: 0.0,
    radius: 0.48,
    maxSpeed: 2.0,
    floorId: 1,
    domainId: 0,
  };

  // Case C: Different spatial domains (domainId = 1 indoor sub-venue vs domainId = 0 overworld) at identical (x, y, z)
  const indoorActor = {
    id: 'domain_indoor_actor',
    x: -2.0,
    y: 1.0,
    z: -2.0,
    vx: 0.0,
    vz: 0.0,
    prefVx: 0.0,
    prefVz: 0.0,
    radius: 0.48,
    maxSpeed: 2.0,
    floorId: 0,
    domainId: 1,
  };
  const outdoorActor = {
    id: 'domain_outdoor_actor',
    x: -2.0,
    y: 1.0,
    z: -2.0,
    vx: 0.0,
    vz: 0.0,
    prefVx: 0.0,
    prefVz: 0.0,
    radius: 0.48,
    maxSpeed: 2.0,
    floorId: 0,
    domainId: 0,
  };

  assert.equal(areAgentsVerticallyCompatible(bridgeGuard, underBridgeWalker, 1.20), false);
  assert.equal(areAgentsVerticallyCompatible(upstairsResident, downstairsGuest, 1.20), false);
  assert.equal(areAgentsVerticallyCompatible(indoorActor, outdoorActor, 1.20), false);
  assert.equal(
    areAgentsVerticallyCompatible(
      { floorId: 1, domainId: 0 },
      { floorId: 2, domainId: 0 },
      1.20,
      { strictFloorMatch: true }
    ),
    false
  );

  const dt = 1 / 60;
  const group = [
    bridgeGuard,
    underBridgeWalker,
    upstairsResident,
    downstairsGuest,
    indoorActor,
    outdoorActor,
  ];

  for (let f = 1; f <= 240; f += 1) {
    bridgeGuard.prefVx = 2.0;
    bridgeGuard.prefVz = 0.0;
    underBridgeWalker.prefVx = 0.0;
    underBridgeWalker.prefVz = 2.0;
    solver.step(group, dt);

    // Bridge guard moves purely along +X (z must remain strictly 0); under-bridge walker moves purely along +Z (x strictly 0)
    assert.equal(bridgeGuard.z, 0.0, `Bridge guard lateral Z drift at frame ${f} must be strictly 0`);
    assert.equal(underBridgeWalker.x, 0.0, `Under-bridge walker lateral X drift at frame ${f} must be strictly 0`);

    // Co-located upstairs/downstairs and indoor/outdoor pairs must experience strictly 0 horizontal displacement
    assert.equal(upstairsResident.x, 2.0);
    assert.equal(upstairsResident.z, 2.0);
    assert.equal(downstairsGuest.x, 2.0);
    assert.equal(downstairsGuest.z, 2.0);
    assert.equal(indoorActor.x, -2.0);
    assert.equal(indoorActor.z, -2.0);
    assert.equal(outdoorActor.x, -2.0);
    assert.equal(outdoorActor.z, -2.0);
  }
  assert.ok(solver.getTelemetry().verticalFilteredPairs > 0, 'Vertical filter counter must record rejected cross-level pairs');
});

test('T(03-07)-3: NpcAndCaravanPatrolSolver3D LocalAvoidance integration preserves vertical isolation, player clearance & wall safety', () => {
  // Place bridge test at (120.45, 120.0) outside Sunbend Homestead exclusion zone, with masonry wall west at x <= 119.9m
  const walls = [{ minX: 118.0, maxX: 119.9, minZ: 115.0, maxZ: 125.0 }];
  const macro = buildFlatMacroStub(() => 1.0, walls);

  const groundVillagerMesh = new THREE.Group();
  const bridgeSentinelMesh = new THREE.Group();

  const actors = [
    {
      id: 'under_bridge_villager',
      name: '桥下旅人',
      isHostile: true,
      archetype: 'guard',
      behaviorMode: 'stationary_guard',
      patrolSpeed: 0.0,
      roamRadius: 0.5,
      activeFloor: 0,
      worldPos: { x: 120.45, y: 1.0, z: 120.0 },
      position: { x: 120.45, y: 1.0, z: 120.0 },
      mesh: groundVillagerMesh,
    },
    {
      id: 'high_bridge_sentinel',
      name: '高桥卫兵',
      isHostile: true,
      archetype: 'guard',
      behaviorMode: 'stationary_guard',
      patrolSpeed: 0.0,
      roamRadius: 0.5,
      activeFloor: 0,
      elevatedDeckY: 6.0,
      worldPos: { x: 120.45, y: 6.0, z: 120.0 },
      position: { x: 120.45, y: 6.0, z: 120.0 },
      mesh: bridgeSentinelMesh,
    },
  ];

  const patrolSolver = new NpcAndCaravanPatrolSolver3D({
    seed: 'CINDER-7042-GORGE',
    macroGraph: macro,
    getWalkableY: () => 1.0,
    focusX: 120.6,
    focusZ: 120.0,
    actors,
  });

  const groundEntry = patrolSolver.actorById.get('under_bridge_villager');
  const bridgeEntry = patrolSolver.actorById.get('high_bridge_sentinel');
  assert.equal(bridgeEntry.x, 120.45, 'Bridge sentinel must not be relocated horizontally at spawn');
  assert.equal(bridgeEntry.y, 6.0, 'Elevated bridge sentinel must spawn at y=6.0m directly above ground villager');
  assert.equal(groundEntry.y, 1.0, 'Ground villager must spawn at y=1.0m');

  // Player stands at (120.65, 1.0, 120.0) on ground level right beside groundVillager (pushing toward wall at x <= 119.9)
  for (let f = 1; f <= 30; f += 1) {
    patrolSolver.update(1 / 60, {
      focusX: 120.65,
      focusZ: 120.0,
      activeFloor: 0,
      playerPos: { x: 120.65, y: 1.0, z: 120.0 },
      playerFloorId: 0,
      walls,
      frameId: f,
    });
  }

  // 1. Bridge sentinel at y = 6.0m must NOT be horizontally pushed by ground villager or ground player at y = 1.0m
  assert.ok(
    Math.abs(bridgeEntry.x - 120.45) < 1e-6 && Math.abs(bridgeEntry.z - 120.0) < 1e-6,
    `High-bridge sentinel (y=6.0m) must suffer 0 horizontal push from y=1.0m actors; got (${bridgeEntry.x}, ${bridgeEntry.z})`
  );

  // 2. Ground villager at y = 1.0m separates politely from player (x=120.65, z=120.0) along Z without being pushed into wall (x <= 119.9)!
  const distVillagerToPlayer = Math.hypot(groundEntry.x - 120.65, groundEntry.z - 120.0);
  assert.ok(
    distVillagerToPlayer >= 0.88,
    `Ground villager must maintain polite social capsule clearance from player; got ${distVillagerToPlayer.toFixed(3)}m`
  );
  assert.equal(
    isCircleIntersectingAabb(groundEntry.x, groundEntry.z, groundEntry.radius, walls[0]),
    false,
    `Ground villager must never be pushed into adjacent masonry wall (x=${groundEntry.x.toFixed(3)})`
  );
});

test('T(03-07)-4: PetCompanionDirector3D elastic flank formation (1.10-1.80m), narrow-alley single-file, safe 2.0-3.5m rear rejoin & duplicate-tick guard', () => {
  // Sloped ground terrain to verify exact vertical terrain snapping on distant rejoin
  const getTerrainHeight = (wx, wz) => 3.5 + 0.04 * wx - 0.02 * wz;

  // Narrow alley walls located around z in [18.0, 28.0] with corridor width 1.66m (x in [-0.83, +0.83])
  const alleyWalls = [
    { minX: -3.5, maxX: -0.83, minZ: 18.0, maxZ: 28.0 },
    { minX: 0.83, maxX: 3.5, minZ: 18.0, maxZ: 28.0 },
  ];

  const petDirector = new PetCompanionDirector3D({
    getTerrainHeight,
    walls: alleyWalls,
  });

  const hound = petDirector.adoptCompanionDirect('pastoral_hound', {
    petInstanceId: 'pet_hound_1',
    position: { x: 1.2, y: getTerrainHeight(1.2, -1.0), z: -1.0 },
  });
  const fox = petDirector.adoptCompanionDirect('woodland_red_fox', {
    petInstanceId: 'pet_fox_2',
    position: { x: -1.2, y: getTerrainHeight(-1.2, -1.1), z: -1.1 },
  });

  let frameId = 1;
  const dt = 1 / 60;
  const playerPos = { x: 0.0, y: getTerrainHeight(0, 0), z: 0.0 };
  let playerYaw = 0.0; // Facing +Z

  // Phase 1: Open-ground walking (3.0s) followed by halting (2.0s)
  for (let step = 0; step < 300; step += 1) {
    const speed = step < 180 ? 2.4 : 0.0;
    if (speed > 0) {
      playerPos.z += speed * dt;
      playerPos.y = getTerrainHeight(playerPos.x, playerPos.z);
    }
    petDirector.update(dt, {
      playerPos,
      playerYaw,
      playerSpeed: speed,
      walls: alleyWalls,
      frameId: frameId++,
    });

    // Neither pet may EVER enter owner's leg capsule (< 1.05m) on any frame
    const dHound = Math.hypot(hound.meshGroup.position.x - playerPos.x, hound.meshGroup.position.z - playerPos.z);
    const dFox = Math.hypot(fox.meshGroup.position.x - playerPos.x, fox.meshGroup.position.z - playerPos.z);
    assert.ok(dHound >= 1.02, `Hound entered owner leg capsule (${dHound.toFixed(3)}m) at step ${step}`);
    assert.ok(dFox >= 1.02, `Fox entered owner leg capsule (${dFox.toFixed(3)}m) at step ${step}`);
  }

  // Verify settled flank anchors in open ground: strictly [1.10m, 1.80m], opposite left/right rear flanks
  assert.equal(hound.formationMode, PET_FORMATION_MODES.FLANK);
  assert.equal(fox.formationMode, PET_FORMATION_MODES.FLANK);
  const houndRestDist = Math.hypot(hound.meshGroup.position.x - playerPos.x, hound.meshGroup.position.z - playerPos.z);
  const foxRestDist = Math.hypot(fox.meshGroup.position.x - playerPos.x, fox.meshGroup.position.z - playerPos.z);
  assert.ok(
    houndRestDist >= PET_FLANK_DISTANCE_BOUNDS_M.minM - 0.05 &&
      houndRestDist <= PET_FLANK_DISTANCE_BOUNDS_M.maxM + 0.05,
    `Hound flank rest distance (${houndRestDist.toFixed(3)}m) must sit within [1.10m, 1.80m]`
  );
  assert.ok(
    foxRestDist >= PET_FLANK_DISTANCE_BOUNDS_M.minM - 0.05 &&
      foxRestDist <= PET_FLANK_DISTANCE_BOUNDS_M.maxM + 0.05,
    `Fox flank rest distance (${foxRestDist.toFixed(3)}m) must sit within [1.10m, 1.80m]`
  );
  // Opposite sides of owner (+X right-rear vs -X left-rear when facing +Z) and behind owner (z < playerPos.z)
  assert.ok(hound.meshGroup.position.x > playerPos.x + 0.5, 'Slot 0 pet must occupy right-rear flank');
  assert.ok(fox.meshGroup.position.x < playerPos.x - 0.5, 'Slot 1 pet must occupy left-rear flank');
  assert.ok(hound.meshGroup.position.z < playerPos.z - 0.4, 'Slot 0 pet must stay behind owner forward plane');
  assert.ok(fox.meshGroup.position.z < playerPos.z - 0.4, 'Slot 1 pet must stay behind owner forward plane');
  assert.equal(hound.behaviorState, PET_BEHAVIOR_STATES.STOP_HEAD_TILT_SNIFF);

  // Phase 1B: Sharp 180-degree owner turn in place — pets must arc around owner without cutting through legs!
  playerYaw = Math.PI;
  for (let step = 0; step < 120; step += 1) {
    petDirector.update(dt, {
      playerPos,
      playerYaw,
      playerSpeed: 0.0,
      walls: alleyWalls,
      frameId: frameId++,
    });
    const dHound = Math.hypot(hound.meshGroup.position.x - playerPos.x, hound.meshGroup.position.z - playerPos.z);
    const dFox = Math.hypot(fox.meshGroup.position.x - playerPos.x, fox.meshGroup.position.z - playerPos.z);
    assert.ok(dHound >= 1.02, `Hound clipped owner legs during 180-deg turn (${dHound.toFixed(3)}m)`);
    assert.ok(dFox >= 1.02, `Fox clipped owner legs during 180-deg turn (${dFox.toFixed(3)}m)`);
  }

  // Phase 2: Enter narrow 1.66m walled alley at z = 20..25m facing +Z -> automatic trailing single-file switch
  playerYaw = 0.0;
  playerPos.x = 0.0;
  playerPos.z = 21.0;
  playerPos.y = getTerrainHeight(playerPos.x, playerPos.z);
  hound.meshGroup.position.set(0.0, getTerrainHeight(0, 19.5), 19.5);
  fox.meshGroup.position.set(0.0, getTerrainHeight(0, 18.4), 18.4);

  for (let step = 0; step < 120; step += 1) {
    playerPos.z += 1.6 * dt;
    playerPos.y = getTerrainHeight(playerPos.x, playerPos.z);
    petDirector.update(dt, {
      playerPos,
      playerYaw,
      playerSpeed: 1.6,
      walls: alleyWalls,
      frameId: frameId++,
    });
    for (const w of alleyWalls) {
      assert.equal(
        isCircleIntersectingAabb(hound.meshGroup.position.x, hound.meshGroup.position.z, 0.34, w),
        false,
        'Hound must not penetrate narrow alley walls'
      );
      assert.equal(
        isCircleIntersectingAabb(fox.meshGroup.position.x, fox.meshGroup.position.z, 0.28, w),
        false,
        'Fox must not penetrate narrow alley walls'
      );
    }
  }
  assert.equal(hound.formationMode, PET_FORMATION_MODES.SINGLE_FILE, 'Must switch to single_file in narrow alley');
  assert.equal(fox.formationMode, PET_FORMATION_MODES.SINGLE_FILE, 'Second pet must switch to single_file in narrow alley');
  assert.ok(petDirector.getSimulationTelemetry().singleFileSwitches >= 2);

  // Phase 3: Distant unstuck rejoin (> 14.5m away) with an obstacle wall directly behind right-rear of player
  // Verify strictly 2.0m - 3.5m collision-free grounded rear rejoin — ZERO direct playerPos foot teleport!
  const rejoinWalls = [
    // Block right-rear quadrant behind player at (40, 40) so rejoin validator must choose unobstructed left-rear/center-rear
    { minX: 40.1, maxX: 44.0, minZ: 35.5, maxZ: 39.2 },
  ];
  playerPos.x = 40.0;
  playerPos.z = 40.0;
  playerPos.y = getTerrainHeight(40.0, 40.0);
  playerYaw = 0.0;

  // Strand hound 28m away
  hound.meshGroup.position.set(12.0, getTerrainHeight(12.0, 40.0), 40.0);
  fox.meshGroup.position.set(38.9, getTerrainHeight(38.9, 39.0), 39.0);

  const rejoinsBefore = petDirector.getSimulationTelemetry().safeRejoins;
  petDirector.update(dt, {
    playerPos,
    playerYaw,
    playerSpeed: 0.0,
    walls: rejoinWalls,
    frameId: frameId++,
  });

  const telAfterRejoin = petDirector.getSimulationTelemetry();
  assert.equal(telAfterRejoin.safeRejoins, rejoinsBefore + 1, 'Stranded pet must execute exactly 1 safe rejoin');
  assert.equal(telAfterRejoin.directFootTeleports, 0, 'Direct foot teleports onto playerPos are strictly forbidden');
  assert.ok(hound.lastSafeRejoin, 'Must record validated safe rejoin anchor');
  assert.ok(
    hound.lastSafeRejoin.distToPlayerM >= PET_SAFE_REJOIN_DISTANCE_BOUNDS_M.minM &&
      hound.lastSafeRejoin.distToPlayerM <= PET_SAFE_REJOIN_DISTANCE_BOUNDS_M.maxM,
    `Safe rejoin anchor distance (${hound.lastSafeRejoin.distToPlayerM}m) must be strictly within [2.00m, 3.50m]`
  );
  assert.equal(
    isCircleIntersectingAabb(hound.lastSafeRejoin.x, hound.lastSafeRejoin.z, 0.34, rejoinWalls[0]),
    false,
    'Safe rejoin anchor must avoid wall obstacles behind player'
  );
  const expectedGroundY = getTerrainHeight(hound.meshGroup.position.x, hound.meshGroup.position.z);
  assert.ok(
    Math.abs(hound.meshGroup.position.y - expectedGroundY) < 1e-6,
    'Safe rejoin must land accurately on terrain height'
  );
  const postTickDistToPlayer = Math.hypot(
    hound.meshGroup.position.x - playerPos.x,
    hound.meshGroup.position.z - playerPos.z
  );
  assert.ok(
    postTickDistToPlayer >= 1.85,
    `Rejoined pet must never appear at player feet (got ${postTickDistToPlayer.toFixed(3)}m)`
  );

  // Phase 4: Zero Duplicate Tick Guard (same frameId called twice in a single render frame)
  const duplicateFrameId = 9001;
  const firstRes = petDirector.update(dt, {
    playerPos,
    playerYaw,
    playerSpeed: 1.5,
    walls: rejoinWalls,
    frameId: duplicateFrameId,
  });
  assert.equal(firstRes.skippedDuplicateTick, false);
  const snapX = hound.meshGroup.position.x;
  const snapZ = hound.meshGroup.position.z;
  const snapClock = hound.animClock;

  const secondRes = petDirector.update(dt, {
    playerPos: { x: 99.0, y: 0, z: 99.0 },
    playerYaw,
    playerSpeed: 5.0,
    walls: rejoinWalls,
    frameId: duplicateFrameId,
  });
  assert.equal(secondRes.skippedDuplicateTick, true, 'Duplicate frameId tick must be intercepted and skipped');
  assert.equal(hound.meshGroup.position.x, snapX, 'Skipped duplicate tick must cause 0 position mutation');
  assert.equal(hound.meshGroup.position.z, snapZ, 'Skipped duplicate tick must cause 0 position mutation');
  assert.equal(hound.animClock, snapClock, 'Skipped duplicate tick must cause 0 animation clock advance');
  assert.equal(petDirector.getSimulationTelemetry().duplicateTicksSkipped, 1);

  assert.throws(
    () =>
      petDirector.update(dt, {
        playerPos,
        frameId: duplicateFrameId,
        strictDuplicateTick: true,
      }),
    /DUPLICATE_PET_DIRECTOR_TICK/,
    'strictDuplicateTick must throw explicit DUPLICATE_PET_DIRECTOR_TICK error on repeated frameId'
  );

  petDirector.dispose();
});

test('T(03-07)-5: 100% export preservation (keepNames:true) and strict text/geometry hygiene across all WP-03-07 files', () => {
  // 1. LocalAvoidance.js exports
  const requiredAvoidanceExports = [
    'CONTRACT_VERSION',
    'DEFAULT_AVOIDANCE_CELL_SIZE_M',
    'DEFAULT_MAX_VERTICAL_SEPARATION_M',
    'DEFAULT_LOOKAHEAD_MIN_SEC',
    'DEFAULT_LOOKAHEAD_MAX_SEC',
    'AVOIDANCE_PRIORITY',
    'hashAvoidanceEntityId',
    'computeDeterministicTieBreakNormal',
    'areAgentsVerticallyCompatible',
    'SpatialHashGrid2D',
    'LocalAvoidanceSolver',
    'default',
  ];
  for (const sym of requiredAvoidanceExports) {
    assert.ok(sym in LocalAvoidanceMod, `Missing export ${sym} in src/physics/LocalAvoidance.js`);
  }
  assert.equal(SpatialHashGrid2D.name, 'SpatialHashGrid2D');
  assert.equal(LocalAvoidanceSolver.name, 'LocalAvoidanceSolver');

  // 2. CorrelatedNpcAndEnemyGenerator3D.js preserved exports (WP-01-04 + original)
  const requiredNpcExports = [
    'HUMANOID_CAPSULE_RADIUS_M',
    'LARGE_HUMANOID_CAPSULE_RADIUS_M',
    'CARAVAN_WAGON_CAPSULE_RADIUS_M',
    'CARAVAN_CAMEL_CAPSULE_RADIUS_M',
    'MAX_SPAWN_SLOPE_DELTA_M',
    'OCCUPATION_APPEARANCE_TEMPLATES',
    'SETTLEMENT_DEMOGRAPHIC_PROFILES',
    'HOSTILE_HUMANOID_CATALOG',
    'NPC_SIMULATION_LOD_TIERS',
    'GroundHeightAndSlopeSpatialCache',
    'invalidateGroundCache',
    'getSimulationTelemetry',
    'resetSimulationTelemetry',
    'registerCollisionObstacle',
    'clearDynamicCollisionObstacles',
    'getRegisteredCollisionObstacles',
    'isActorPositionBlocked',
    'resolveSafeActorSpawnPosition',
    'generateCorrelatedNpc',
    'generateCorrelatedEnemyEncounter',
    'generateRivalAdventurerSquad',
    'NpcAndCaravanPatrolSolver3D',
    'populateContinentNpcsAndEnemies',
    'instantiateCorrelatedActor3D',
    'findNearestInteractiveLiveNpc',
    'updateNpcAndCaravanPatrols',
    'default',
  ];
  for (const sym of requiredNpcExports) {
    assert.ok(sym in CorrelatedNpcMod, `Missing preserved export ${sym} in CorrelatedNpcAndEnemyGenerator3D.js`);
  }

  // 3. PetCompanionsAndBonding3D.js preserved original exports + WP-03-07 constants
  const requiredPetExports = [
    'PET_VOXEL_SIZE',
    'PET_BED_VOXEL_SIZE',
    'PET_GIFT_VOXEL_SIZE',
    'PET_FORMATION_MODES',
    'PET_FLANK_DISTANCE_BOUNDS_M',
    'PET_SAFE_REJOIN_DISTANCE_BOUNDS_M',
    'PET_BEHAVIOR_STATES',
    'PET_FOOD_ITEMS_CATALOG',
    'PET_GIFT_TYPES_CATALOG',
    'PET_SPECIES_CATALOG',
    'PET_SPECIES_BY_ID',
    'PetSpeciesArchetype',
    'getPetSpeciesArchetype',
    'buildPetCompanionMesh3D',
    'buildMicroVoxelPetBedProp',
    'buildMicroVoxelGiftProp',
    'disposePetCompanionMesh3D',
    'clearPetGeometryPrototypeCache',
    'getPetGeometryCacheStats',
    'PetCompanionDirector3D',
    'default',
  ];
  for (const sym of requiredPetExports) {
    assert.ok(sym in PetCompanionsMod, `Missing preserved export ${sym} in PetCompanionsAndBonding3D.js`);
  }
  assert.equal(PetCompanionDirector3D.name, 'PetCompanionDirector3D');

  // 4. Strict Text & Geometry Primitive Hygiene across all 5 WP-03-07 whitelist files
  const wpFiles = [
    'src/physics/LocalAvoidance.js',
    'src/world/CorrelatedNpcAndEnemyGenerator3D.js',
    'src/systems/PetCompanionsAndBonding3D.js',
    'tests/wp/WP-03-07/local-avoidance-pets.test.js',
    'docs/engineering/handoffs/WP-03-07.md',
  ];

  for (const relPath of wpFiles) {
    const absPath = path.join(REPO_ROOT, relPath);
    assert.ok(fs.existsSync(absPath), `Expected WP-03-07 deliverable file to exist: ${relPath}`);
    const source = fs.readFileSync(absPath, 'utf8');

    const hygiene = validateTextHygiene(source, relPath);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene violation in ${relPath}: ${hygiene.errors.join('; ')}`
    );

    if (relPath.startsWith('src/')) {
      const primCheck = validateNoSmoothPrimitives(source, relPath);
      assert.equal(
        primCheck.ok,
        true,
        `Smooth geometry primitive violation in ${relPath}: ${primCheck.errors.join('; ')}`
      );
    }
  }
});
