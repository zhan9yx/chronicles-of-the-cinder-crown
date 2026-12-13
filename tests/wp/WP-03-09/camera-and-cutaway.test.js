/**
 * @file tests/wp/WP-03-09/camera-and-cutaway.test.js
 * WP-03-09 Verification Suite:
 * - Perspective near-plane bounding sphere radius & 4-corner world math
 * - 360-degree sweep (360 angles each = 1,440 angles) around:
 *     1. Wall corners (L-corner + rotated OBB wall + doorframe pillar)
 *     2. Interior room (4 walls + ceiling + pillar)
 *     3. Under bridges (overhead deck slab + piers + riverbanks)
 *     4. Steep slopes (40 deg undulating hillside with shallow camera pitch)
 *   proving 0 solid wall penetrations and 0 near-plane 4-corner terrain penetrations
 * - Immediate inward snap + smooth exponential outward recovery (0.15s..0.25s)
 *   with physical clearance overriding composition min-distance preference
 * - Dialogue 4-candidate shot scorer (left-shoulder, right-shoulder, side-front,
 *   elevated-over-shoulder) with exact 0.45/0.15/0.20/0.15/0.05 weights,
 *   Screenshot 14 player-back occlusion regression, solid wall disqualification,
 *   >= 95% NPC face visibility across 120 feasible setups, and continuity hysteresis
 * - CutawayController multi-story visual-only room/wall/roof cutaway:
 *   strict zero collider mutation (Proxy-trapped BuildingPhysics.colliders),
 *   zero shared-material transparency contamination, 100% lossless restoration on exit,
 *   active floor tracking, and deterministic dispose()
 * - SceneRenderer3D integration hooks (`resolveCameraCollision`, `setCutawayController`,
 *   `updateCutawayForFocus`) + single final camera position commit per frame across
 *   exploration, tactical combat, transition, and action cut-in modes
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import * as THREE from 'three';

import {
  DEG_TO_RAD,
  DIALOGUE_CANDIDATE_IDS,
  DIALOGUE_SCORE_WEIGHTS,
  computeNearPlaneHalfExtents,
  computeCameraSphereRadius,
  computeNearPlanePoints,
  normalizeSolidColliders,
  minSignedDistanceToColliders,
  evaluateCameraPoseClearance,
  evaluateDialogueCandidate,
  selectDialogueCameraShot,
  CameraCollision,
} from '../../../src/physics/CameraCollision.js';
import { CutawayController, CUTAWAY_ROLES } from '../../../src/engine/CutawayController.js';
import { SceneRenderer3D, BG3CameraController } from '../../../src/engine/SceneRenderer3D.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function approxEqual(actual, expected, tol = 1e-6, msg = '') {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${msg ? `${msg}: ` : ''}expected ${actual} within ${tol} of ${expected}`
  );
}

function makeAabbCollider(id, minX, minY, minZ, maxX, maxY, maxZ, extra = {}) {
  return {
    id,
    kind: 'aabb',
    layerMask: extra.layerMask ?? 1,
    isTrigger: Boolean(extra.isTrigger),
    ownerId: extra.ownerId ?? 'world',
    floorId: extra.floorId ?? 0,
    revision: 1,
    bounds: {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    },
  };
}

function makeYawObbCollider(id, cx, cy, cz, hx, hy, hz, yawRad, extra = {}) {
  const half = yawRad * 0.5;
  return {
    id,
    kind: 'obb',
    layerMask: extra.layerMask ?? 1,
    isTrigger: Boolean(extra.isTrigger),
    ownerId: extra.ownerId ?? 'building',
    floorId: extra.floorId ?? 0,
    revision: 1,
    bounds: {
      center: { x: cx, y: cy, z: cz },
      halfExtents: { x: hx, y: hy, z: hz },
      orientation: { x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) },
    },
  };
}

function createMockWebGLRenderer(width = 1280, height = 720) {
  let pixelRatio = 1.0;
  let cssWidth = width;
  let cssHeight = height;
  return {
    domElement: {
      clientWidth: width,
      clientHeight: height,
      style: { width: '100%', height: '100%' },
      addEventListener() {},
      removeEventListener() {},
    },
    shadowMap: { enabled: false, autoUpdate: false, needsUpdate: false, type: THREE.PCFSoftShadowMap },
    info: {
      autoReset: false,
      render: { frame: 0, calls: 0, triangles: 0, points: 0, lines: 0 },
      memory: { geometries: 0, textures: 0 },
      programs: [],
      reset() {},
    },
    autoClear: true,
    outputColorSpace: THREE.SRGBColorSpace,
    toneMapping: THREE.ACESFilmicToneMapping,
    toneMappingExposure: 1.0,
    capabilities: { maxTextureSize: 4096 },
    setPixelRatio(v) { pixelRatio = v; },
    getPixelRatio() { return pixelRatio; },
    setSize(w, h) { cssWidth = w; cssHeight = h; },
    getSize(t) { return t.set(cssWidth, cssHeight); },
    getContext() { return null; },
    render() {},
    dispose() {},
  };
}

/**
 * Wraps an object graph recursively in strict Proxy traps that throw immediately
 * if ANY property is written, deleted, or defined. Proves CutawayController
 * NEVER mutates or disables physical colliders!
 */
function trapImmutableDeep(obj, label = 'collider') {
  if (!obj || typeof obj !== 'object') return obj;
  return new Proxy(obj, {
    get(target, prop, receiver) {
      const val = Reflect.get(target, prop, receiver);
      if (val && typeof val === 'object') {
        return trapImmutableDeep(val, `${label}.${String(prop)}`);
      }
      return val;
    },
    set(_target, prop) {
      throw new Error(`RED LINE VIOLATION: CutawayController mutated ${label}.${String(prop)}!`);
    },
    deleteProperty(_target, prop) {
      throw new Error(`RED LINE VIOLATION: CutawayController deleted ${label}.${String(prop)}!`);
    },
    defineProperty(_target, prop) {
      throw new Error(`RED LINE VIOLATION: CutawayController defined ${label}.${String(prop)}!`);
    },
  });
}

// ============================================================================
// 1. Exact Perspective Near-Plane Bounding Sphere Radius & 4-Corner Geometry
// ============================================================================

test('WP-03-09: exact perspective near-plane bounding sphere radius & 4-corner points', () => {
  const cases = [
    { near: 0.35, fovDeg: 36, aspect: 16 / 9 },
    { near: 0.25, fovDeg: 60, aspect: 4 / 3 },
    { near: 0.50, fovDeg: 29, aspect: 21 / 9 },
  ];

  for (const c of cases) {
    const fovRad = c.fovDeg * DEG_TO_RAD;
    const expectedHalfH = c.near * Math.tan(fovRad * 0.5);
    const expectedHalfW = expectedHalfH * c.aspect;
    const expectedRadius = Math.hypot(expectedHalfW, expectedHalfH) + 0.03;

    const ext = computeNearPlaneHalfExtents(c.near, fovRad, c.aspect);
    approxEqual(ext.halfH, expectedHalfH, 1e-12, 'halfH');
    approxEqual(ext.halfW, expectedHalfW, 1e-12, 'halfW');

    const radius = computeCameraSphereRadius(c.near, fovRad, c.aspect);
    approxEqual(radius, expectedRadius, 1e-12, 'cameraRadius');

    const camPos = { x: 4, y: 3, z: 7 };
    const lookTarget = { x: 1, y: 1.5, z: 2 };
    const np = computeNearPlanePoints(camPos, lookTarget, { near: c.near, fovRad, aspect: c.aspect });
    assert.equal(np.corners.length, 4);
    assert.equal(np.allPoints.length, 5);

    // Near-plane center must sit at exact distance `near` from camPos along `forward`
    const centerDist = Math.hypot(
      np.center.x - camPos.x,
      np.center.y - camPos.y,
      np.center.z - camPos.z
    );
    approxEqual(centerDist, c.near, 1e-9, 'near-plane center distance');

    // Every corner must sit at exact half-diagonal distance from near-plane center, strictly < cameraRadius
    for (const corner of np.corners) {
      const diag = Math.hypot(
        corner.x - np.center.x,
        corner.y - np.center.y,
        corner.z - np.center.z
      );
      approxEqual(diag, Math.hypot(expectedHalfW, expectedHalfH), 1e-9, 'corner half-diagonal');
      assert.ok(diag < radius, 'cameraRadius includes +0.03m safety margin beyond near-plane diagonal');
    }
  }
});

