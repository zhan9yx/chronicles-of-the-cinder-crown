/**
 * @file tests/wp/WP-03-03/spatial-capsule-grounding.test.js
 * T(03-03) Unit & Cross-Module Contract Tests for SpatialWorld, KinematicCapsule, and CharacterGrounding:
 * - Spatial.d.ts SpatialWorldQuery full contract & dual sweepCapsule parameter ordering
 * - Zero-coupling pluggable provider integration with WP-03-01 SurfaceRegistry & WP-03-02 BuildingPhysicsRegistry
 * - 0.5 m/s to 12 m/s continuous motion against 0.12m thin walls, 45-deg rotated OBB walls, L-corners, and open/closed Portals
 * - 3-stage Step-Up (<= 0.30m climbable, 0.45m blocked, < 1.75m headroom blocked)
 * - Steep slope (> 42 deg) upward climb blocking & tangential downhill gravity slide
 * - 30 / 60 / 120 FPS multi-rate trajectory & floorId replay invariance (stairs, over-bridge, under-bridge, cliff free-fall)
 * - Sub-millisecond single-step CPU budget verification
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SpatialWorld,
  SpatialDomainId,
  SurfaceFlags,
  yawToQuat,
} from '../../../src/physics/SpatialWorld.js';
import {
  KinematicCapsule,
  DEFAULT_CAPSULE_CONFIG,
} from '../../../src/physics/KinematicCapsule.js';
import {
  CharacterGrounding,
  createCapsuleState,
} from '../../../src/physics/CharacterGrounding.js';

test('WP-03-03: SpatialWorld implements full SpatialWorldQuery contract, dual sweepCapsule ordering, raycast/LOS, and Portal door states', () => {
  const world = new SpatialWorld({ cellSizeM: 8.0 });

  // Ground floor (y = 0) and 2nd floor (y = 3.6) spans
  world.registerSurfaceSpans('arena_floors', [
    {
      id: 101,
      domainId: SpatialDomainId.OVERWORLD,
      floorId: 0,
      ownerId: 1,
      bottomY: -1.0,
      topY: 0.0,
      flags: SurfaceFlags.WALKABLE,
      minX: -20,
      maxX: 20,
      minZ: -20,
      maxZ: 20,
    },
    {
      id: 202,
      domainId: SpatialDomainId.OVERWORLD,
      floorId: 1,
      ownerId: 1,
      bottomY: 3.3,
      topY: 3.6,
      flags: SurfaceFlags.WALKABLE | SurfaceFlags.INDOOR,
      minX: -10,
      maxX: 10,
      minZ: -10,
      maxZ: 10,
    },
  ]);

  // Left and right doorway wall segments leaving a 1.4m portal opening at x in [-0.7, +0.7], z = 0
  world.registerCollider({
    id: 'wall_left',
    kind: 'aabb',
    floorId: 0,
    surfaceFlags: SurfaceFlags.NONE,
    bounds: {
      min: { x: -8.0, y: 0.0, z: -0.10 },
      max: { x: -0.7, y: 3.3, z: 0.10 },
    },
  });
  world.registerCollider({
    id: 'wall_right',
    kind: 'aabb',
    floorId: 0,
    surfaceFlags: SurfaceFlags.NONE,
    bounds: {
      min: { x: 0.7, y: 0.0, z: -0.10 },
      max: { x: 8.0, y: 3.3, z: 0.10 },
    },
  });
  world.registerCollider({
    id: 'wall_lintel',
    kind: 'aabb',
    floorId: 0,
    surfaceFlags: SurfaceFlags.NONE,
    bounds: {
      min: { x: -0.7, y: 2.25, z: -0.10 },
      max: { x: 0.7, y: 3.3, z: 0.10 },
    },
  });

  // Register doorway Portal initially closed
  world.registerPortal(
    {
      id: 'front_gate',
      center: { x: 0, y: 1.125, z: 0 },
      normal: { x: 0, y: 0, z: 1 },
      width: 1.4,
      height: 2.25,
      thresholdY: 0,
      fromRoomId: 0,
      toRoomId: 1,
      doorState: 'closed',
    },
    0.12
  );

  // 1. querySupport multi-floor disambiguation
  const supGround = world.querySupport({
    x: 0,
    z: -2.0,
    feetY: 0.02,
    radius: 0.30,
    height: 1.75,
    currentFloorId: 0,
    domainId: SpatialDomainId.OVERWORLD,
    maxStepUp: 0.30,
    maxSnapDown: 0.35,
    locomotion: 'walk',
  });
  assert.ok(supGround);
  assert.equal(supGround.spanId, 101);
  assert.equal(supGround.floorId, 0);
  assert.equal(supGround.surfaceY, 0.0);

  const supUpper = world.querySupport({
    x: 0,
    z: -2.0,
    feetY: 3.58,
    radius: 0.30,
    height: 1.75,
    currentFloorId: 1,
    domainId: SpatialDomainId.OVERWORLD,
    maxStepUp: 0.30,
    maxSnapDown: 0.35,
    locomotion: 'walk',
  });
  assert.ok(supUpper);
  assert.equal(supUpper.spanId, 202);
  assert.equal(supUpper.floorId, 1);
  assert.ok(Math.abs(supUpper.surfaceY - 3.6) < 1e-6);

  // 2. Closed portal blocks LOS, raycast, and both sweepCapsule parameter orders
  assert.equal(
    world.hasLineOfSight({ x: 0, y: 1.0, z: -2.0 }, { x: 0, y: 1.0, z: 2.0 }),
    false,
    'Closed portal must block line of sight'
  );
  const rayHitClosed = world.raycast({ x: 0, y: 1.0, z: -2.0 }, { x: 0, y: 0, z: 1 }, 5.0);
  assert.ok(rayHitClosed && rayHitClosed.hit === true);
  assert.equal(rayHitClosed.colliderId, 'portal_door_front_gate');
  assert.ok(Math.abs(rayHitClosed.distance - 1.94) < 0.02);

  const capSpec = { radius: 0.30, height: 1.75, skin: 0.015 };
  const sweepOrderA = world.sweepCapsule(
    { x: 0, y: 0, z: -1.0 },
    capSpec,
    { x: 0, y: 0, z: 2.0 },
    SpatialDomainId.OVERWORLD
  );
  const sweepOrderB = world.sweepCapsule(
    capSpec,
    { x: 0, y: 0, z: -1.0 },
    { x: 0, y: 0, z: 2.0 },
    SpatialDomainId.OVERWORLD
  );
  assert.ok(sweepOrderA && sweepOrderB);
  assert.ok(Math.abs(sweepOrderA.toi - sweepOrderB.toi) < 1e-6, 'Both sweepCapsule arg orders must match');

  // 3. Opening the portal immediately clears LOS and allows capsule passage through doorway
  world.setPortalDoorState('front_gate', 'open');
  assert.equal(
    world.hasLineOfSight({ x: 0, y: 1.0, z: -2.0 }, { x: 0, y: 1.0, z: 2.0 }),
    true,
    'Open portal must allow line of sight'
  );
  const sweepOpen = world.sweepCapsule(
    { x: 0, y: 0, z: -1.0 },
    capSpec,
    { x: 0, y: 0, z: 2.0 },
    SpatialDomainId.OVERWORLD
  );
  assert.equal(sweepOpen, null, 'Capsule must pass cleanly through 1.4m x 2.25m open portal');

  // Doorframe side wall still blocks off-center movement at x = -1.2
  const sweepJamb = world.sweepCapsule(
    { x: -1.2, y: 0, z: -1.0 },
    capSpec,
    { x: 0, y: 0, z: 2.0 },
    SpatialDomainId.OVERWORLD
  );
  assert.ok(sweepJamb, 'Adjacent wall segment next to open portal must still block capsule');
  assert.equal(sweepJamb.colliderId, 'wall_left');

  const aabbCols = world.queryCollidersInAabb({
    min: { x: -2, y: 0, z: -1 },
    max: { x: 2, y: 3, z: 1 },
  });
  assert.equal(aabbCols.length, 3, 'Expected left wall, right wall, and overhead lintel colliders');

  world.dispose();
});

test('WP-03-03: High-speed continuous sweep (0.5 m/s to 12 m/s @ 30 FPS) has ZERO tunneling on 0.12m thin walls, 45-deg rotated OBB walls, and acute L-corners', () => {
  const world = new SpatialWorld();
  const grounding = new CharacterGrounding({ capsuleConfig: DEFAULT_CAPSULE_CONFIG });

  world.registerSurfaceSpans('ground', [
    {
      id: 1,
      domainId: SpatialDomainId.OVERWORLD,
      floorId: 0,
      ownerId: 0,
      topY: 0,
      bottomY: -2,
      flags: SurfaceFlags.WALKABLE,
      minX: -100,
      maxX: 100,
      minZ: -100,
      maxZ: 100,
    },
  ]);

  // 1. 0.12m thin wall at z = 2.0 (thickness 0.12m < single 30-FPS step 0.40m at 12 m/s!)
  world.registerCollider({
    id: 'thin_wall_12cm',
    kind: 'aabb',
    surfaceFlags: SurfaceFlags.NONE,
    bounds: {
      min: { x: -15.0, y: 0.0, z: 1.94 },
      max: { x: 15.0, y: 3.2, z: 2.06 },
    },
  });

  const speeds = [0.5, 3.0, 7.5, 12.0];
  for (const speed of speeds) {
    const state = createCapsuleState({ position: { x: 0, y: 0, z: 0 }, floorId: 0 });
    for (let f = 0; f < 45; f++) {
      grounding.stepCharacter(state, { x: 2.0, y: 0, z: speed }, 1 / 30, world);
      assert.ok(
        state.position.z <= 1.94 - 0.30 + 0.005,
        `Tunneling detected at speed=${speed} m/s: z=${state.position.z} crossed thin wall front z=1.64`
      );
    }
    assert.ok(state.position.x > 1.5, 'Character must slide smoothly along thin wall while blocked in +Z');
  }

  // 2. 45-degree rotated thin OBB wall (0.12m thick, rotated pi/4 around +Y at origin (30, 0, 0))
  const yaw45 = Math.PI / 4;
  world.registerCollider({
    id: 'rotated_45deg_obb_wall',
    kind: 'obb',
    surfaceFlags: SurfaceFlags.NONE,
    bounds: {
      center: { x: 30.0, y: 1.5, z: 0.0 },
      halfExtents: { x: 20.0, y: 1.5, z: 0.06 },
      orientation: yawToQuat(yaw45),
    },
  });

  // Local +Z normal of wall rotated by +45 deg around +Y is (sin(45), 0, cos(45)) = (sqrt(2)/2, 0, sqrt(2)/2).
  // Approach from negative normal side (27.5, 0, -2.5) driving straight +Z at 12 m/s (30 FPS)!
  const obbState = createCapsuleState({ position: { x: 27.5, y: 0, z: -2.5 }, floorId: 0 });
  const invSqrt2 = Math.SQRT1_2;
  for (let f = 0; f < 30; f++) {
    grounding.stepCharacter(obbState, { x: 0, y: 0, z: 12.0 }, 1 / 30, world);
    // Signed distance from wall center plane along normal (+invSqrt2, 0, +invSqrt2); started on negative side
    const signedPlaneDist = (obbState.position.x - 30.0) * invSqrt2 + (obbState.position.z - 0.0) * invSqrt2;
    assert.ok(
      signedPlaneDist <= -(0.06 + 0.30 - 0.006),
      `Rotated 45-deg OBB wall tunneled! signedPlaneDist=${signedPlaneDist}`
    );
  }
  // Must slide diagonally in (-X, +Z) along the 45-deg wall!
  assert.ok(obbState.position.x < 26.0, `Expected smooth diagonal slide in -X, got x=${obbState.position.x}`);
  assert.ok(obbState.position.z > -1.0, `Expected smooth diagonal slide in +Z, got z=${obbState.position.z}`);

  // 3. Acute 60-deg V-corner / L-corner crease stability (zero jitter or NaN deadlock at 12 m/s)
  world.registerCollider({
    id: 'corner_wall_a',
    kind: 'obb',
    surfaceFlags: SurfaceFlags.NONE,
    bounds: {
      center: { x: -30.0, y: 1.5, z: 4.0 },
      halfExtents: { x: 6.0, y: 1.5, z: 0.15 },
      orientation: yawToQuat(Math.PI / 6),
    },
  });
  world.registerCollider({
    id: 'corner_wall_b',
    kind: 'obb',
    surfaceFlags: SurfaceFlags.NONE,
    bounds: {
      center: { x: -30.0, y: 1.5, z: 4.0 },
      halfExtents: { x: 6.0, y: 1.5, z: 0.15 },
      orientation: yawToQuat(-Math.PI / 6),
    },
  });

  const cornerState = createCapsuleState({ position: { x: -30.0, y: 0, z: 0.5 }, floorId: 0 });
  const recentPositions = [];
  for (let f = 0; f < 40; f++) {
    grounding.stepCharacter(cornerState, { x: 0, y: 0, z: 12.0 }, 1 / 30, world);
    assert.ok(Number.isFinite(cornerState.position.x) && Number.isFinite(cornerState.position.z));
    if (f >= 30) {
      recentPositions.push({ ...cornerState.position });
    }
  }
  // Verify settled corner position has < 1mm oscillation across final 10 frames
  for (let i = 1; i < recentPositions.length; i++) {
    const jitter = Math.hypot(
      recentPositions[i].x - recentPositions[0].x,
      recentPositions[i].z - recentPositions[0].z
    );
    assert.ok(jitter < 1e-3, `Corner crease jitter exceeded 1mm: ${jitter}`);
  }

  world.dispose();
});

test('WP-03-03: 3-stage Step-Up climbs <= 0.30m steps, blocks 0.45m ledges & < 1.75m low headroom, and > 42 deg steep slopes block climbing & slide downhill', () => {
  const world = new SpatialWorld();
  const grounding = new CharacterGrounding({ capsuleConfig: DEFAULT_CAPSULE_CONFIG });

  world.registerSurfaceSpans('base_floor', [
    {
      id: 1,
      domainId: SpatialDomainId.OVERWORLD,
      floorId: 0,
      ownerId: 0,
      topY: 0,
      bottomY: -2,
      flags: SurfaceFlags.WALKABLE,
      minX: -50,
      maxX: 50,
      minZ: -50,
      maxZ: 50,
    },
  ]);

  // Case A: 0.28m step (<= 0.30m) with clear headroom -> MUST climb onto y = 0.28m
  world.registerCollider({
    id: 'low_step_28cm',
    kind: 'aabb',
    floorId: 0,
    surfaceFlags: SurfaceFlags.WALKABLE | SurfaceFlags.STAIRS,
    bounds: {
      min: { x: -4.0, y: 0.0, z: 1.5 },
      max: { x: -1.0, y: 0.28, z: 4.5 },
    },
  });

  const stepOkState = createCapsuleState({ position: { x: -2.5, y: 0, z: 0.6 }, floorId: 0 });
  for (let f = 0; f < 30; f++) {
    grounding.stepCharacter(stepOkState, { x: 0, y: 0, z: 3.0 }, 1 / 60, world);
  }
  assert.ok(
    Math.abs(stepOkState.position.y - 0.28) < 1e-3 && stepOkState.position.z > 1.8,
    `Expected character to climb 0.28m step onto y=0.28, got y=${stepOkState.position.y}, z=${stepOkState.position.z}`
  );
  assert.equal(stepOkState.pivotY, 0);

  // Case B: 0.45m platform (> 0.30m maxStepUp) -> MUST block climbing
  world.registerCollider({
    id: 'high_ledge_45cm',
    kind: 'aabb',
    floorId: 0,
    surfaceFlags: SurfaceFlags.WALKABLE,
    bounds: {
      min: { x: 1.0, y: 0.0, z: 1.5 },
      max: { x: 4.0, y: 0.45, z: 4.5 },
    },
  });

  const highState = createCapsuleState({ position: { x: 2.5, y: 0, z: 0.6 }, floorId: 0 });
  for (let f = 0; f < 30; f++) {
    grounding.stepCharacter(highState, { x: 0, y: 0, z: 3.0 }, 1 / 60, world);
  }
  assert.ok(
    Math.abs(highState.position.y) < 1e-3 && highState.position.z <= 1.5 - 0.30 + 0.01,
    `0.45m platform must block climbing: got y=${highState.position.y}, z=${highState.position.z}`
  );

  // Case C: 0.25m step with a low overhead beam at y = 1.75m (leaving only 1.50m < 1.75m headroom on step!) -> MUST block
  world.registerCollider({
    id: 'low_headroom_step_25cm',
    kind: 'aabb',
    floorId: 0,
    surfaceFlags: SurfaceFlags.WALKABLE,
    bounds: {
      min: { x: 6.0, y: 0.0, z: 1.5 },
      max: { x: 9.0, y: 0.25, z: 4.5 },
    },
  });
  world.registerCollider({
    id: 'low_overhead_beam',
    kind: 'aabb',
    floorId: 0,
    surfaceFlags: SurfaceFlags.NONE,
    bounds: {
      min: { x: 6.0, y: 1.75, z: 1.45 },
      max: { x: 9.0, y: 2.40, z: 4.5 },
    },
  });

  const headroomState = createCapsuleState({ position: { x: 7.5, y: 0, z: 0.6 }, floorId: 0 });
  let sawHeadroomBlock = false;
  for (let f = 0; f < 30; f++) {
    const res = grounding.stepCharacter(headroomState, { x: 0, y: 0, z: 3.0 }, 1 / 60, world);
    if (res.blockedByHeadroom) sawHeadroomBlock = true;
  }
  assert.equal(sawHeadroomBlock, true, 'Expected blockedByHeadroom telemetry on 1.50m clearance step');
  assert.ok(
    Math.abs(headroomState.position.y) < 1e-3 && headroomState.position.z <= 1.5 - 0.30 + 0.02,
    `Step with <1.75m headroom must block entry: y=${headroomState.position.y}, z=${headroomState.position.z}`
  );

  // Case D: 52-degree steep slope (> 42 deg maxSlopeDeg) blocks upward climb and slides downhill under gravity
  const pitch52 = (52 * Math.PI) / 180;
  // Rotate box around +X by -pitch52 so its top face tilts down toward -Z (normal = (0, cos(52), -sin(52)))
  const halfPitch = -pitch52 * 0.5;
  const steepQuat = { x: Math.sin(halfPitch), y: 0, z: 0, w: Math.cos(halfPitch) };
  world.registerCollider({
    id: 'steep_52deg_ramp',
    kind: 'obb',
    floorId: 0,
    surfaceFlags: SurfaceFlags.WALKABLE,
    bounds: {
      center: { x: -15.0, y: 2.0, z: 12.0 },
      halfExtents: { x: 3.0, y: 0.25, z: 4.0 },
      orientation: steepQuat,
    },
  });

  // Attempt to climb UP the 52-deg slope from its base
  const climbSteep = createCapsuleState({ position: { x: -15.0, y: 0, z: 8.5 }, floorId: 0 });
  for (let f = 0; f < 45; f++) {
    grounding.stepCharacter(climbSteep, { x: 0, y: 0, z: 4.0 }, 1 / 60, world);
  }
  assert.ok(
    climbSteep.position.y < 0.05,
    `Character must NOT climb 52-deg steep slope (>42 deg): got y=${climbSteep.position.y}`
  );

  // Drop character onto middle of 52-deg slope from above -> must refuse grounded lock and slide downhill (-Z, -Y)
  const dropOnSteep = createCapsuleState({
    position: { x: -15.0, y: 3.2, z: 12.0 },
    grounded: false,
    floorId: 0,
  });
  let sawSteepSlide = false;
  for (let f = 0; f < 90; f++) {
    const res = grounding.stepCharacter(dropOnSteep, { x: 0, y: 0, z: 0 }, 1 / 60, world);
    if (res.slidingSteepSlope || res.blockedBySteepSlope) {
      sawSteepSlide = true;
    }
  }
  assert.equal(sawSteepSlide, true, 'Character dropped onto 52-deg slope must slide tangentially downhill');
  assert.ok(
    dropOnSteep.position.z < 10.5 && dropOnSteep.position.y < 1.0,
    `Expected downhill slide in -Z/-Y off steep slope, ended at y=${dropOnSteep.position.y}, z=${dropOnSteep.position.z}`
  );

  world.dispose();
});

test('WP-03-03: 30 / 60 / 120 FPS multi-rate replay across stairs, over-bridge, under-bridge, and cliff drop yields identical floorId and landing coordinates', () => {
  const buildBridgeAndStairsWorld = () => {
    const world = new SpatialWorld();
    // Riverbank / under-bridge ground floor (floorId = 0, y = 0.0) across entire [-30..30]
    world.registerSurfaceSpans('ground_riverbank', [
      {
        id: 10,
        domainId: SpatialDomainId.OVERWORLD,
        floorId: 0,
        ownerId: 0,
        topY: 0.0,
        bottomY: -2.0,
        flags: SurfaceFlags.WALKABLE,
        minX: -30,
        maxX: 30,
        minZ: -30,
        maxZ: 30,
      },
    ]);

    // 10 ascending steps (each 0.24m high <= 0.30m maxStepUp, 0.50m deep) from z = -5.0 to z = 0.0 reaching y = 2.40m
    for (let i = 0; i < 10; i++) {
      const h = (i + 1) * 0.24;
      world.registerCollider({
        id: `up_stair_${i}`,
        kind: 'aabb',
        floorId: 1,
        surfaceFlags: SurfaceFlags.WALKABLE | SurfaceFlags.STAIRS,
        bounds: {
          min: { x: -2.0, y: 0.0, z: -5.0 + i * 0.5 },
          max: { x: 2.0, y: h, z: -5.0 + (i + 1) * 0.5 },
        },
      });
    }

    // Elevated bridge deck at y = 2.40m (bottomY = 2.15m -> 2.15m >= 1.75m clear headroom underneath!)
    // spans z in [0.0, 6.0], x in [-2.0, 2.0]
    world.registerSurfaceSpans('bridge_deck', [
      {
        id: 20,
        domainId: SpatialDomainId.OVERWORLD,
        floorId: 1,
        ownerId: 2,
        topY: 2.40,
        bottomY: 2.15,
        flags: SurfaceFlags.WALKABLE | SurfaceFlags.BRIDGE,
        minX: -2.0,
        maxX: 2.0,
        minZ: 0.0,
        maxZ: 6.0,
      },
    ]);

    // 10 descending steps (each 0.24m drop <= 0.35m maxSnapDown, 0.50m deep) from z = 6.0 to z = 11.0
    for (let i = 0; i < 10; i++) {
      const h = (9 - i) * 0.24;
      if (h <= 0) continue;
      world.registerCollider({
        id: `down_stair_${i}`,
        kind: 'aabb',
        floorId: 1,
        surfaceFlags: SurfaceFlags.WALKABLE | SurfaceFlags.STAIRS,
        bounds: {
          min: { x: -2.0, y: 0.0, z: 6.0 + i * 0.5 },
          max: { x: 2.0, y: h, z: 6.0 + (i + 1) * 0.5 },
        },
      });
    }

    return world;
  };

  const world = buildBridgeAndStairsWorld();
  const fpsList = [30, 60, 120];

  // Trajectory 1: Climb stairs -> cross bridge deck (y=2.40, floorId=1) -> descend stairs smoothly to ground (y=0, floorId=0)
  const overBridgeOutcomes = [];
  for (const fps of fpsList) {
    const grounding = new CharacterGrounding({ capsuleConfig: DEFAULT_CAPSULE_CONFIG });
    const state = createCapsuleState({ position: { x: 0, y: 0, z: -6.0 }, floorId: 0 });
    const dt = 1 / fps;
    const totalSec = 6.0; // 3.2 m/s * 6.0s = 19.2m -> ends at z = +13.2m
    const steps = Math.round(totalSec * fps);
    let midBridgeFloorId = null;
    let midBridgeY = null;
    let downhillLostGround = false;

    for (let s = 0; s < steps; s++) {
      grounding.stepCharacter(state, { x: 0, y: 0, z: 3.2 }, dt, world);
      if (Math.abs(state.position.z - 3.0) < 0.20) {
        midBridgeFloorId = state.floorId;
        midBridgeY = state.position.y;
      }
      if (state.position.z > 6.1 && state.position.z < 10.8 && !state.grounded) {
        downhillLostGround = true;
      }
    }

    assert.equal(midBridgeFloorId, 1, `Expected floorId=1 on bridge at ${fps} FPS`);
    assert.ok(Math.abs(midBridgeY - 2.40) < 1e-3, `Expected y=2.40 on bridge at ${fps} FPS, got ${midBridgeY}`);
    assert.equal(downhillLostGround, false, `Downhill stairs <=0.35m must snap without micro-hop airframes at ${fps} FPS`);
    assert.equal(state.floorId, 0, `Expected floorId=0 after descending stairs at ${fps} FPS`);
    assert.ok(Math.abs(state.position.y) < 1e-3);
    overBridgeOutcomes.push(state.position);
  }

  for (let i = 1; i < overBridgeOutcomes.length; i++) {
    const diff = Math.hypot(
      overBridgeOutcomes[i].x - overBridgeOutcomes[0].x,
      overBridgeOutcomes[i].y - overBridgeOutcomes[0].y,
      overBridgeOutcomes[i].z - overBridgeOutcomes[0].z
    );
    assert.ok(diff < 0.05, `Over-bridge 30/60/120 FPS final landing drift too large: ${diff}m`);
  }

  // Trajectory 2: Walk UNDER the bridge along x from -5.0 to +5.0 at z = 3.0, y = 0.0 (floorId = 0)
  for (const fps of fpsList) {
    const grounding = new CharacterGrounding({ capsuleConfig: DEFAULT_CAPSULE_CONFIG });
    const state = createCapsuleState({ position: { x: -5.0, y: 0, z: 3.0 }, floorId: 0 });
    const dt = 1 / fps;
    const steps = Math.round(2.5 * fps);
    for (let s = 0; s < steps; s++) {
      grounding.stepCharacter(state, { x: 4.0, y: 0, z: 0 }, dt, world);
      assert.equal(
        state.floorId,
        0,
        `Under-bridge character mis-snapped to floorId=${state.floorId} at ${fps} FPS!`
      );
      assert.ok(
        Math.abs(state.position.y) < 1e-4,
        `Under-bridge character popped up to y=${state.position.y} at ${fps} FPS!`
      );
    }
  }

  // Trajectory 3: Walk off the side of the 2.40m bridge edge (x from 0 to +5.0 at z = 3.0) -> gravity free-fall & landing
  const cliffOutcomes = [];
  for (const fps of fpsList) {
    const grounding = new CharacterGrounding({ capsuleConfig: DEFAULT_CAPSULE_CONFIG });
    const state = createCapsuleState({ position: { x: 0.0, y: 2.40, z: 3.0 }, floorId: 1 });
    const dt = 1 / fps;
    const steps = Math.round(1.5 * fps);
    let enteredFreeFall = false;
    for (let s = 0; s < steps; s++) {
      grounding.stepCharacter(state, { x: 3.2, y: 0, z: 0 }, dt, world);
      if (!state.grounded && state.verticalVelocity < -1.0) {
        enteredFreeFall = true;
      }
    }
    assert.equal(enteredFreeFall, true, `Drop >0.35m off bridge side must enter gravity free-fall at ${fps} FPS`);
    assert.equal(state.grounded, true, `Character must land on ground floor at ${fps} FPS`);
    assert.equal(state.floorId, 0);
    assert.ok(Math.abs(state.position.y) < 1e-4);
    cliffOutcomes.push(state.position);
  }

  for (let i = 1; i < cliffOutcomes.length; i++) {
    const diff = Math.hypot(
      cliffOutcomes[i].x - cliffOutcomes[0].x,
      cliffOutcomes[i].y - cliffOutcomes[0].y,
      cliffOutcomes[i].z - cliffOutcomes[0].z
    );
    assert.ok(diff < 0.03, `Cliff drop 30/60/120 FPS final landing drift exceeded 3cm: ${diff}m`);
  }

  // Sub-millisecond single-step CPU benchmark (1,000 full capsule + multi-layer grounding steps)
  const benchGrounding = new CharacterGrounding({ capsuleConfig: DEFAULT_CAPSULE_CONFIG });
  const benchState = createCapsuleState({ position: { x: 0, y: 0, z: -6.0 }, floorId: 0 });
  const t0 = performance.now();
  for (let i = 0; i < 1000; i++) {
    const vz = i % 200 < 100 ? 3.5 : -3.5;
    benchGrounding.stepCharacter(benchState, { x: 0, y: 0, z: vz }, 1 / 60, world);
  }
  const avgStepMs = (performance.now() - t0) / 1000;
  assert.ok(
    avgStepMs < 0.25,
    `Expected sub-millisecond single capsule step (<0.25ms), got ${avgStepMs.toFixed(4)}ms`
  );

  world.dispose();
});

test('WP-03-03: Pluggable zero-coupling assembly with WP-03-01 SurfaceRegistry and WP-03-02 BuildingPhysicsRegistry', async () => {
  const { SurfaceRegistry } = await import('../../../src/physics/SurfaceRegistry.js');
  const {
    BuildingPhysicsRegistry,
    compileBuildingPhysics,
  } = await import('../../../src/physics/BuildingPhysics.js');

  const surfaceRegistry = new SurfaceRegistry();
  for (const ck of ['0,0', '0,1', '1,0', '1,1']) {
    surfaceRegistry.registerChunkSurfaces(
      ck,
      [{ topY: 0.0, bottomY: -1.0, flags: SurfaceFlags.WALKABLE }],
      { domainId: SpatialDomainId.OVERWORLD }
    );
  }

  const buildingRegistry = new BuildingPhysicsRegistry();
  const tavernPhysics = compileBuildingPhysics({
    buildingId: 'rotated_tavern_01',
    position: { x: 8.0, y: 0.0, z: 8.0 },
    yawRad: Math.PI / 5,
    halfWidth: 4.2,
    halfDepth: 4.2,
    wallThicknessM: 0.24,
    groundFloorLocalY: 0.20,
    stories: 2,
    doorState: 'closed',
  });
  buildingRegistry.registerBuilding(tavernPhysics);

  // Plug both WP-03-01 and WP-03-02 registries into WP-03-03 SpatialWorld with ZERO circular imports!
  const world = new SpatialWorld();
  world.attachSurfaceProvider(surfaceRegistry);
  world.attachColliderProvider(buildingRegistry);

  const grounding = new CharacterGrounding({ capsuleConfig: DEFAULT_CAPSULE_CONFIG });
  const portal = tavernPhysics.portals.find((p) => p.floorId === 0) || tavernPhysics.portals[0];
  assert.ok(portal, 'Compiled 2-story rotated building must expose ground-floor entrance portal');
  world.setPortalDoorState(portal.id, 'closed');

  // Determine outward normal pointing away from building center (8, 8)
  const rawDx = portal.center.x - 8.0;
  const rawDz = portal.center.z - 8.0;
  const outSign = rawDx * portal.normal.x + rawDz * portal.normal.z >= 0 ? 1 : -1;
  const outNx = portal.normal.x * outSign;
  const outNz = portal.normal.z * outSign;

  const startOut = {
    x: portal.center.x + outNx * 1.8,
    y: 0.0,
    z: portal.center.z + outNz * 1.8,
  };
  const inwardVel = {
    x: -outNx * 3.5,
    y: 0,
    z: -outNz * 3.5,
  };

  const actor = createCapsuleState({ position: startOut, floorId: 0 });
  for (let f = 0; f < 40; f++) {
    grounding.stepCharacter(actor, inwardVel, 1 / 60, world);
  }
  const distClosed = Math.hypot(actor.position.x - 8.0, actor.position.z - 8.0);
  assert.ok(distClosed > 4.0, `Closed rotated BuildingPhysics door must block entry (dist=${distClosed})`);

  // Open the door via SpatialWorld -> BuildingPhysicsRegistry delegation; actor enters onto ground story (y = 0.20m) without snapping to Floor 1!
  assert.equal(world.setPortalDoorState(portal.id, 'open'), true);
  for (let f = 0; f < 45; f++) {
    grounding.stepCharacter(actor, inwardVel, 1 / 60, world);
  }
  const distOpen = Math.hypot(actor.position.x - 8.0, actor.position.z - 8.0);
  assert.ok(distOpen < 3.6, `Open rotated BuildingPhysics door must allow entry past threshold (dist=${distOpen})`);
  assert.ok(
    Math.abs(actor.position.y - 0.20) < 0.05,
    `Actor inside 2-story tavern must stay on ground story y=0.20m (never snap to 2nd floor), got y=${actor.position.y}`
  );

  world.dispose();
  buildingRegistry.dispose();
  surfaceRegistry.dispose();
});
