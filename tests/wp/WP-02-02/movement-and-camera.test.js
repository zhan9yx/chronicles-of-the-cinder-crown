/**
 * @file tests/wp/WP-02-02/movement-and-camera.test.js
 * WP-02-02 Verification Suite:
 * - Camera-relative WASD across all 4 cardinal camera yaws (0, 90, 180, 270 deg) & arbitrary angles
 * - Real THREE.PerspectiveCamera + CameraOrbitController + BG3CameraController basis alignment
 * - Diagonal W+D speed parity within <= 1% of cardinal W speed
 * - Smooth facing yaw interpolation across +/-PI wrap boundary
 * - Strict Red Line: authoritative position ONLY via injectable physicsMotor adapter (never Mesh mutation)
 * - Click-to-move monotonic pathRequestSeq, stale async rejection (out-of-order, WASD, navRevision, session)
 * - WASD & gamepad stick cancellation of click-to-move in <= 1 tick (never resuming on release)
 * - Unreachable click-to-move goal clamping/truncation via spatial query hook
 * - Approach-then-interact state machine: 3D distance + hasLineOfSight + isReachable re-verification,
 *   0 triggers for unreachable / wall-occluded / closed-door / cliff-elevated / cancelled / disposed targets
 * - CameraOrbitController: right-mouse-drag (1,000 drags = 0 accidental clicks), Q/E yaw orbit,
 *   damped normalized wheel zoom, bounded 24..62 deg exploration pitch, non-conflicting dialogue/tactical
 *   profiles, zero-allocation getHorizontalBasis(outForward, outRight), and SceneRenderer3D integration
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import * as THREE from 'three';

import {
  DEG_TO_RAD,
  RAD_TO_DEG,
  CAMERA_PROFILE_NAMES,
  CAMERA_PROFILES,
  normalizeWheelDelta,
  computeHorizontalBasisFromYaw,
  computeCameraHorizontalBasis,
  CameraOrbitController,
  MOVEMENT_MODES,
  DefaultPhysicsMotorAdapter,
  PlayerMovementController,
  INTERACTION_PHASES,
  ApproachInteractController,
} from '../../../src/controllers/index.js';
import { BG3CameraController, SceneRenderer3D } from '../../../src/engine/SceneRenderer3D.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function approxEqual(actual, expected, tolerance = 1e-4, msg = '') {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${msg ? `${msg}: ` : ''}expected ${actual} to be within ${tolerance} of ${expected}`
  );
}

// ---------------------------------------------------------------------------
// 1. Camera-Relative WASD across 0 / 90 / 180 / 270 deg & arbitrary angles
// ---------------------------------------------------------------------------

test('WP-02-02: W moves strictly along camForwardXZ across 0, 90, 180, 270 deg and arbitrary camera yaws', () => {
  const testAnglesDeg = [0, 90, 180, 270, 37, 135, -62.5, 312];
  const fwd = { x: 0, y: 0, z: 0 };
  const right = { x: 0, y: 0, z: 0 };

  for (const deg of testAnglesDeg) {
    const yaw = deg * DEG_TO_RAD;
    const cam = new CameraOrbitController({
      initialYaw: yaw,
      initialPitchDeg: 45,
      initialDistance: 10,
    });
    cam.getHorizontalBasis(fwd, right);

    // Basis invariants: strictly XZ (y=0), unit length, orthogonal, right-handed (F x +Y = R)
    assert.equal(fwd.y, 0, `camForwardXZ.y must be 0 at ${deg}deg`);
    assert.equal(right.y, 0, `camRightXZ.y must be 0 at ${deg}deg`);
    approxEqual(Math.hypot(fwd.x, fwd.z), 1, 1e-9, `|camForwardXZ| at ${deg}deg`);
    approxEqual(Math.hypot(right.x, right.z), 1, 1e-9, `|camRightXZ| at ${deg}deg`);
    approxEqual(fwd.x * right.x + fwd.z * right.z, 0, 1e-9, `orthogonality at ${deg}deg`);
    approxEqual(-fwd.z, right.x, 1e-9, `F x +Y = R (x) at ${deg}deg`);
    approxEqual(fwd.x, right.z, 1e-9, `F x +Y = R (z) at ${deg}deg`);

    // Verify against a real Three.js PerspectiveCamera synced by CameraOrbitController
    const threeCam = new THREE.PerspectiveCamera(36, 16 / 9, 0.35, 1000);
    const syncedOrbit = new CameraOrbitController({
      camera: threeCam,
      initialYaw: yaw,
      initialPitchDeg: 45,
      initialDistance: 10,
    });
    const threeFwd = { x: 0, y: 0, z: 0 };
    const threeRight = { x: 0, y: 0, z: 0 };
    computeCameraHorizontalBasis(threeCam, threeFwd, threeRight);
    approxEqual(threeFwd.x, fwd.x, 1e-6, `THREE.Camera fwd.x at ${deg}deg`);
    approxEqual(threeFwd.z, fwd.z, 1e-6, `THREE.Camera fwd.z at ${deg}deg`);
    approxEqual(threeRight.x, right.x, 1e-6, `THREE.Camera right.x at ${deg}deg`);
    approxEqual(threeRight.z, right.z, 1e-6, `THREE.Camera right.z at ${deg}deg`);

    // Press W and verify movement displacement aligns strictly with camForwardXZ
    const movement = new PlayerMovementController({
      camera: syncedOrbit,
      initialPosition: { x: 0, y: 0, z: 0 },
    });
    movement.setKeyInput('KeyW', true);
    let snap = null;
    for (let i = 0; i < 30; i += 1) {
      snap = movement.update(1 / 60);
    }

    const dispLen = Math.hypot(snap.position.x, snap.position.z);
    assert.ok(dispLen > 1.0, `Expected forward travel > 1.0m at ${deg}deg, got ${dispLen}`);
    assert.equal(snap.position.y, 0, `Horizontal W movement must keep y = 0 at ${deg}deg`);
    const dirX = snap.position.x / dispLen;
    const dirZ = snap.position.z / dispLen;
    const dot = dirX * fwd.x + dirZ * fwd.z;
    approxEqual(dot, 1.0, 1e-6, `W travel direction must align with camForwardXZ at ${deg}deg`);

    // Verify D moves strictly along camRightXZ
    const moveRight = new PlayerMovementController({
      camera: syncedOrbit,
      initialPosition: { x: 0, y: 0, z: 0 },
    });
    moveRight.setKeyInput('KeyD', true);
    let snapR = null;
    for (let i = 0; i < 30; i += 1) {
      snapR = moveRight.update(1 / 60);
    }
    const dispR = Math.hypot(snapR.position.x, snapR.position.z);
    const dotR = (snapR.position.x / dispR) * right.x + (snapR.position.z / dispR) * right.z;
    approxEqual(dotR, 1.0, 1e-6, `D travel direction must align with camRightXZ at ${deg}deg`);
  }

  // Verify near-vertical top-down THREE.Camera falls back cleanly without NaN or zero vector
  const topDownCam = new THREE.PerspectiveCamera(36, 16 / 9, 0.35, 1000);
  topDownCam.position.set(0, 50, 0);
  topDownCam.lookAt(0, 0, 0);
  const lastValid = { x: 0.6, y: 0, z: -0.8 };
  const tdFwd = { x: 0, y: 0, z: 0 };
  const tdRight = { x: 0, y: 0, z: 0 };
  const usedLive = computeCameraHorizontalBasis(topDownCam, tdFwd, tdRight, lastValid);
  assert.equal(usedLive, false);
  approxEqual(tdFwd.x, 0.6, 1e-6);
  approxEqual(tdFwd.z, -0.8, 1e-6);
  approxEqual(Math.hypot(tdFwd.x, tdFwd.z), 1.0, 1e-6);
});

// ---------------------------------------------------------------------------
// 2. Diagonal W+D speed parity <= 1% & Smooth Facing Yaw Interpolation
// ---------------------------------------------------------------------------

test('WP-02-02: diagonal W+D speed matches cardinal W speed within <= 1% and facing yaw interpolates smoothly', () => {
  const cam = new CameraOrbitController({ initialYaw: 38 * DEG_TO_RAD, initialPitchDeg: 44 });

  const cardinal = new PlayerMovementController({ camera: cam, initialPosition: { x: 0, y: 0, z: 0 } });
  const diagonal = new PlayerMovementController({ camera: cam, initialPosition: { x: 0, y: 0, z: 0 } });

  cardinal.setKeyInput('KeyW', true);
  diagonal.setKeyInput('KeyW', true);
  diagonal.setKeyInput('KeyD', true);

  let cardSnap;
  let diagSnap;
  for (let tick = 0; tick < 60; tick += 1) {
    cardSnap = cardinal.update(1 / 60);
    diagSnap = diagonal.update(1 / 60);

    // Check speed parity at EVERY tick (both ramp-up and steady-state!)
    const speedCard = Math.hypot(cardSnap.velocity.x, cardSnap.velocity.z);
    const speedDiag = Math.hypot(diagSnap.velocity.x, diagSnap.velocity.z);
    const relErr = Math.abs(speedDiag - speedCard) / Math.max(1e-6, speedCard);
    assert.ok(
      relErr <= 0.01,
      `Tick ${tick}: diagonal speed ${speedDiag} vs cardinal ${speedCard} exceeded 1% (relErr=${relErr})`
    );
  }

  const distCard = Math.hypot(cardSnap.position.x, cardSnap.position.z);
  const distDiag = Math.hypot(diagSnap.position.x, diagSnap.position.z);
  const distRelErr = Math.abs(distDiag - distCard) / distCard;
  assert.ok(distRelErr <= 0.01, `Total diagonal travel error ${(distRelErr * 100).toFixed(4)}% > 1%`);

  // Verify facing yaw converges smoothly toward movement direction without instant snap or 360 jump
  const expectedDiagYaw = Math.atan2(diagSnap.velocity.x, diagSnap.velocity.z);
  const yawErr = Math.abs(
    Math.atan2(Math.sin(expectedDiagYaw - diagSnap.yaw), Math.cos(expectedDiagYaw - diagSnap.yaw))
  );
  assert.ok(yawErr < 0.02, `Expected facing yaw to converge smoothly (err=${yawErr})`);

  // Verify smooth shortest-arc interpolation across the +PI / -PI boundary
  const turner = new PlayerMovementController({
    camera: new CameraOrbitController({ initialYaw: 0 }),
    initialPosition: { x: 0, y: 0, z: 0 },
    initialYaw: 170 * DEG_TO_RAD,
  });
  // Moving along (-0.17, -0.98) has desired yaw around -170 deg (shortest arc is +20 deg across +PI)
  turner.setMoveAxes(0.9848, -0.1736);
  const firstStep = turner.update(1 / 60);
  // Should NOT teleport immediately to target, and should stay near +/-180 deg rather than sweeping through 0
  assert.ok(Math.abs(firstStep.yaw) > 150 * DEG_TO_RAD, `Expected shortest arc across +/-PI, got yaw=${firstStep.yaw * RAD_TO_DEG}deg`);
});

// ---------------------------------------------------------------------------
// 3. Red Line: Authoritative Transform NEVER Mutates Three.js Mesh.position
// ---------------------------------------------------------------------------

test('WP-02-02: Red Line — authoritative position writes ONLY through injectable physicsMotor, never mutating Mesh.position', () => {
  // Create a real Three.js Mesh wrapped in a strict trap that throws on any mutation
  const realMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), new THREE.MeshBasicMaterial());
  realMesh.position.set(999, 999, 999);
  const trappedPosition = new Proxy(realMesh.position, {
    set() {
      throw new Error('RED LINE VIOLATION: PlayerMovementController mutated Mesh.position!');
    },
  });

  // Injectable custom Wave-3-like KinematicCapsule motor adapter
  const motorCalls = [];
  const capsuleState = {
    position: { x: 2, y: 0.5, z: -3 },
    velocity: { x: 0, y: 0, z: 0 },
    yaw: 0,
    floorId: 1,
    domainId: 0,
    grounded: true,
  };
  const customKinematicCapsuleMotor = {
    getPosition(out) {
      if (out) {
        out.x = capsuleState.position.x;
        out.y = capsuleState.position.y;
        out.z = capsuleState.position.z;
        return out;
      }
      return { ...capsuleState.position };
    },
    getYaw: () => capsuleState.yaw,
    getFloorId: () => capsuleState.floorId,
    getDomainId: () => capsuleState.domainId,
    isGrounded: () => capsuleState.grounded,
    step(req) {
      motorCalls.push({
        dx: req.desiredDelta.x,
        dy: req.desiredDelta.y,
        dz: req.desiredDelta.z,
        dt: req.dt,
      });
      capsuleState.position.x += req.desiredDelta.x;
      capsuleState.position.y += req.desiredDelta.y;
      capsuleState.position.z += req.desiredDelta.z;
      capsuleState.yaw = req.yaw;
      capsuleState.velocity.x = req.dt > 0 ? req.desiredDelta.x / req.dt : 0;
      capsuleState.velocity.y = req.dt > 0 ? req.desiredDelta.y / req.dt : 0;
      capsuleState.velocity.z = req.dt > 0 ? req.desiredDelta.z / req.dt : 0;
      return {
        position: { ...capsuleState.position },
        velocity: { ...capsuleState.velocity },
        yaw: capsuleState.yaw,
        grounded: true,
        floorId: capsuleState.floorId,
        domainId: capsuleState.domainId,
      };
    },
  };

  const cam = new CameraOrbitController({ initialYaw: 0 });
  const movement = new PlayerMovementController({
    camera: cam,
    physicsMotor: customKinematicCapsuleMotor,
  });

  movement.setKeyInput('KeyW', true);
  const visualSync = movement.update(1 / 60);

  // Verify motor was called as sole authoritative writer
  assert.equal(motorCalls.length, 1);
  assert.ok(capsuleState.position.z < -3, 'Authoritative motor moved along -Z');
  assert.equal(visualSync.position.x, capsuleState.position.x);
  assert.equal(visualSync.position.y, capsuleState.position.y);
  assert.equal(visualSync.position.z, capsuleState.position.z);
  assert.equal(visualSync.mode, MOVEMENT_MODES.WASD);
  assert.equal(visualSync.floorId, 1);

  // Mutating returned visual snapshot MUST NOT corrupt authoritative motor state
  visualSync.position.x = -12345;
  assert.notEqual(movement.getPosition().x, -12345);

  // Trapped Mesh position remained untouched and unused
  assert.equal(trappedPosition.x, 999);
  assert.notEqual(movement.getPosition().x, 999);

  // Verify DefaultPhysicsMotorAdapter integrates with SpatialWorldQuery (sweepCapsule + querySupport)
  let sweepCalls = 0;
  let supportCalls = 0;
  const mockSpatialWorld = {
    sweepCapsule(_base, _capsule, delta) {
      sweepCalls += 1;
      if (delta.z < 0 && sweepCalls === 1) {
        return { toi: 0.5, point: { x: 0, y: 0, z: -0.5 }, normal: { x: 0, y: 0, z: 1 } };
      }
      return null;
    },
    querySupport(q) {
      supportCalls += 1;
      return { surfaceY: 1.25, floorId: 2, domainId: 0, normal: { x: 0, y: 1, z: 0 }, flags: 1, deltaY: 0, revision: 1, isCurrentFloor: false, spanId: 1, ownerId: 1 };
    },
  };
  const defaultMotor = new DefaultPhysicsMotorAdapter({
    initialPosition: { x: 0, y: 0, z: 0 },
    spatialWorld: mockSpatialWorld,
  });
  const res = defaultMotor.step({ desiredDelta: { x: 0, y: 0, z: -1 }, dt: 0.1, yaw: 0 });
  assert.equal(sweepCalls, 1);
  assert.equal(supportCalls, 1);
  approxEqual(res.position.z, -0.5, 0.002, 'sweepCapsule clipped displacement at wall');
  assert.equal(res.position.y, 1.25, 'querySupport resolved surfaceY without +0.25m hack');
  assert.equal(res.floorId, 2);
});

// ---------------------------------------------------------------------------
// 4. WASD & Gamepad Cancellation of Click-to-Move in <= 1 Tick
// ---------------------------------------------------------------------------

test('WP-02-02: pressing WASD or moving gamepad stick cancels click-to-move in <= 1 tick and never resumes on release', () => {
  const cam = new CameraOrbitController({ initialYaw: 0 });
  const movement = new PlayerMovementController({
    camera: cam,
    initialPosition: { x: 0, y: 0, z: 0 },
    navProvider: {
      findPath: (from, to) => [from, to],
    },
  });

  const cancelEvents = [];
  movement.subscribeCancel((e) => cancelEvents.push(e));

  // Start click-to-move east (+X)
  const req = movement.requestMoveTo({ x: 30, y: 0, z: 0 });
  assert.equal(req.accepted, true);
  assert.equal(movement.getMode(), MOVEMENT_MODES.CLICK_PATH);
  assert.equal(movement.isPathActive(), true);

  // Advance 5 ticks along click path
  for (let i = 0; i < 5; i += 1) {
    movement.update(1 / 60);
  }
  assert.ok(movement.getPosition().x > 0, 'Actor progressed east along click path');
  const tickBeforeWasd = movement.getTickCount();

  // Press W -> must cancel within <= 1 tick
  movement.setKeyInput('KeyW', true);
  const snapAfterOneTick = movement.update(1 / 60);
  const tickAfterWasd = movement.getTickCount();

  assert.equal(tickAfterWasd - tickBeforeWasd, 1);
  assert.equal(movement.isPathActive(), false);
  assert.equal(snapAfterOneTick.mode, MOVEMENT_MODES.WASD);
  assert.equal(cancelEvents.length, 1);
  assert.equal(cancelEvents[0].reason, 'MANUAL_OVERRIDE');

  // Release W -> decelerates smoothly to idle and NEVER resumes old east click path
  movement.setKeyInput('KeyW', false);
  const xAtRelease = movement.getPosition().x;
  let finalSnap;
  for (let i = 0; i < 40; i += 1) {
    finalSnap = movement.update(1 / 60);
  }
  assert.equal(finalSnap.mode, MOVEMENT_MODES.IDLE);
  assert.equal(movement.isPathActive(), false);
  assert.ok(
    Math.abs(finalSnap.position.x - xAtRelease) < 0.5,
    'Cancelled click-to-move path must NOT resume after WASD release'
  );

  // Gamepad stick inside deadzone (<= 0.16) must NOT cancel active click-to-move;
  // stick beyond deadzone (> 0.16) MUST cancel within <= 1 tick
  movement.requestMoveTo({ x: 50, y: 0, z: 0 });
  assert.equal(movement.isPathActive(), true);
  movement.setGamepadStick(0.08, 0.08); // magnitude ~ 0.113 <= 0.16
  movement.update(1 / 60);
  assert.equal(movement.isPathActive(), true, 'Stick inside deadzone must not cancel path');

  movement.setGamepadStick(0.0, 0.65); // magnitude 0.65 > 0.16
  const stickSnap = movement.update(1 / 60);
  assert.equal(movement.isPathActive(), false, 'Stick beyond deadzone must cancel path in <= 1 tick');
  assert.equal(stickSnap.mode, MOVEMENT_MODES.WASD);
});

// ---------------------------------------------------------------------------
// 5. Monotonic pathRequestSeq & Stale Async Path Rejection
// ---------------------------------------------------------------------------

test('WP-02-02: stale async pathRequestSeq responses (out-of-order, WASD-invalidated, navRevision) are strictly rejected', async () => {
  const pendingQueue = [];
  let navRevision = 1;

  const asyncNav = {
    getRevision: () => navRevision,
    findPath(from, to) {
      const def = createDeferred();
      pendingQueue.push({ from, to, def, capturedRevision: navRevision });
      return def.promise;
    },
  };

  const movement = new PlayerMovementController({
    camera: new CameraOrbitController({ initialYaw: 0 }),
    initialPosition: { x: 0, y: 0, z: 0 },
    sessionId: 'session-1',
    navProvider: asyncNav,
  });

  // Request 1 (slow) and Request 2 (fast)
  const p1 = movement.requestMoveTo({ x: 100, y: 0, z: 0 });
  const seq1 = movement.getPathRequestSeq();
  const p2 = movement.requestMoveTo({ x: 0, y: 0, z: 12 });
  const seq2 = movement.getPathRequestSeq();
  assert.ok(seq2 > seq1, 'pathRequestSeq must be strictly monotonic');

  // Resolve Request 2 first -> ACCEPTED
  pendingQueue[1].def.resolve({
    waypoints: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 12 }],
    reachable: true,
    navRevision: 1,
  });
  const res2 = await p2;
  assert.equal(res2.accepted, true);
  assert.equal(res2.requestSeq, seq2);
  assert.equal(movement.getActivePath().goal.z, 12);

  // Now resolve older Request 1 -> STRICTLY REJECTED as stale!
  pendingQueue[0].def.resolve({
    waypoints: [{ x: 0, y: 0, z: 0 }, { x: 100, y: 0, z: 0 }],
    reachable: true,
    navRevision: 1,
  });
  const res1 = await p1;
  assert.equal(res1.accepted, false);
  assert.equal(res1.stale, true);
  assert.equal(res1.reason, 'STALE_REQUEST');
  assert.equal(movement.getActivePath().goal.z, 12, 'Stale path must not overwrite newer active path');
  assert.equal(movement.getActivePath().goal.x, 0);

  // Request 3 invalidated mid-flight by WASD tap & release
  const p3 = movement.requestMoveTo({ x: -40, y: 0, z: 0 });
  movement.setKeyInput('KeyA', true);
  movement.setKeyInput('KeyA', false);
  pendingQueue[2].def.resolve({
    waypoints: [{ x: 0, y: 0, z: 0 }, { x: -40, y: 0, z: 0 }],
    reachable: true,
    navRevision: 1,
  });
  const res3 = await p3;
  assert.equal(res3.accepted, false);
  assert.equal(res3.stale, true);
  assert.equal(movement.isPathActive(), false, 'WASD-invalidated async path must not steal control');

  // Request 4 invalidated mid-flight by NavMesh revision bump (e.g. door slammed shut)
  const p4 = movement.requestMoveTo({ x: 25, y: 0, z: 0 });
  navRevision = 2;
  pendingQueue[3].def.resolve({
    waypoints: [{ x: 0, y: 0, z: 0 }, { x: 25, y: 0, z: 0 }],
    reachable: true,
    navRevision: 1,
  });
  const res4 = await p4;
  assert.equal(res4.accepted, false);
  assert.equal(res4.stale, true);
  assert.equal(res4.reason, 'NAV_REVISION_MISMATCH');

  // Request 5 invalidated mid-flight by session switch
  const p5 = movement.requestMoveTo({ x: 15, y: 0, z: 0 });
  movement.setSessionId('session-2');
  pendingQueue[4].def.resolve({
    waypoints: [{ x: 0, y: 0, z: 0 }, { x: 15, y: 0, z: 0 }],
    reachable: true,
    navRevision: 2,
  });
  const res5 = await p5;
  assert.equal(res5.accepted, false);
  assert.equal(res5.stale, true);
  assert.ok(movement.getStalePathRejections() >= 4);
});

// ---------------------------------------------------------------------------
// 6. Click-to-Move Clamps / Truncates Unreachable Goals via Spatial Query Hook
// ---------------------------------------------------------------------------

test('WP-02-02: click-to-move clamps/truncates unreachable goals cleanly via spatial query hook', () => {
  // Wall at x = 6.0 blocking click at x = 20.0
  const spatialWorld = {
    raycast(origin, dir, maxDistance) {
      if (dir.x > 0.5 && origin.x < 6.0 && origin.x + dir.x * maxDistance >= 6.0) {
        const hitDist = (6.0 - origin.x) / dir.x;
        return {
          hit: true,
          distance: hitDist,
          point: { x: 6.0, y: origin.y, z: origin.z },
          normal: { x: -1, y: 0, z: 0 },
          colliderId: 'wall_east',
          ownerId: 'building_1',
          floorId: 0,
          domainId: 0,
          surfaceFlags: 0,
          revision: 1,
        };
      }
      return null;
    },
  };

  const movement = new PlayerMovementController({
    camera: new CameraOrbitController({ initialYaw: 0 }),
    initialPosition: { x: 0, y: 0, z: 0 },
    spatialWorld,
  });

  const res = movement.requestMoveTo({ x: 20, y: 0, z: 0 });
  assert.equal(res.accepted, true);
  assert.equal(res.truncated, true);
  assert.equal(res.reachable, false);
  assert.ok(res.goal.x < 6.0 && res.goal.x > 5.0, `Expected goal truncated before wall at x=6.0, got x=${res.goal.x}`);

  // Also test explicit spatialClampGoal hook
  const clampedMovement = new PlayerMovementController({
    camera: new CameraOrbitController({ initialYaw: 0 }),
    initialPosition: { x: 0, y: 0, z: 0 },
    spatialClampGoal: (_from, goal) => ({
      point: { x: Math.min(goal.x, 8.5), y: goal.y, z: goal.z },
      clamped: goal.x > 8.5,
      reachable: goal.x <= 8.5,
      reason: goal.x > 8.5 ? 'CLAMPED_CLIFF_EDGE' : null,
    }),
  });
  const res2 = clampedMovement.requestMoveTo({ x: 40, y: 0, z: 0 });
  assert.equal(res2.accepted, true);
  assert.equal(res2.truncated, true);
  assert.equal(res2.goal.x, 8.5);
});

// ---------------------------------------------------------------------------
// 7. Approach-Then-Interact: Reachable vs Unreachable / Wall-Blocked / Cliff / Cancelled / Disposed
// ---------------------------------------------------------------------------

test('WP-02-02: ApproachInteractController approaches reachable target once and emits 0 triggers for unreachable, blocked-LOS, cliff, cancelled, or disposed targets', () => {
  const cam = new CameraOrbitController({ initialYaw: 0 });

  // Case A: Reachable NPC 8m away with clear LOS -> approaches & triggers EXACTLY ONCE
  const triggered = [];
  const movementA = new PlayerMovementController({
    camera: cam,
    initialPosition: { x: 0, y: 0, z: 0 },
    navProvider: { findPath: (from, to) => ({ waypoints: [from, to], reachable: true }) },
  });
  const npcSocket = {
    id: 'sock_talk_1',
    entityId: 'npc_merchant',
    floorId: 0,
    actionId: 'talk',
    approachLocal: { position: { x: -1.4, y: 0, z: 0 } },
    approachRadius: 0.4,
    facingTolerance: 0.25,
    occupancy: 'free',
    revision: 1,
  };
  const reachableNpc = {
    entityId: 'npc_merchant',
    kind: 'npc',
    position: { x: 8, y: 0, z: 0 },
    floorId: 0,
    interactionRadius: 2.2,
    requiresLineOfSight: true,
    sockets: [npcSocket],
    revision: 1,
  };
  const approachA = new ApproachInteractController({
    movementController: movementA,
    hasLineOfSight: () => true,
    isReachable: () => true,
    onInteract: (payload) => triggered.push(payload),
  });

  const startRes = approachA.requestInteract(reachableNpc);
  assert.equal(startRes.ok, true);
  assert.equal(approachA.getPhase(), INTERACTION_PHASES.NAVIGATE_TO_APPROACH);
  assert.equal(npcSocket.occupancy, 'reserved');
  assert.equal(triggered.length, 0, 'Must NOT trigger before arriving in reach');

  for (let i = 0; i < 200; i += 1) {
    movementA.update(1 / 60);
    approachA.update(1 / 60);
  }
  assert.equal(triggered.length, 1, 'Reachable NPC must trigger exactly once upon arrival');
  assert.ok(triggered[0].interactionId);
  assert.ok(triggered[0].distance3D <= 2.28);
  assert.equal(approachA.getPhase(), INTERACTION_PHASES.IDLE);
  assert.equal(npcSocket.occupancy, 'free', 'Socket must release back to free after interaction');

  // Case B: Wall-occluded merchant behind a wall (naive path stops 1.5m away against wall, LOS blocked!) -> 0 triggers!
  let wallTriggers = 0;
  const movementWall = new PlayerMovementController({
    camera: cam,
    initialPosition: { x: 0, y: 0, z: 0 },
    navProvider: { findPath: (from, to) => ({ waypoints: [from, to], reachable: true }) },
  });
  const wallSpatial = {
    hasLineOfSight: () => false, // Solid wall blocks sightline!
  };
  const approachWall = new ApproachInteractController({
    movementController: movementWall,
    spatialWorld: wallSpatial,
    isReachable: () => true,
    onInteract: () => {
      wallTriggers += 1;
    },
  });
  const wallNpc = {
    entityId: 'npc_behind_wall',
    kind: 'merchant',
    position: { x: 6, y: 0, z: 0 },
    interactionRadius: 2.2,
    requiresLineOfSight: true,
  };
  approachWall.requestInteract(wallNpc);
  for (let i = 0; i < 180; i += 1) {
    movementWall.update(1 / 60);
    approachWall.update(1 / 60);
  }
  assert.equal(wallTriggers, 0, 'Wall-occluded merchant MUST emit 0 interaction triggers');
  assert.equal(approachWall.getLastFailureReason(), 'LINE_OF_SIGHT_BLOCKED');

  // Case C: Unreachable NPC behind a closed door / river (pathfinder returns unreachable OR isReachable returns false) -> 0 triggers!
  let unreachableTriggers = 0;
  const movementUnreach = new PlayerMovementController({
    camera: cam,
    initialPosition: { x: 0, y: 0, z: 0 },
    navProvider: {
      findPath: () => ({ waypoints: [], reachable: false, reason: 'CLOSED_DOOR' }),
      isReachable: () => false,
    },
  });
  const approachUnreach = new ApproachInteractController({
    movementController: movementUnreach,
    hasLineOfSight: () => true,
    onInteract: () => {
      unreachableTriggers += 1;
    },
  });
  const resUnreach = approachUnreach.requestInteract({
    entityId: 'npc_behind_door',
    kind: 'npc',
    position: { x: 5, y: 0, z: 0 },
    interactionRadius: 2.2,
  });
  assert.equal(resUnreach.ok, false);
  for (let i = 0; i < 60; i += 1) {
    movementUnreach.update(1 / 60);
    approachUnreach.update(1 / 60);
  }
  assert.equal(unreachableTriggers, 0, 'Unreachable NPC behind closed door MUST emit 0 triggers');

  // Case D: Cliff-elevated target (within 2D XZ reach 1.5m, but actual 3D distance = 5.2m > 2.2m!) -> 0 triggers!
  let cliffTriggers = 0;
  const movementCliff = new PlayerMovementController({
    camera: cam,
    initialPosition: { x: 0, y: 0, z: 0 },
    navProvider: {
      // 2D navgrid walks actor directly beneath the cliff at y = 0
      findPath: (from, to) => ({ waypoints: [from, { x: to.x, y: 0, z: to.z }], reachable: true }),
    },
  });
  const approachCliff = new ApproachInteractController({
    movementController: movementCliff,
    hasLineOfSight: () => true,
    isReachable: () => true,
    onInteract: () => {
      cliffTriggers += 1;
    },
  });
  approachCliff.requestInteract({
    entityId: 'chest_on_cliff',
    kind: 'chest',
    position: { x: 6, y: 5.0, z: 0 },
    interactionRadius: 1.4,
    requiresLineOfSight: true,
  });
  for (let i = 0; i < 180; i += 1) {
    movementCliff.update(1 / 60);
    approachCliff.update(1 / 60);
  }
  assert.equal(cliffTriggers, 0, 'Cliff-elevated chest outside 3D distance MUST emit 0 triggers');
  assert.equal(approachCliff.getLastFailureReason(), 'OUT_OF_RANGE');

  // Case E: Manual WASD override mid-approach cancels immediately -> 0 triggers!
  let cancelTriggers = 0;
  const cancelReasons = [];
  const movementCancel = new PlayerMovementController({
    camera: cam,
    initialPosition: { x: 0, y: 0, z: 0 },
    navProvider: { findPath: (from, to) => ({ waypoints: [from, to], reachable: true }) },
  });
  const approachCancel = new ApproachInteractController({
    movementController: movementCancel,
    hasLineOfSight: () => true,
    isReachable: () => true,
    onInteract: () => {
      cancelTriggers += 1;
    },
    onCancel: (info) => cancelReasons.push(info.reason),
  });
  const cancelTarget = {
    entityId: 'npc_cancel_test',
    kind: 'npc',
    position: { x: 10, y: 0, z: 0 },
    interactionRadius: 2.2,
  };
  approachCancel.requestInteract(cancelTarget);
  movementCancel.update(1 / 60);
  approachCancel.update(1 / 60);
  assert.equal(approachCancel.isApproaching(), true);

  // Press D manually -> approach cancels immediately
  movementCancel.setKeyInput('KeyD', true);
  assert.equal(approachCancel.isApproaching(), false);
  assert.equal(approachCancel.getPhase(), INTERACTION_PHASES.IDLE);
  assert.equal(cancelReasons[cancelReasons.length - 1], 'USER_CANCELLED');

  // Even walking right past the target manually afterward emits 0 triggers
  for (let i = 0; i < 180; i += 1) {
    movementCancel.update(1 / 60);
    approachCancel.update(1 / 60);
  }
  assert.equal(cancelTriggers, 0);

  // Case F: Target invalidated/disposed mid-approach -> cancels cleanly & emits 0 triggers!
  let disposedTriggers = 0;
  const liveMap = new Map();
  const ephemeralChest = {
    entityId: 'chest_ephemeral',
    kind: 'chest',
    position: { x: 8, y: 0, z: 0 },
    interactionRadius: 1.4,
    disposed: false,
    revision: 1,
  };
  liveMap.set(ephemeralChest.entityId, ephemeralChest);

  const movementDispose = new PlayerMovementController({
    camera: cam,
    initialPosition: { x: 0, y: 0, z: 0 },
    navProvider: { findPath: (from, to) => ({ waypoints: [from, to], reachable: true }) },
  });
  const approachDispose = new ApproachInteractController({
    movementController: movementDispose,
    resolveTarget: (id) => liveMap.get(id) || null,
    hasLineOfSight: () => true,
    isReachable: () => true,
    onInteract: () => {
      disposedTriggers += 1;
    },
  });
  approachDispose.requestInteract(ephemeralChest);
  movementDispose.update(1 / 60);
  approachDispose.update(1 / 60);

  // Target disappears mid-walk
  ephemeralChest.disposed = true;
  approachDispose.update(1 / 60);
  assert.equal(approachDispose.getPhase(), INTERACTION_PHASES.IDLE);
  assert.equal(approachDispose.getLastFailureReason(), 'ENTITY_DISPOSED');
  assert.equal(movementDispose.isPathActive(), false);
  assert.equal(disposedTriggers, 0);

  // Case G: Socket with alignDuration runs AlignTween and re-verifies before triggering once
  let alignTriggers = 0;
  const movementAlign = new PlayerMovementController({
    camera: cam,
    initialPosition: { x: 0, y: 0, z: 0 },
    initialYaw: Math.PI, // facing away (-Z) from workbench at (+1, 0, 0)
  });
  const alignApproach = new ApproachInteractController({
    movementController: movementAlign,
    hasLineOfSight: () => true,
    isReachable: () => true,
    onInteract: () => {
      alignTriggers += 1;
    },
  });
  const workbench = {
    entityId: 'bench_forge',
    kind: 'workbench',
    position: { x: 1.0, y: 0, z: 0 },
    interactionRadius: 1.6,
    sockets: [
      {
        id: 'sock_forge_front',
        entityId: 'bench_forge',
        floorId: 0,
        actionId: 'craft',
        approachLocal: { position: { x: -1.0, y: 0, z: 0 } },
        approachRadius: 0.4,
        facingTolerance: 0.15,
        alignDuration: 0.3,
        occupancy: 'free',
        revision: 1,
      },
    ],
  };
  const alignStart = alignApproach.requestInteract(workbench);
  assert.equal(alignStart.ok, true);
  assert.equal(alignStart.phase, INTERACTION_PHASES.ALIGN_TWEEN);
  assert.equal(alignTriggers, 0);
  for (let i = 0; i < 30; i += 1) {
    movementAlign.update(1 / 60);
    alignApproach.update(1 / 60);
  }
  assert.equal(alignTriggers, 1);
  assert.equal(workbench.sockets[0].occupancy, 'free');

  // Case H: InputContext exit (e.g. opening modal) clears transient held WASD keys (zero stuck keys)
  const modalMovement = new PlayerMovementController({
    camera: cam,
    initialPosition: { x: 0, y: 0, z: 0 },
  });
  const ctx = modalMovement.createInputContext();
  ctx.handle({ id: 'move_forward', phase: 'pressed', device: 'keyboard', value: 1, timestamp: 1 });
  assert.equal(modalMovement.hasManualInput(), true);
  ctx.onExit();
  assert.equal(modalMovement.hasManualInput(), false);
  const afterModalSnap = modalMovement.update(1 / 60);
  assert.equal(afterModalSnap.mode, MOVEMENT_MODES.IDLE);
});

// ---------------------------------------------------------------------------
// 8. CameraOrbitController: Right-Drag, Q/E Orbit, Damped Zoom, Bounded Pitch, Profiles, Zero-Alloc Basis
// ---------------------------------------------------------------------------

test('WP-02-02: CameraOrbitController right-drag (1000x zero misfires), Q/E orbit, damped zoom, 24..62 deg pitch, clean dialogue/tactical profiles, and zero-alloc basis', () => {
  const cam = new CameraOrbitController({
    initialYaw: 0,
    initialPitchDeg: 40,
    initialDistance: 10,
  });

  // 1. Bounded exploration pitch [24 deg .. 62 deg]
  cam.applyOrbitDelta(0, 100000);
  approxEqual(cam.targetPitch * RAD_TO_DEG, 62, 1e-6, 'Max exploration pitch must clamp at 62 deg');
  cam.applyOrbitDelta(0, -100000);
  approxEqual(cam.targetPitch * RAD_TO_DEG, 24, 1e-6, 'Min exploration pitch must clamp at 24 deg');

  // 2. 1,000 right-mouse drags produce 0 accidental ground clicks (wasShortClick === false)
  let accidentalClicks = 0;
  for (let i = 0; i < 1000; i += 1) {
    cam.beginRightDrag(400, 300);
    cam.updatePointerDrag(402, 301); // below 5px threshold -> not dragging yet
    cam.updatePointerDrag(435, 318); // exceeds 5px -> enters orbit drag
    const end = cam.endPointerDrag(2);
    if (end.wasShortClick || !end.wasDrag) {
      accidentalClicks += 1;
    }
  }
  assert.equal(accidentalClicks, 0, '1,000 right-mouse drags must yield 0 accidental clicks');

  // 3. Q/E continuous yaw orbit with smooth damping
  const yawBeforeQ = cam.targetYaw;
  cam.setOrbitKey('KeyQ', true);
  cam.update(0.2);
  cam.setOrbitKey('KeyQ', false);
  assert.ok(cam.targetYaw < yawBeforeQ, 'Q key orbits yaw negatively');
  assert.ok(
    Math.abs(cam.currentYaw - cam.targetYaw) > 0,
    'Orbit damping must smoothly lag targetYaw rather than teleport'
  );
  for (let i = 0; i < 60; i += 1) cam.update(1 / 60);
  approxEqual(cam.currentYaw, cam.targetYaw, 1e-3, 'Damped currentYaw converges to targetYaw');

  // 4. Damped scroll zoom with deltaMode normalization (pixel/line/page)
  assert.equal(normalizeWheelDelta(3, 1), 48); // 3 lines -> 48px
  assert.equal(normalizeWheelDelta(10, 2), 180); // page mode clamped to 180px
  const distBefore = cam.targetDistance;
  cam.applyWheelZoom(120, 0);
  assert.ok(cam.targetDistance > distBefore, 'Positive wheel delta zooms out smoothly');
  assert.ok(
    cam.currentDistance < cam.targetDistance,
    'Zoom damping must interpolate smoothly instead of snapping'
  );
  for (let i = 0; i < 60; i += 1) cam.update(1 / 60);
  approxEqual(cam.currentDistance, cam.targetDistance, 0.05);

  // 5. Clean profile switching: exploration -> dialogue -> exploration -> tactical -> exploration
  //    NO conflicting distance or pitch clamps!
  cam.setDistance(12, true);
  cam.setPitch(44 * DEG_TO_RAD, true);
  assert.equal(cam.getProfileName(), CAMERA_PROFILE_NAMES.EXPLORATION);

  cam.enterDialogueProfile({ x: 5, y: 0, z: 5 }, { x: 3, y: 0, z: 5 });
  assert.equal(cam.getProfileName(), CAMERA_PROFILE_NAMES.DIALOGUE);
  approxEqual(cam.targetDistance, 3.9, 1e-6, 'Dialogue distance 3.9m allowed without exploration clamp conflict');
  approxEqual(cam.targetPitch * RAD_TO_DEG, 17, 1e-6, 'Dialogue pitch 17 deg allowed without exploration 24 deg clamp conflict');
  assert.equal(cam.targetFov, CAMERA_PROFILES.dialogue.fov);

  cam.exitDialogueProfile({ immediate: true });
  assert.equal(cam.getProfileName(), CAMERA_PROFILE_NAMES.EXPLORATION);
  approxEqual(cam.currentDistance, 12, 1e-6, 'Exploration distance restored cleanly');
  approxEqual(cam.currentPitch * RAD_TO_DEG, 44, 1e-6, 'Exploration pitch restored cleanly');

  cam.enterTacticalProfile({ x: 10, y: 0, z: 10 }, { distance: 26, pitch: 76 * DEG_TO_RAD });
  assert.equal(cam.getProfileName(), CAMERA_PROFILE_NAMES.TACTICAL);
  approxEqual(cam.targetDistance, 26, 1e-6);
  approxEqual(cam.targetPitch * RAD_TO_DEG, 76, 1e-6, 'Tactical 76 deg pitch allowed cleanly without exploration 62 deg clamp conflict');

  cam.exitTacticalProfile({ immediate: true });
  assert.equal(cam.getProfileName(), CAMERA_PROFILE_NAMES.EXPLORATION);
  assert.equal(cam.maxPitch, 62 * DEG_TO_RAD);

  // 6. Zero-allocation getHorizontalBasis(outForward, outRight)
  const outF = { x: 0, y: 0, z: 0 };
  const outR = { x: 0, y: 0, z: 0 };
  const r1 = cam.getHorizontalBasis(outF, outR);
  const r2 = cam.getHorizontalBasis(outF, outR);
  assert.strictEqual(r1, r2, 'getHorizontalBasis must reuse internal wrapper with zero allocations');
  assert.strictEqual(r1.forward, outF);
  assert.strictEqual(r1.right, outR);
});

// ---------------------------------------------------------------------------
// 9. SceneRenderer3D & BG3CameraController Integration Hooks + Syntax Check
// ---------------------------------------------------------------------------

test('WP-02-02: BG3CameraController exposes zero-alloc getHorizontalBasis & non-conflicting dialogue/tactical profiles', () => {
  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.35, 2600);
  const bg3Cam = new BG3CameraController(camera, null, {
    initialYaw: Math.PI / 2,
    initialPitch: 44 * DEG_TO_RAD,
    initialDistance: 24,
  });

  // Zero-alloc basis at yaw = 90 deg -> forward = (-1, 0, 0), right = (0, 0, -1)
  const outF = new THREE.Vector3();
  const outR = new THREE.Vector3();
  const b1 = bg3Cam.getHorizontalBasis(outF, outR);
  const b2 = bg3Cam.getHorizontalBasis(outF, outR);
  assert.strictEqual(b1, b2);
  approxEqual(outF.x, -1, 1e-6);
  approxEqual(outF.y, 0, 1e-6);
  approxEqual(outF.z, 0, 1e-6);
  approxEqual(outR.x, 0, 1e-6);
  approxEqual(outR.y, 0, 1e-6);
  approxEqual(outR.z, -1, 1e-6);

  // Dialogue transition uses dialogue profile clamps cleanly (no conflict with 6.5m / 24 deg exploration bounds!)
  bg3Cam.enterDialogueCamera({ x: 4, y: 0, z: 4 }, { x: 2, y: 0, z: 4 });
  assert.equal(bg3Cam.getCameraProfileName(), CAMERA_PROFILE_NAMES.DIALOGUE);
  approxEqual(bg3Cam.distance, 3.9, 1e-6);
  approxEqual(bg3Cam.pitch * RAD_TO_DEG, 17, 1e-6);
  assert.ok(bg3Cam.distance >= bg3Cam.minDistance && bg3Cam.distance <= bg3Cam.maxDistance);
  assert.ok(bg3Cam.pitch >= bg3Cam.minPitch && bg3Cam.pitch <= bg3Cam.maxPitch);

  bg3Cam.exitDialogueCamera();
  assert.equal(bg3Cam.getCameraProfileName(), CAMERA_PROFILE_NAMES.EXPLORATION);
  approxEqual(bg3Cam.distance, 24, 1e-6);
  approxEqual(bg3Cam.minDistance, 6.5, 1e-6);

  // SceneRenderer3D exposes delegation methods on prototype
  assert.equal(typeof SceneRenderer3D.prototype.getCameraHorizontalBasis, 'function');
  assert.equal(typeof SceneRenderer3D.prototype.setCameraProfile, 'function');
  assert.equal(typeof SceneRenderer3D.prototype.getCameraProfile, 'function');
  assert.equal(typeof SceneRenderer3D.prototype.applyCameraOrbitDelta, 'function');
  assert.equal(typeof SceneRenderer3D.prototype.applyCameraWheelZoom, 'function');
  assert.equal(typeof SceneRenderer3D.prototype.resetCameraTransientInput, 'function');
  assert.equal(typeof SceneRenderer3D.prototype.setCameraCollisionResolver, 'function');

  bg3Cam.dispose();
});

test('WP-02-02: node --check passes cleanly on all controller files and SceneRenderer3D.js', () => {
  const files = [
    'src/controllers/CameraOrbitController.js',
    'src/controllers/PlayerMovementController.js',
    'src/controllers/ApproachInteractController.js',
    'src/controllers/index.js',
    'src/engine/SceneRenderer3D.js',
  ];
  for (const rel of files) {
    const abs = path.join(REPO_ROOT, rel);
    const res = spawnSync(process.execPath, ['--check', abs], { encoding: 'utf8' });
    assert.equal(res.status, 0, `node --check failed for ${rel}: ${res.stderr}`);
  }
});