// ============================================================================
// 2. 360-Degree Sweep (360 Angles EACH!) across Wall Corners, Interior Rooms,
//    Under Bridges, and Steep Slopes -> 0 Wall & 0 Terrain Near-Plane Penetrations
// ============================================================================

test('WP-03-09: 360-degree sweep across wall corners, interior rooms, under bridges, and steep slopes yields 0 solid wall and 0 near-plane 4-corner terrain penetrations', () => {
  const cameraParams = { near: 0.35, fovDeg: 40, aspect: 16 / 9 };

  const verify360Sweep = ({ name, target, desiredDist, pitchDeg, colliders, terrainSampler, spatialWorld }) => {
    const normalized = normalizeSolidColliders(colliders);
    const solver = new CameraCollision({
      spatialWorld: spatialWorld || {
        queryCollidersInAabb: () => colliders,
        sampleTerrainHeight: terrainSampler,
      },
      near: cameraParams.near,
      fovDeg: cameraParams.fovDeg,
      aspect: cameraParams.aspect,
    });

    let solidWallPenetrations = 0;
    let nearPlaneWallPenetrations = 0;
    let terrainPenetrations = 0;
    let nearPlaneTerrainPenetrations = 0;
    let collisionHitCount = 0;

    const pitchRad = pitchDeg * DEG_TO_RAD;
    const cosP = Math.cos(pitchRad);
    const sinP = Math.sin(pitchRad);

    for (let deg = 0; deg < 360; deg += 1) {
      const yaw = deg * DEG_TO_RAD;
      const desired = {
        x: target.x + Math.sin(yaw) * desiredDist * cosP,
        y: target.y + desiredDist * sinP,
        z: target.z + Math.cos(yaw) * desiredDist * cosP,
      };

      const res = solver.resolve(target, desired, { immediate: true, dt: 1 / 60 });
      if (res.collided) collisionHitCount += 1;

      const camPos = res.position;
      const np = computeNearPlanePoints(camPos, target, cameraParams, 0);

      // Independent verification: camera center & ALL 5 near-plane points strictly outside EVERY solid wall!
      if (normalized.length > 0) {
        const camWallDist = minSignedDistanceToColliders(camPos, normalized).signedDistance;
        if (camWallDist <= 0) solidWallPenetrations += 1;

        for (const pt of np.allPoints) {
          const ptWallDist = minSignedDistanceToColliders(pt, normalized).signedDistance;
          if (ptWallDist <= 0) {
            nearPlaneWallPenetrations += 1;
            break;
          }
        }
      }

      // Independent verification: camera center & ALL 5 near-plane points strictly above terrain!
      if (terrainSampler) {
        const camGround = terrainSampler(camPos.x, camPos.z);
        if (camPos.y <= camGround) terrainPenetrations += 1;

        for (const pt of np.allPoints) {
          const ptGround = terrainSampler(pt.x, pt.z);
          if (pt.y <= ptGround) {
            nearPlaneTerrainPenetrations += 1;
            break;
          }
        }
      }
    }

    assert.equal(solidWallPenetrations, 0, `${name}: expected 0 solid wall penetrations across 360 deg`);
    assert.equal(nearPlaneWallPenetrations, 0, `${name}: expected 0 near-plane wall penetrations across 360 deg`);
    assert.equal(terrainPenetrations, 0, `${name}: expected 0 camera terrain penetrations across 360 deg`);
    assert.equal(
      nearPlaneTerrainPenetrations,
      0,
      `${name}: expected 0 near-plane 4-corner terrain penetrations across 360 deg`
    );
    assert.ok(collisionHitCount > 0, `${name}: test scene must exercise actual collisions (${collisionHitCount})`);
  };

  // Scene 1: Wall corners (L-shaped walls + 35-deg rotated OBB wall + doorframe pillar + trigger ignored)
  verify360Sweep({
    name: 'Wall Corners',
    target: { x: 0.9, y: 1.55, z: 0.9 },
    desiredDist: 6.5,
    pitchDeg: 28,
    terrainSampler: () => 0,
    colliders: [
      makeAabbCollider('wall_west', -0.4, 0, -5, 0.0, 4.5, 5),
      makeAabbCollider('wall_north', -0.4, 0, -0.4, 5, 4.5, 0.0),
      makeYawObbCollider('angled_buttress', 3.4, 2.0, 2.2, 0.35, 2.0, 1.8, 35 * DEG_TO_RAD),
      makeAabbCollider('doorframe_post', 2.2, 0, -1.8, 2.55, 3.0, -1.45),
      // Trigger volume right around character MUST be ignored by camera collision
      makeAabbCollider('zone_trigger', -2, 0, -2, 2, 3, 2, { isTrigger: true }),
    ],
  });

  // Scene 2: Interior room (6m x 6m x 3.2m room with 4 walls, ceiling, interior pillar & doorframe)
  verify360Sweep({
    name: 'Interior Room',
    target: { x: 0.6, y: 1.55, z: -0.5 },
    desiredDist: 8.0,
    pitchDeg: 32,
    terrainSampler: () => 0,
    colliders: [
      makeAabbCollider('room_wall_n', -3.3, 0, -3.3, 3.3, 3.4, -3.0),
      makeAabbCollider('room_wall_s', -3.3, 0, 3.0, 3.3, 3.4, 3.3),
      makeAabbCollider('room_wall_w', -3.3, 0, -3.3, -3.0, 3.4, 3.3),
      makeAabbCollider('room_wall_e', 3.0, 0, -3.3, 3.3, 3.4, 3.3),
      makeAabbCollider('room_ceiling', -3.3, 3.15, -3.3, 3.3, 3.55, 3.3),
      makeAabbCollider('center_pillar', -1.4, 0, 0.8, -0.8, 3.2, 1.4),
    ],
  });

  // Scene 3: Under bridges (overhead deck slab + piers + sloped riverbanks)
  verify360Sweep({
    name: 'Under Bridge',
    target: { x: 0, y: 1.55, z: 0 },
    desiredDist: 8.0,
    pitchDeg: 40,
    terrainSampler: (x, z) => Math.max(0, (Math.abs(x) - 3.5) * 0.45) + 0.08 * Math.sin(z * 0.6),
    colliders: [
      makeAabbCollider('bridge_deck', -6.0, 2.65, -2.6, 6.0, 3.35, 2.6),
      makeAabbCollider('bridge_pier_w', -3.2, 0.0, -2.4, -2.4, 2.65, 2.4),
      makeAabbCollider('bridge_pier_e', 2.4, 0.0, -2.4, 3.2, 2.65, 2.4),
    ],
  });

  // Scene 4: Steep undulating 40-degree slope (shallow 22 deg pitch drives desired deep underground uphill!)
  const steepSlopeTerrain = (x, z) => 0.84 * x + 0.35 * Math.sin(z * 0.7) + 0.2 * Math.cos(x * 0.4);
  const slopeFeetY = steepSlopeTerrain(0, 0);
  verify360Sweep({
    name: 'Steep Slope',
    target: { x: 0, y: slopeFeetY + 1.55, z: 0 },
    desiredDist: 6.5,
    pitchDeg: 22,
    terrainSampler: steepSlopeTerrain,
    colliders: [],
  });
});

// ============================================================================
// 3. Injectable `spatialWorld.sweepSphere`, Immediate Inward Snap, Damped Outward
//    Recovery (0.15s..0.25s), and Physical Clearance Overriding Composition Min-Distance
// ============================================================================

test('WP-03-09: immediate inward snap on wall hit, smooth 0.15s..0.25s outward recovery, injectable sweepSphere, and physical clearance overriding composition minDistance', () => {
  let wallActive = false;
  let sweepCalls = 0;

  // Wall sits at z = 1.6m (character eye target at origin, camera desired at z = 8.0m -> far past wall!)
  const wallCollider = makeAabbCollider('sudden_wall', -5, 0, 1.6, 5, 4, 2.2);
  const injectableSpatialWorld = {
    sweepSphere(from, to, radius) {
      sweepCalls += 1;
      if (!wallActive) return null;
      // Analytic hit along +Z: sphere of radius `radius` first touches z = 1.6 at center z = 1.6 - radius
      const total = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
      const hitDist = Math.max(0, 1.6 - from.z - radius);
      if (hitDist < total) {
        return {
          distance: hitDist,
          toi: hitDist / total,
          point: { x: from.x, y: from.y, z: 1.6 },
          normal: { x: 0, y: 0, z: -1 },
          colliderId: 'sudden_wall',
          startedPenetrating: hitDist <= 0,
        };
      }
      return null;
    },
    queryCollidersInAabb: () => (wallActive ? [wallCollider] : []),
    sampleTerrainHeight: () => 0,
  };

  const solver = new CameraCollision({
    spatialWorld: injectableSpatialWorld,
    near: 0.35,
    fovDeg: 36,
    aspect: 16 / 9,
    recoveryTau: 0.20,
  });

  const target = { x: 0, y: 1.55, z: 0 };
  const desired = { x: 0, y: 1.55, z: 8.0 }; // composition minDistance might be 6.5m!

  // Frame 0: open air -> full 8.0m arm length
  const openRes = solver.resolve(target, desired, { dt: 1 / 60 });
  assert.equal(openRes.collided, false);
  approxEqual(openRes.appliedDistance, 8.0, 1e-6);
  assert.equal(sweepCalls, 1);

  // Frame 1: wall suddenly slides in at z = 1.6m -> MUST snap inward IMMEDIATELY in 1 frame
  // Physical clearance (< 1.3m) MUST override composition minDistance (6.5m)!
  wallActive = true;
  const snapRes = solver.resolve(target, desired, { dt: 1 / 60 });
  assert.equal(snapRes.collided, true);
  assert.equal(snapRes.snappedInward, true);
  const expectedSafe = Math.max(0, 1.6 - snapRes.cameraRadius - 0.08);
  assert.ok(
    snapRes.appliedDistance <= expectedSafe + 1e-4,
    `Expected immediate inward snap <= ${expectedSafe}, got ${snapRes.appliedDistance}`
  );
  assert.ok(snapRes.appliedDistance < 1.35, 'Physical clearance strictly overrides 6.5m composition minDistance');
  assert.ok(snapRes.position.z < 1.6 - snapRes.cameraRadius, 'Camera sphere stays strictly clear of wall');

  // Frame 2+: wall clears -> MUST recover outward smoothly with exponential damping (tau = 0.20s in [0.15..0.25])
  wallActive = false;
  const startDist = snapRes.appliedDistance;
  const after1Frame = solver.resolve(target, desired, { dt: 1 / 60 });
  assert.equal(after1Frame.recoveringOutward, true);
  assert.ok(after1Frame.appliedDistance > startDist, 'Distance begins recovering outward');
  assert.ok(after1Frame.appliedDistance < 2.2, 'Outward recovery must NOT teleport immediately back to 8.0m');

  // Step exactly to t = recoveryTau (0.20s -> 12 frames at 60Hz total; already ran 1 frame, run 11 more)
  let prevDist = after1Frame.appliedDistance;
  for (let i = 0; i < 11; i += 1) {
    const r = solver.resolve(target, desired, { dt: 1 / 60 });
    assert.ok(r.appliedDistance > prevDist, `Frame ${i + 2} must recover monotonically`);
    prevDist = r.appliedDistance;
  }
  const progressAtTau = (prevDist - startDist) / (8.0 - startDist);
  // Theoretical 1 - e^(-1) = 0.6321; allow tiny discrete tolerance
  approxEqual(progressAtTau, 1 - Math.exp(-1), 0.025, 'Exponential recovery at t = tau (0.20s)');

  // Continue recovering for 1.5s -> settles cleanly at 8.0m
  let settled = prevDist;
  for (let i = 0; i < 90; i += 1) {
    settled = solver.resolve(target, desired, { dt: 1 / 60 }).appliedDistance;
  }
  approxEqual(settled, 8.0, 0.01, 'Fully recovers to desired 8.0m');
});

// ============================================================================
// 4. Dialogue 4-Candidate Shot Scorer: Exact Weights, Disqualification,
//    Screenshot 14 Player-Back Regression, >= 95% Visibility, & Continuity
// ============================================================================

test('WP-03-09: dialogue 4-candidate shot scorer uses exact weights, disqualifies solid wall penetrations, defeats Screenshot 14 occlusion, achieves >= 95% NPC face visibility, and preserves continuity', () => {
  // Verify exact canonical weight constants
  assert.deepEqual(DIALOGUE_CANDIDATE_IDS, [
    'left_shoulder',
    'right_shoulder',
    'side_front',
    'elevated_over_shoulder',
  ]);
  assert.equal(DIALOGUE_SCORE_WEIGHTS.npcFaceVisibility, 0.45);
  assert.equal(DIALOGUE_SCORE_WEIGHTS.playerFaceVisibility, 0.15);
  assert.equal(DIALOGUE_SCORE_WEIGHTS.compositionQuality, 0.20);
  assert.equal(DIALOGUE_SCORE_WEIGHTS.cameraClearance, 0.15);
  assert.equal(DIALOGUE_SCORE_WEIGHTS.continuity, 0.05);

  const npc = { position: { x: 0, y: 0, z: 0 }, eyeHeight: 1.52 };
  const player = { position: { x: 0, y: 0, z: 2.2 }, eyeHeight: 1.54, bodyRadius: 0.36, height: 1.75 };

  // A. Screenshot 14 regression: camera dead-center behind player's back -> player torso/head blocks NPC face!
  const naiveBackShot = evaluateDialogueCandidate(
    {
      id: 'naive_behind_back',
      position: { x: 0, y: 1.52, z: 3.3 }, // straight behind player looking through player's head/back!
      lookAt: { x: 0, y: 1.52, z: 0 },
    },
    {
      npcPos: npc.position,
      npcFace: { x: 0, y: 1.52, z: 0 },
      npcFacingDirXZ: { x: 0, y: 0, z: 1 },
      npcBodyRadius: 0.34,
      npcHeight: 1.72,
      playerPos: player.position,
      playerFace: { x: 0, y: 1.54, z: 2.2 },
      playerFacingDirXZ: { x: 0, y: 0, z: -1 },
      playerBodyRadius: 0.36,
      playerHeight: 1.75,
      foregroundOccluders: [],
      cameraParams: { near: 0.35, fovRad: 29 * DEG_TO_RAD, aspect: 16 / 9 },
      cameraRadius: computeCameraSphereRadius(0.35, 29 * DEG_TO_RAD, 16 / 9),
      colliders: [],
      spatialWorld: null,
      terrainSampler: () => 0,
      blockerMask: 0xffffffff,
      previousShot: null,
    }
  );
  assert.equal(
    naiveBackShot.breakdown.npcFaceVisibility,
    0,
    'Screenshot 14: naive behind-player-back shot must detect 0% NPC face visibility'
  );

  // B. Open scene: all 4 candidates generated, exact weighted formula verified, NPC face 100% visible
  const openShot = selectDialogueCameraShot({ npc, player, terrainHeightSampler: () => 0 });
  assert.equal(openShot.candidates.length, 4);
  assert.deepEqual(
    openShot.candidates.map((c) => c.id),
    DIALOGUE_CANDIDATE_IDS
  );
  assert.equal(openShot.selected.disqualified, false);
  assert.equal(openShot.selected.breakdown.npcFaceVisibility, 1.0);

  for (const c of openShot.candidates) {
    assert.equal(c.disqualified, false);
    const b = c.breakdown;
    const expectedScore =
      b.npcFaceVisibility * 0.45 +
      b.playerFaceVisibility * 0.15 +
      b.compositionQuality * 0.20 +
      b.cameraClearance * 0.15 +
      b.continuity * 0.05;
    approxEqual(c.score, expectedScore, 1e-12, `exact weighted formula for ${c.id}`);
  }

  // C. Solid wall blocking right_shoulder -> right_shoulder MUST be immediately disqualified!
  const rightWall = makeAabbCollider('right_wall', 0.45, 0, -1.0, 2.5, 4.0, 5.0);
  const rightBlockedShot = selectDialogueCameraShot({
    npc,
    player,
    colliders: [rightWall],
    terrainHeightSampler: () => 0,
  });
  const rightCand = rightBlockedShot.candidates.find((c) => c.id === 'right_shoulder');
  assert.equal(rightCand.disqualified, true, 'Wall-penetrating right_shoulder MUST be immediately disqualified');
  assert.equal(rightCand.score, -Infinity);
  assert.notEqual(rightBlockedShot.selected.id, 'right_shoulder');
  assert.equal(rightBlockedShot.selected.breakdown.npcFaceVisibility, 1.0);

  // D. Narrow corridor (walls on BOTH left and right at x = +/-0.55m) -> picks elevated_over_shoulder!
  const narrowCorridorWalls = [
    makeAabbCollider('corridor_left', -2.5, 0, -2, -0.55, 4.0, 6),
    makeAabbCollider('corridor_right', 0.55, 0, -2, 2.5, 4.0, 6),
  ];
  const corridorShot = selectDialogueCameraShot({
    npc,
    player,
    colliders: narrowCorridorWalls,
    terrainHeightSampler: () => 0,
  });
  assert.equal(corridorShot.selected.id, 'elevated_over_shoulder');
  assert.equal(corridorShot.selected.disqualified, false);
  assert.equal(corridorShot.selected.breakdown.npcFaceVisibility, 1.0);

  // E. Solid wall right behind player's back (z >= 2.55m) -> all 3 over-shoulder shots disqualified, picks side_front!
  const backWall = makeAabbCollider('back_wall', -4, 0, 2.55, 4, 4.0, 5.0);
  const backBlockedShot = selectDialogueCameraShot({
    npc,
    player,
    colliders: [backWall],
    terrainHeightSampler: () => 0,
  });
  assert.equal(backBlockedShot.selected.id, 'side_front');
  assert.equal(backBlockedShot.selected.disqualified, false);
  assert.equal(backBlockedShot.selected.breakdown.npcFaceVisibility, 1.0);

  // F. Continuity hysteresis prevents jump-cuts when current shot remains unobstructed,
  //    and switches immediately when an obstacle blocks the current shot!
  const solver = new CameraCollision({ terrainHeightSampler: () => 0 });
  // Place wide flank walls far enough to keep left/right shoulder open while testing deterministic switch
  const flankWalls = [
    makeAabbCollider('flank_r', 1.35, 0, -0.5, 3.0, 4.0, 2.2),
    makeAabbCollider('flank_l', -3.0, 0, -0.5, -1.35, 4.0, 2.2),
  ];
  const turn1 = solver.selectDialogueShot({
    npc,
    player,
    colliders: flankWalls,
    previousShot: { id: 'left_shoulder', position: { x: -0.78, y: 1.62, z: 3.12 } },
  });
  const lockedId = turn1.selected.id;
  assert.equal(lockedId, 'left_shoulder', 'Continuity keeps left_shoulder when unobstructed');

  // Slightly perturb player position without causing occlusion -> continuity keeps locked shot (zero jump cut!)
  const turn2 = solver.selectDialogueShot({
    npc,
    player: { position: { x: 0.05, y: 0, z: 2.22 }, eyeHeight: 1.54 },
    colliders: flankWalls,
  });
  assert.equal(turn2.selected.id, lockedId, 'Continuity must prevent jump-cut across consecutive dialogue turns');

  // Now drop a solid wall directly onto the locked camera position -> MUST disqualify & switch immediately!
  const blockingWall = makeAabbCollider(
    'dynamic_blocker',
    turn2.selected.position.x - 0.6,
    0,
    turn2.selected.position.z - 0.6,
    turn2.selected.position.x + 0.6,
    4.0,
    turn2.selected.position.z + 0.6
  );
  const turn3 = solver.selectDialogueShot({
    npc,
    player: { position: { x: 0.05, y: 0, z: 2.22 }, eyeHeight: 1.54 },
    colliders: [...flankWalls, blockingWall],
  });
  assert.notEqual(turn3.selected.id, lockedId, 'Must switch away immediately when current shot is wall-penetrated');
  assert.equal(turn3.selected.disqualified, false);
  assert.ok(turn3.selected.breakdown.npcFaceVisibility >= 0.95);

  // G. 120 Feasible Dialogue Setups Benchmark -> MUST achieve >= 95% NPC face visibility & 0 wall penetrations!
  let totalVisibility = 0;
  let clearFaceShots = 0;
  let wallPenetrations = 0;
  const totalScenarios = 120;

  for (let i = 0; i < totalScenarios; i += 1) {
    const angle = (i / totalScenarios) * Math.PI * 2;
    const sep = 1.6 + (i % 5) * 0.35; // 1.6m .. 3.0m
    const scenarioType = i % 6;

    const nPos = { x: 0, y: 0, z: 0 };
    const pPos = { x: Math.sin(angle) * sep, y: 0, z: Math.cos(angle) * sep };
    const toPX = Math.sin(angle);
    const toPZ = Math.cos(angle);
    const rightX = toPZ;
    const rightZ = -toPX;

    const colliders = [];
    const foregroundOccluders = [];

    if (scenarioType === 1) {
      // Wall on right side (OBB aligned with dialogue axis)
      colliders.push(
        makeYawObbCollider(
          's_right_wall',
          rightX * 1.15 + toPX * (sep * 0.6),
          2.0,
          rightZ * 1.15 + toPZ * (sep * 0.6),
          0.3,
          2.0,
          3.5,
          angle
        )
      );
    } else if (scenarioType === 2) {
      // Wall on left side
      colliders.push(
        makeYawObbCollider(
          's_left_wall',
          -rightX * 1.15 + toPX * (sep * 0.6),
          2.0,
          -rightZ * 1.15 + toPZ * (sep * 0.6),
          0.3,
          2.0,
          3.5,
          angle
        )
      );
    } else if (scenarioType === 3) {
      // Wall behind player
      colliders.push(
        makeYawObbCollider(
          's_back_wall',
          toPX * (sep + 0.75),
          2.0,
          toPZ * (sep + 0.75),
          3.5,
          2.0,
          0.3,
          angle
        )
      );
    } else if (scenarioType === 4) {
      // Narrow hallway on both sides (leaves elevated_over_shoulder open)
      colliders.push(
        makeYawObbCollider('s_hall_r', rightX * 1.05 + toPX * (sep * 0.5), 2.0, rightZ * 1.05 + toPZ * (sep * 0.5), 0.25, 2.0, 4.0, angle),
        makeYawObbCollider('s_hall_l', -rightX * 1.05 + toPX * (sep * 0.5), 2.0, -rightZ * 1.05 + toPZ * (sep * 0.5), 0.25, 2.0, 4.0, angle)
      );
    } else if (scenarioType === 5) {
      // Foreground bystander blocking right shoulder (Screenshot 07 regression)
      foregroundOccluders.push({
        position: {
          x: toPX * (sep * 0.55) + rightX * 0.42,
          y: 0,
          z: toPZ * (sep * 0.55) + rightZ * 0.42,
        },
        radius: 0.35,
        height: 1.75,
      });
    }

    const res = selectDialogueCameraShot({
      npc: { position: nPos },
      player: { position: pPos },
      colliders,
      foregroundOccluders,
      terrainHeightSampler: () => 0,
    });

    const vis = res.selected.breakdown.npcFaceVisibility;
    totalVisibility += vis;
    if (vis >= 0.95) clearFaceShots += 1;

    const normCols = normalizeSolidColliders(colliders);
    if (normCols.length > 0) {
      const dist = minSignedDistanceToColliders(res.selected.position, normCols).signedDistance;
      if (dist <= 0) wallPenetrations += 1;
    }
  }

  const avgVisibility = totalVisibility / totalScenarios;
  const passRate = clearFaceShots / totalScenarios;
  assert.equal(wallPenetrations, 0, 'Dialogue shots must have 0 wall penetrations across all 120 setups');
  assert.ok(
    avgVisibility >= 0.95 && passRate >= 0.95,
    `Expected >= 95% NPC face visibility across feasible setups, got avg=${(avgVisibility * 100).toFixed(1)}%, passRate=${(passRate * 100).toFixed(1)}%`
  );
});

// ============================================================================
// 5. CutawayController: Visual-Only Multi-Story Cutaway, ZERO Collider Mutation,
//    Zero Shared-Material Contamination, 100% Lossless Restoration, & dispose()
// ============================================================================

test('WP-03-09: CutawayController cuts away visual room/upper-floor/roof meshes only, NEVER mutates physical colliders, preserves shared materials, and restores 100% losslessly on exit and dispose', () => {
  // Real Three.js shared material used by BOTH a building wall AND an exterior monument outside!
  const sharedStoneMat = new THREE.MeshStandardMaterial({
    color: 0x8b8680,
    opacity: 1.0,
    transparent: false,
    depthWrite: true,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x6b3a2e,
    opacity: 0.95,
    transparent: false,
    depthWrite: true,
  });
  const upperFloorMatA = new THREE.MeshStandardMaterial({ color: 0x998877, opacity: 1.0, transparent: false, depthWrite: true });
  const upperFloorMatB = new THREE.MeshStandardMaterial({ color: 0x554433, opacity: 0.9, transparent: true, depthWrite: false });
  const floorSlabMat = new THREE.MeshStandardMaterial({ color: 0x444444, opacity: 1.0, transparent: false, depthWrite: true });

  const makeMesh = (name, mat, castShadow = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat);
    m.name = name;
    m.visible = true;
    m.castShadow = castShadow;
    return m;
  };

  const outsideMonument = makeMesh('outside_monument_sharing_mat', sharedStoneMat, true);
  const f0FrontWall = makeMesh('bldg_f0_wall_south', sharedStoneMat, true);
  const f0BackWall = makeMesh('bldg_f0_wall_north', sharedStoneMat, true);
  const f0FloorSlab = makeMesh('bldg_f0_floor', floorSlabMat, false);
  const f1Wall = makeMesh('bldg_f1_wall', [upperFloorMatA, upperFloorMatB], true);
  const f1FloorSlab = makeMesh('bldg_f1_floor', floorSlabMat, false);
  const f2Wall = makeMesh('bldg_f2_wall', sharedStoneMat, true);
  const roofMesh = makeMesh('bldg_roof', roofMat, true);

  // Plain non-Three.js visual handle (e.g. instanced proxy / custom renderable handle)
  const plainHandle = {
    id: 'bldg_f2_eave',
    visible: true,
    castShadow: true,
    opacity: 1.0,
    transparent: false,
    depthWrite: true,
    fadeFactor: 0,
  };

  // Physical BuildingPhysics.colliders wrapped in STRICT IMMUTABILITY PROXY TRAP!
  const rawColliders = [
    makeAabbCollider('phys_f0_wall_s', -4, 0, 3.8, 4, 3, 4.2),
    makeAabbCollider('phys_f0_wall_n', -4, 0, -4.2, 4, 3, -3.8),
    makeAabbCollider('phys_f1_wall', -4, 3, -4.2, 4, 6, 4.2),
    makeAabbCollider('phys_roof', -4.2, 9, -4.2, 4.2, 10.5, 4.2),
  ];
  const colliderSnapshotBefore = JSON.stringify(rawColliders);
  const trappedColliders = trapImmutableDeep(rawColliders, 'BuildingPhysics.colliders');

  const cutaway = new CutawayController({
    targetCutawayOpacity: 0.05,
    hideWhenFaded: true,
  });

  cutaway.registerBuilding({
    buildingId: 'tavern_1',
    colliders: trappedColliders, // Passed in BuildingPhysics shape -> MUST BE IGNORED & NEVER MUTATED!
    rooms: [
      {
        roomId: 101,
        floorId: 0,
        bounds: { min: { x: -4, y: 0, z: -4 }, max: { x: 4, y: 3, z: 4 } },
        roofIds: ['roof_main'],
        wallIds: ['f0_front', 'f0_back'],
        adjacentPortals: ['door_south'],
      },
      {
        roomId: 201,
        floorId: 1,
        bounds: { min: { x: -4, y: 3, z: -4 }, max: { x: 4, y: 6, z: 4 } },
        roofIds: ['roof_main'],
        wallIds: ['f1_wall'],
        adjacentPortals: ['stairs_1_2'],
      },
    ],
    renderables: [
      { id: 'f0_front', handle: f0FrontWall, floorId: 0, role: CUTAWAY_ROLES.EXTERIOR_WALL, outwardNormal: { x: 0, z: 1 } },
      { id: 'f0_back', handle: f0BackWall, floorId: 0, role: CUTAWAY_ROLES.EXTERIOR_WALL, outwardNormal: { x: 0, z: -1 } },
      { id: 'f0_floor', handle: f0FloorSlab, floorId: 0, role: CUTAWAY_ROLES.FLOOR },
      { id: 'f1_wall', handle: f1Wall, floorId: 1, role: CUTAWAY_ROLES.EXTERIOR_WALL, outwardNormal: { x: 0, z: 1 } },
      { id: 'f1_floor', handle: f1FloorSlab, floorId: 1, role: CUTAWAY_ROLES.FLOOR },
      { id: 'f2_wall', handle: f2Wall, floorId: 2, role: CUTAWAY_ROLES.UPPER_FLOOR },
      { id: 'f2_eave', handle: plainHandle, floorId: 2, role: CUTAWAY_ROLES.ROOF },
      { id: 'roof_main', handle: roofMesh, floorId: 2, role: CUTAWAY_ROLES.ROOF },
    ],
  });

  const southCamera = { x: 0, y: 6, z: 12 }; // Camera sits on +Z (south) side looking toward building

  // 1. Enter Floor 0 interior -> roof, Floor 1, Floor 2, and south (camera-facing) wall cut away;
  //    Floor 0 floor slab & north (rear backdrop) wall stay 100% solid!
  const rFloor0 = cutaway.update({ x: 0, y: 1.0, z: 0 }, southCamera, { immediate: true });
  assert.equal(rFloor0.insideRoom, true);
  assert.equal(rFloor0.activeFloorId, 0);
  assert.equal(rFloor0.activeRoomId, '101');
  assert.equal(rFloor0.colliderMutationCount, 0);

  assert.equal(cutaway.isHandleCutAway('roof_main'), true);
  assert.equal(cutaway.isHandleCutAway('f2_wall'), true);
  assert.equal(cutaway.isHandleCutAway('f2_eave'), true);
  assert.equal(cutaway.isHandleCutAway('f1_wall'), true);
  assert.equal(cutaway.isHandleCutAway('f1_floor'), true);
  assert.equal(cutaway.isHandleCutAway('f0_front'), true);
  assert.equal(cutaway.isHandleCutAway('f0_back'), false, 'Rear backdrop wall must remain 100% opaque');
  assert.equal(cutaway.isHandleCutAway('f0_floor'), false, 'Underfoot floor slab must never cut away');

  // Verify visual hide & fade applied cleanly
  assert.equal(roofMesh.visible, false);
  assert.equal(f0FrontWall.visible, false);
  assert.equal(f0FrontWall.castShadow, false);
  assert.equal(plainHandle.visible, false);
  assert.equal(plainHandle.fadeFactor, 1);

  // CRITICAL: Shared material on exterior monument MUST NOT be polluted with transparent/opacity changes!
  assert.strictEqual(outsideMonument.material, sharedStoneMat);
  assert.equal(sharedStoneMat.transparent, false, 'Shared original material must not be polluted');
  assert.equal(sharedStoneMat.depthWrite, true);
  assert.equal(sharedStoneMat.opacity, 1.0);
  assert.equal(f0BackWall.visible, true);
  assert.strictEqual(f0BackWall.material, sharedStoneMat);

  // 2. Climb stairs to Floor 1 -> Floor 0 front wall restores, Floor 1 floor slab stays solid, Floor 2 & roof stay hidden!
  const rFloor1 = cutaway.update({ x: 0, y: 4.0, z: 0 }, southCamera, { immediate: true });
  assert.equal(rFloor1.insideRoom, true);
  assert.equal(rFloor1.activeFloorId, 1);
  assert.equal(rFloor1.activeRoomId, '201');
  assert.equal(cutaway.isHandleCutAway('f0_front'), false, 'Floor 0 wall restored when moving to Floor 1');
  assert.equal(f0FrontWall.visible, true);
  assert.strictEqual(f0FrontWall.material, sharedStoneMat);
  assert.equal(cutaway.isHandleCutAway('f1_floor'), false, 'Floor 1 slab is now underfoot -> restored solid!');
  assert.equal(f1FloorSlab.visible, true);
  assert.equal(cutaway.isHandleCutAway('f2_wall'), true);
  assert.equal(cutaway.isHandleCutAway('roof_main'), true);

  // 3. Exit building smoothly over frames -> EVERY single mesh restores 100% of original state with ZERO leaks!
  let exitRes;
  for (let i = 0; i < 60; i += 1) {
    exitRes = cutaway.update({ x: 0, y: 1.0, z: 9.0 }, southCamera, { dt: 1 / 30 });
  }
  assert.equal(exitRes.insideRoom, false);
  assert.equal(exitRes.activeCutawayCount, 0);
  assert.equal(cutaway.getActiveRoomId(), null);

  // Verify 100% lossless restoration on every mesh & handle (zero permanently vanished walls, zero material contamination!)
  for (const [m, origMat, origShadow] of [
    [f0FrontWall, sharedStoneMat, true],
    [f0BackWall, sharedStoneMat, true],
    [f0FloorSlab, floorSlabMat, false],
    [f1FloorSlab, floorSlabMat, false],
    [f2Wall, sharedStoneMat, true],
    [roofMesh, roofMat, true],
  ]) {
    assert.equal(m.visible, true, `${m.name} must be visible after leaving building`);
    assert.equal(m.castShadow, origShadow, `${m.name} castShadow must restore`);
    assert.strictEqual(m.material, origMat, `${m.name} must restore exact original material reference`);
  }

  // Verify multi-material array restoration on f1Wall
  assert.equal(f1Wall.visible, true);
  assert.equal(f1Wall.castShadow, true);
  assert.ok(Array.isArray(f1Wall.material));
  assert.strictEqual(f1Wall.material[0], upperFloorMatA);
  assert.strictEqual(f1Wall.material[1], upperFloorMatB);
  assert.equal(upperFloorMatA.transparent, false);
  assert.equal(upperFloorMatA.depthWrite, true);
  assert.equal(upperFloorMatA.opacity, 1.0);
  assert.equal(upperFloorMatB.transparent, true, 'Original transparent=true flag preserved verbatim');
  assert.equal(upperFloorMatB.depthWrite, false, 'Original depthWrite=false flag preserved verbatim');
  assert.equal(upperFloorMatB.opacity, 0.9, 'Original opacity=0.9 preserved verbatim');
  assert.equal(roofMat.opacity, 0.95);
  assert.equal(roofMat.transparent, false);
  assert.equal(roofMat.depthWrite, true);

  // Plain handle restored verbatim
  assert.equal(plainHandle.visible, true);
  assert.equal(plainHandle.castShadow, true);
  assert.equal(plainHandle.opacity, 1.0);
  assert.equal(plainHandle.transparent, false);
  assert.equal(plainHandle.depthWrite, true);
  assert.equal(plainHandle.fadeFactor, 0);

  // Zero leaked material clones
  const stateAfterExit = cutaway.getState();
  assert.ok(stateAfterExit.clonesCreated > 0);
  assert.equal(stateAfterExit.leakedClones, 0, 'All temporary cloned materials must be disposed');

  // 4. Stress 50 enter/exit cycles + mid-cutaway deterministic dispose()
  for (let cycle = 0; cycle < 50; cycle += 1) {
    cutaway.update({ x: 0, y: cycle % 2 === 0 ? 1.0 : 4.0, z: 0 }, southCamera, { immediate: true });
    cutaway.update({ x: 10, y: 1.0, z: 10 }, southCamera, { immediate: true });
  }
  assert.equal(cutaway.getState().leakedClones, 0);

  // Enter room, then call dispose() directly -> MUST restore 100% of meshes and dispose all clones!
  cutaway.update({ x: 0, y: 1.0, z: 0 }, southCamera, { immediate: true });
  assert.ok(cutaway.getState().activeCutawayCount > 0);
  cutaway.dispose();
  cutaway.dispose(); // idempotent

  assert.equal(cutaway.getState().disposed, true);
  assert.equal(cutaway.getState().activeCutawayCount, 0);
  assert.equal(cutaway.getState().leakedClones, 0);
  assert.equal(roofMesh.visible, true);
  assert.strictEqual(roofMesh.material, roofMat);
  assert.equal(f0FrontWall.visible, true);
  assert.equal(plainHandle.visible, true);

  // Final collider immutability verification
  assert.equal(
    JSON.stringify(rawColliders),
    colliderSnapshotBefore,
    'Physical colliders must remain 100% identical after cutaway & restore'
  );
});

// ============================================================================
// 6. SceneRenderer3D Hooks (`resolveCameraCollision`, `setCutawayController`,
//    `updateCutawayForFocus`) & Single Final Camera Position Commit Per Frame
// ============================================================================

test('WP-03-09: SceneRenderer3D exposes camera collision & cutaway hooks and performs strictly 1 final camera commit per frame across exploration, tactical, transition, and action cut-in modes', () => {
  const mockRenderer = createMockWebGLRenderer(1280, 720);
  const wallCollider = makeAabbCollider('sr_wall', -6, 0, 2.5, 6, 5, 3.1);
  const camCollision = new CameraCollision({
    colliders: [wallCollider],
    terrainHeightSampler: () => 0,
    near: 0.35,
    fovDeg: 36,
    aspect: 1280 / 720,
  });

  const roomCutaway = new CutawayController({ hideWhenFaded: true });
  const roofHandle = {
    visible: true,
    castShadow: true,
    opacity: 1,
    transparent: false,
    depthWrite: true,
    fadeFactor: 0,
  };
  roomCutaway.registerRoom({
    roomId: 1,
    floorId: 0,
    bounds: { min: { x: -3, y: 0, z: -3 }, max: { x: 3, y: 3, z: 3 } },
    roofIds: ['roof_1'],
    wallIds: [],
    adjacentPortals: [],
  });
  roomCutaway.registerRenderable('roof_1', roofHandle, { floorId: 0, role: CUTAWAY_ROLES.ROOF });

  const sr = new SceneRenderer3D({
    renderer: mockRenderer,
    cssWidth: 1280,
    cssHeight: 720,
    devicePixelRatio: 2,
    enableEnvironmentProbe: false,
  });

  try {
    // Verify WP-01-02 RenderBudget & WP-02-02 Camera hooks remain 100% intact
    assert.equal(sr.getRenderQualityTier(), 'standard');
    assert.equal(typeof sr.getCameraHorizontalBasis, 'function');
    assert.equal(typeof sr.setCameraProfile, 'function');
    assert.equal(typeof sr.setCameraCollisionResolver, 'function');

    // Verify WP-03-09 hooks exist and bind cleanly
    assert.equal(typeof sr.resolveCameraCollision, 'function');
    assert.equal(typeof sr.setCutawayController, 'function');
    assert.equal(typeof sr.updateCutawayForFocus, 'function');

    sr.setCameraCollision(camCollision);
    sr.setCutawayController(roomCutaway);

    // Direct resolveCameraCollision respects wall at z = 2.5m
    const directRes = sr.resolveCameraCollision(
      { x: 0, y: 1.5, z: 0 },
      { x: 0, y: 1.5, z: 8.0 },
      { immediate: true }
    );
    assert.equal(directRes.collided, true);
    assert.ok(directRes.position.z < 2.5, 'SceneRenderer3D.resolveCameraCollision prevents wall penetration');

    // Focus inside wall side -> exploration camera.update enforces collision & performs EXACTLY 1 commit/frame
    sr.cameraController.focusOn({ x: 0, y: 1.5, z: 0 }, { yaw: 0, pitch: 24 * DEG_TO_RAD, distance: 10, immediate: true });
    assert.ok(sr.camera.position.z < 2.5, 'Exploration camera obeys attached CameraCollision');

    sr.update(1 / 60);
    assert.equal(sr.getLastFrameCameraCommitCount(), 1, 'Exploration frame must commit camera position exactly once');

    // Enter tactical combat (transitioning) -> MUST commit camera position EXACTLY ONCE per frame (no duplicate overwrite!)
    sr.enterTacticalCombatCamera({ center: { x: 0, y: 0, z: 0 }, distance: 14.0 });
    for (let i = 0; i < 10; i += 1) {
      sr.update(1 / 60);
      assert.equal(
        sr.getLastFrameCameraCommitCount(),
        1,
        `Tactical transition frame ${i} must perform strictly 1 camera position commit (no duplicate overwrite)`
      );
    }

    // Settle into steady-state tactical combat -> strictly 1 commit per frame
    for (let i = 0; i < 25; i += 1) {
      sr.update(1 / 60);
      assert.equal(sr.getLastFrameCameraCommitCount(), 1, 'Steady tactical combat must perform strictly 1 commit/frame');
    }

    // Trigger action cut-in overlay -> strictly 1 commit per frame
    sr.triggerBG3ActionCutInCamera({ x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: -2 }, { durationSec: 0.4 });
    for (let i = 0; i < 10; i += 1) {
      sr.update(1 / 60);
      assert.equal(sr.getLastFrameCameraCommitCount(), 1, 'Action cut-in frame must perform strictly 1 commit/frame');
    }

    // Exit tactical combat transition -> strictly 1 commit per frame
    sr.exitTacticalCombatCamera({ playerPos: { x: 0, y: 0, z: 0 } });
    for (let i = 0; i < 35; i += 1) {
      sr.update(1 / 60);
      assert.equal(sr.getLastFrameCameraCommitCount(), 1, 'Tactical exit frame must perform strictly 1 commit/frame');
    }

    // updateCutawayForFocus cuts away room roof when focus enters room and restores 100% on exit
    const cutIn = sr.updateCutawayForFocus({ x: 0, y: 1.0, z: 0 }, { immediate: true });
    assert.equal(cutIn.insideRoom, true);
    assert.equal(roofHandle.visible, false);

    const cutOut = sr.updateCutawayForFocus({ x: 10, y: 1.0, z: 10 }, { immediate: true });
    assert.equal(cutOut.insideRoom, false);
    assert.equal(roofHandle.visible, true);
    assert.equal(roofHandle.opacity, 1);

    // Dialogue camera integration on BG3CameraController with CameraCollision selects valid unobstructed shot
    const shotRes = sr.enterDialogueCamera({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 2.0 });
    assert.ok(shotRes && shotRes.selected, 'Dialogue camera uses 4-candidate shot scorer when CameraCollision is active');
    assert.equal(shotRes.selected.disqualified, false);
    assert.ok(shotRes.selected.breakdown.npcFaceVisibility >= 0.95);
    sr.exitDialogueCamera();
  } finally {
    sr.dispose();
    roomCutaway.dispose();
    camCollision.dispose();
  }
});

// ============================================================================
// 7. Adversarial Edge Cases: Compound/Capsule Colliders, Raycast-Only Fallback,
//    Origin Depenetration, Rotated OBB Room Cutaway, CameraOrbitController Adapter,
//    and True Camera Position Write Spy
// ============================================================================

test('WP-03-09: handles CompoundCollider, CapsuleCollider, raycast-only spatialWorld, origin depenetration, rotated OBB room cutaway, and CameraOrbitController resolver adapter', () => {
  // 1. CompoundCollider (child AABB + child OBB) + CapsuleCollider
  const compoundBuilding = {
    id: 'compound_house',
    kind: 'compound',
    layerMask: 1,
    isTrigger: false,
    ownerId: 'house_1',
    floorId: 0,
    revision: 1,
    bounds: { min: { x: -5, y: 0, z: -5 }, max: { x: 5, y: 4, z: 5 } },
    children: [
      makeAabbCollider('house_wall', -3, 0, 2.0, 3, 4, 2.4),
      makeYawObbCollider('house_wing', 2.2, 2, 0, 0.25, 2, 2.5, 45 * DEG_TO_RAD),
    ],
  };
  const pillarCapsule = {
    id: 'stone_column',
    kind: 'capsule',
    layerMask: 1,
    isTrigger: false,
    ownerId: 'column',
    floorId: 0,
    revision: 1,
    baseCenter: { x: -2.0, y: 0, z: 0 },
    capsule: { radius: 0.45, height: 3.5, skin: 0.02 },
  };
  const colSolver = new CameraCollision({
    colliders: [compoundBuilding, pillarCapsule],
    terrainHeightSampler: () => 0,
  });
  const hitWall = colSolver.resolve({ x: 0, y: 1.5, z: 0 }, { x: 0, y: 1.5, z: 6.0 }, { immediate: true });
  assert.equal(hitWall.collided, true);
  assert.ok(hitWall.position.z < 2.0 - hitWall.cameraRadius + 0.01);

  const hitCap = colSolver.resolve({ x: 0, y: 1.5, z: 0 }, { x: -5.0, y: 1.5, z: 0 }, { immediate: true });
  assert.equal(hitCap.collided, true);
  assert.ok(hitCap.position.x > -1.55, `Expected camera to stop before capsule column, got x=${hitCap.position.x}`);

  // 2. Raycast-only spatialWorld fallback (neither sweepSphere nor queryCollidersInAabb)
  const raycastOnlyWorld = {
    raycast(origin, dir, maxDist) {
      if (dir.z > 0.1 && origin.z < 3.0) {
        const dist = (3.0 - origin.z) / dir.z;
        if (dist >= 0 && dist <= maxDist) {
          return {
            hit: true,
            distance: dist,
            point: { x: origin.x + dir.x * dist, y: origin.y + dir.y * dist, z: 3.0 },
            normal: { x: 0, y: 0, z: -1 },
            colliderId: 'ray_wall',
          };
        }
      }
      return null;
    },
  };
  const raySolver = new CameraCollision({ spatialWorld: raycastOnlyWorld });
  const rayRes = raySolver.resolve({ x: 0, y: 1.5, z: 0 }, { x: 0, y: 1.5, z: 7.0 }, { immediate: true });
  assert.equal(rayRes.collided, true);
  assert.ok(rayRes.position.z < 3.0 - rayRes.cameraRadius + 0.02);

  // 3. Starting target wedged inside solid wall -> executes depenetration cleanly
  const thickWall = makeAabbCollider('thick_wall', -2, 0, -0.5, 2, 4, 0.5);
  const depenSolver = new CameraCollision({ colliders: [thickWall] });
  const depenRes = depenSolver.resolve({ x: 0, y: 1.5, z: 0.2 }, { x: 0, y: 1.5, z: 4.0 }, { immediate: true });
  assert.equal(depenRes.startedPenetrating, true);
  const finalWallDist = minSignedDistanceToColliders(
    depenRes.position,
    normalizeSolidColliders([thickWall])
  ).signedDistance;
  assert.ok(finalWallDist > 0, `Depenetrated camera must sit strictly outside wall (dist=${finalWallDist})`);

  // 4. Rotated 45-degree OBB RoomVolume in CutawayController (exact OBB containment, not loose AABB!)
  const half45 = (45 * DEG_TO_RAD) * 0.5;
  const obbCutaway = new CutawayController({ hideWhenFaded: true });
  const obbRoof = { visible: true, opacity: 1, transparent: false, depthWrite: true, castShadow: true, fadeFactor: 0 };
  obbCutaway.registerRoom({
    roomId: 'rot_room',
    floorId: 0,
    bounds: {
      center: { x: 0, y: 1.5, z: 0 },
      halfExtents: { x: 2.0, y: 1.5, z: 2.0 },
      orientation: { x: 0, y: Math.sin(half45), z: 0, w: Math.cos(half45) },
    },
    roofIds: ['rot_roof'],
    wallIds: [],
    adjacentPortals: [],
  });
  obbCutaway.registerRenderable('rot_roof', obbRoof, { floorId: 0, role: CUTAWAY_ROLES.ROOF });

  // Point (1.7, 1.0, 1.7) is inside axis-aligned [-2.82..2.82] AABB, but OUTSIDE the 45-deg rotated 2x2 square!
  const outsideCorner = obbCutaway.update({ x: 1.7, y: 1.0, z: 1.7 }, { x: 0, y: 6, z: 8 }, { immediate: true });
  assert.equal(outsideCorner.insideRoom, false, 'Rotated OBB corner exterior must NOT falsely trigger cutaway');
  assert.equal(obbRoof.visible, true);

  // Point (0, 1.0, 2.4) is strictly INSIDE the 45-deg rotated square (vertex reaches sqrt(8) = 2.828m along Z)!
  const insideTip = obbCutaway.update({ x: 0, y: 1.0, z: 2.4 }, { x: 0, y: 6, z: 8 }, { immediate: true });
  assert.equal(insideTip.insideRoom, true, 'Point inside rotated OBB vertex tip triggers cutaway');
  assert.equal(obbRoof.visible, false);
  obbCutaway.dispose();
  assert.equal(obbRoof.visible, true);

  // 5. CameraCollision.createResolver() plugs seamlessly into WP-02-02 BG3CameraController.setCameraCollisionResolver
  const cam = new THREE.PerspectiveCamera(36, 16 / 9, 0.35, 1000);
  const bg3Cam = new BG3CameraController(cam, null, {
    initialTarget: { x: 0, y: 1.5, z: 0 },
    initialYaw: 0,
    initialPitch: 24 * DEG_TO_RAD,
    initialDistance: 10,
  });
  const wallAtZ2 = makeAabbCollider('bg3_wall', -6, 0, 2.0, 6, 6, 2.5);
  const ccSolver = new CameraCollision({ colliders: [wallAtZ2], near: 0.35, fovDeg: 36, aspect: 16 / 9 });
  bg3Cam.setCameraCollisionResolver(ccSolver.createResolver({ immediate: true }));
  bg3Cam.update(1 / 60);
  assert.ok(cam.position.z < 2.0, `BG3CameraController with createResolver() must stay clear of wall (z=${cam.position.z})`);
  bg3Cam.dispose();

  // 6. True THREE.Camera.position write-count spy on SceneRenderer3D.update() during tactical combat
  const mockRenderer = createMockWebGLRenderer(1280, 720);
  const sr = new SceneRenderer3D({
    renderer: mockRenderer,
    cssWidth: 1280,
    cssHeight: 720,
    enableEnvironmentProbe: false,
  });
  try {
    sr.enterTacticalCombatCamera({ center: { x: 0, y: 0, z: 0 }, distance: 15.0 });
    let posWrites = 0;
    const origCopy = sr.camera.position.copy.bind(sr.camera.position);
    const origSet = sr.camera.position.set.bind(sr.camera.position);
    sr.camera.position.copy = function spyCopy(...args) {
      posWrites += 1;
      return origCopy(...args);
    };
    sr.camera.position.set = function spySet(...args) {
      posWrites += 1;
      return origSet(...args);
    };

    sr.update(1 / 60);
    assert.equal(posWrites, 1, 'Tactical transition frame must execute literally 1 camera.position write');

    posWrites = 0;
    sr.triggerBG3ActionCutInCamera({ x: 0, y: 0, z: 0 }, { x: 3, y: 0, z: 0 }, { durationSec: 0.5 });
    sr.update(1 / 60);
    assert.equal(posWrites, 1, 'Action cut-in frame must execute literally 1 camera.position write');
  } finally {
    sr.dispose();
  }
});

// ============================================================================
// 8. Regression: Ground-Level Exploration Target & Voxel Cliff-Lip Drop-Offs
// ============================================================================

test('WP-03-09: ascending exploration camera emerges cleanly from ground-level feet target and ignores phantom cliff-lip slopeSecant spikes', () => {
  // Simulates Mill Gorge riverbank: hero stands on 5.5m bank beside a sharp 3.5m drop-off to 2.0m river channel.
  const riverbankTerrain = (x, z) => (x < -4.2 && z < 6.5 ? 5.5 : 2.0);
  const cc = new CameraCollision({
    near: 0.35,
    fovDeg: 36,
    aspect: 16 / 10,
    terrainHeightSampler: riverbankTerrain,
  });

  const target = { x: -5.0, y: 5.5, z: 5.0 }; // Ground-level feet anchor
  const desired = { x: 7.41, y: 20.64, z: 25.71 }; // 28.5m ascending exploration arm
  const report = cc.resolve(target, desired, { dt: 1 / 60 });

  assert.equal(report.collided, false, 'Ascending exploration arm over riverbank drop-off must not falsely collide');
  assert.equal(report.startedPenetrating, false, 'Ground-level feet target must emerge cleanly along ascending arm');
  assert.ok(
    Math.abs(report.appliedDistance - report.desiredDistance) < 1e-3,
    `Expected full 28.5m arm, got appliedDistance=${report.appliedDistance}`
  );
  assert.ok(report.clearance.clear, 'Final camera position must maintain full terrain clearance');

  // Verify a genuine high cliff wall intersecting the arm STILL triggers inward collision properly.
  const cliffWallTerrain = (x, z) => (x > 0 && z > 10 ? 25.0 : 5.5);
  const ccCliff = new CameraCollision({
    near: 0.35,
    fovDeg: 36,
    aspect: 16 / 10,
    terrainHeightSampler: cliffWallTerrain,
  });
  const cliffReport = ccCliff.resolve(target, desired, { dt: 1 / 60 });
  assert.equal(cliffReport.collided, true, 'Genuine 25m cliff wall intersecting arm must still collide');
  assert.ok(cliffReport.appliedDistance < 18.0 && cliffReport.appliedDistance > 4.0, 'Arm must stop cleanly before cliff wall');
});

// ============================================================================
// 9. Syntax Verification (`node --check`) across all WP-03-09 Files
// ============================================================================

test('WP-03-09: node --check passes cleanly on CameraCollision.js, CutawayController.js, and SceneRenderer3D.js', () => {
  const files = [
    'src/physics/CameraCollision.js',
    'src/engine/CutawayController.js',
    'src/engine/SceneRenderer3D.js',
  ];
  for (const rel of files) {
    const abs = path.join(REPO_ROOT, rel);
    const res = spawnSync(process.execPath, ['--check', abs], { encoding: 'utf8' });
    assert.equal(res.status, 0, `node --check failed for ${rel}: ${res.stderr}`);
  }
});
